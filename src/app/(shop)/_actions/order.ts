"use server";

import { updateTag } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { TAGS } from "@/lib/cache-tags";
import { fieldErrors, placeOrderSchema, type PlaceOrderInput } from "@/lib/checkout";
import { paymentQuote } from "@/lib/payment";
import { nonSampleProduct } from "@/lib/sample-product";
import { productImageUrl } from "@/lib/media";
import { db } from "@/lib/server/db";
import { getCartProducts } from "@/lib/server/catalog";
import { getSiteInfo } from "@/lib/server/settings";
import { hashToken, randomToken, rateLimit, requestMeta } from "@/lib/server/security";
import { getCurrentUser } from "@/lib/server/user-auth";
import type { CartProduct } from "@/lib/types";

export type PlacedOrder = {
  number: string;
  createdAt: string;
  total: number;
  subtotal: number;
  discountTotal: number;
  shippingCost: number;
  shippingTitle: string;
  paymentMethod: string;
  firstName: string;
};

/** Thrown inside the transaction when stock changed between page load and checkout. */
class StockError extends Error {}

const randomNumber = () => `VH-${Math.floor(1_000_000 + Math.random() * 9_000_000)}`;

/**
 * Creates an order from the signed-in customer's cart. Prices, discounts, stock and
 * shipping are all recomputed from the database, and the delivery address is read from
 * the customer's address book — nothing the browser sends is trusted except ids and quantities.
 */
export async function placeOrderAction(input: PlaceOrderInput): Promise<ActionResult<{ order?: PlacedOrder; fresh?: CartProduct[] }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "برای ثبت سفارش ابتدا وارد حساب کاربری شوید.", errors: { auth: "1" } };

  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    const infoIssue = parsed.error.issues.find((i) => i.path[0] === "info");
    return {
      ok: false,
      message: infoIssue ? "لطفاً اطلاعات ارسال را بررسی کنید" : (parsed.error.issues[0]?.message ?? "اطلاعات سفارش معتبر نیست"),
      errors: fieldErrors(parsed.error, infoIssue ? 1 : 0),
    };
  }

  const { ip } = await requestMeta();
  if (!rateLimit(`order:${ip}`, 8, 60 * 60_000).ok) {
    return { ok: false, message: "تعداد سفارش‌های ثبت‌شده از این دستگاه زیاد است؛ کمی بعد دوباره تلاش کنید." };
  }

  const { info, paymentMethod } = parsed.data;
  // merge duplicate lines
  const quantities = new Map<number, number>();
  for (const item of parsed.data.items) quantities.set(item.id, (quantities.get(item.id) ?? 0) + item.qty);

  const [site, method, address] = await Promise.all([
    getSiteInfo(),
    db.shippingMethod.findFirst({ where: { code: info.shipping, isActive: true } }),
    db.address.findFirst({
      where: { id: BigInt(info.addressId), userId: BigInt(user.id) },
      include: { province: { select: { name: true } }, city: { select: { name: true } } },
    }),
  ]);
  if (!method) return { ok: false, message: "روش ارسال انتخاب‌شده در دسترس نیست", errors: { shipping: "روش ارسال را دوباره انتخاب کنید" } };
  if (!address) return { ok: false, message: "نشانی تحویل پیدا نشد؛ لطفاً نشانی را دوباره انتخاب کنید.", errors: { addressId: "نشانی را دوباره انتخاب کنید" } };

  const ids = [...quantities.keys()].map(BigInt);
  const accessToken = randomToken(24);

  try {
    const order = await db.$transaction(
      async (tx) => {
        const products = await tx.product.findMany({
          where: { ...nonSampleProduct, id: { in: ids }, status: "published", category: { isActive: true } },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            discountPercent: true,
            finalPrice: true,
            stock: true,
            images: { orderBy: { sortOrder: "asc" }, take: 1, select: { media: { select: { path: true } } } },
          },
        });
        if (products.length !== ids.length) throw new StockError();

        const lines = products.map((p) => {
          const qty = quantities.get(Number(p.id)) ?? 0;
          if (p.finalPrice <= 0 || qty > p.stock || qty > site.maxQtyPerItem) throw new StockError();
          return { p, qty };
        });

        const subtotal = lines.reduce((s, { p, qty }) => s + p.price * qty, 0);
        const goods = lines.reduce((s, { p, qty }) => s + p.finalPrice * qty, 0);
        const shippingCost = site.freeShippingThreshold > 0 && goods >= site.freeShippingThreshold ? 0 : method.price;
        const { cashDiscount, installmentFee, total } = paymentQuote(goods, shippingCost, paymentMethod, site);
        if (total !== parsed.data.expectedTotal) throw new StockError();

        // reserve stock atomically; the conditional update fails if someone bought the last items meanwhile
        for (const { p, qty } of lines) {
          const res = await tx.product.updateMany({
            where: { ...nonSampleProduct, id: p.id, status: "published", finalPrice: p.finalPrice, stock: { gte: qty } },
            data: { stock: { decrement: qty }, soldCount: { increment: qty } },
          });
          if (res.count !== 1) throw new StockError();
        }

        const data = {
          userId: BigInt(user.id),
          shippingMethodId: method.id,
          accessTokenHash: hashToken(accessToken),
          firstName: info.firstName,
          lastName: info.lastName,
          phone: info.phone,
          province: address.province.name,
          city: address.city.name,
          address: address.address,
          postalCode: address.postalCode,
          note: info.note || null,
          shippingTitle: method.title,
          subtotal,
          discountTotal: subtotal - goods + cashDiscount,
          cashDiscount,
          installmentFee,
          shippingCost,
          total,
          paymentMethod,
          ipAddress: ip,
          items: {
            create: lines.map(({ p, qty }) => ({
              productId: p.id,
              productName: p.name,
              productSlug: p.slug,
              productImage: p.images[0] ? productImageUrl(p.images[0].media.path) : null,
              unitPrice: p.price,
              discountPercent: p.discountPercent,
              unitFinalPrice: p.finalPrice,
              quantity: qty,
              lineTotal: p.finalPrice * qty,
            })),
          },
        } satisfies Omit<Prisma.OrderUncheckedCreateInput, "number">;

        // order numbers are random (not guessable sequences); retry on the rare collision
        for (let attempt = 0; ; attempt++) {
          try {
            return await tx.order.create({ data: { ...data, number: randomNumber() } });
          } catch (error) {
            if (attempt < 4 && error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
            throw error;
          }
        }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15_000 },
    );

    // stock and sold counts changed
    updateTag(TAGS.catalog);

    return {
      ok: true,
      message: "سفارش شما با موفقیت ثبت شد",
      data: {
        order: {
          number: order.number,
          createdAt: order.createdAt.toISOString(),
          total: order.total,
          subtotal: order.subtotal,
          discountTotal: order.discountTotal,
          shippingCost: order.shippingCost,
          shippingTitle: order.shippingTitle,
          paymentMethod: order.paymentMethod,
          firstName: order.firstName,
        },
      },
    };
  } catch (error) {
    if (error instanceof StockError) {
      const fresh = await getCartProducts([...quantities.keys()]);
      return {
        ok: false,
        message: "موجودی یا مبلغ سفارش تغییر کرده است. لطفاً فاکتور را دوباره بررسی کنید.",
        data: { fresh },
      };
    }
    console.error("[placeOrder]", error);
    return { ok: false, message: "ثبت سفارش با خطا مواجه شد. لطفاً دوباره تلاش کنید." };
  }
}
