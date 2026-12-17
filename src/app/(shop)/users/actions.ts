"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import type { AddressItem } from "@/lib/account";
import { addressSchema, firstErrors, profileSchema, type AddressInput, type ProfileInput } from "@/lib/account-validation";
import { TAGS } from "@/lib/cache-tags";
import { jalaliToDate } from "@/lib/jalali";
import { db } from "@/lib/server/db";
import { UserError } from "@/lib/server/errors";
import { rateLimit } from "@/lib/server/security";
import { userAction } from "@/lib/server/user-action";

const zId = z.coerce.number().int().positive();
const MAX_ADDRESSES = 20;

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

/** Creates (no id) or updates an address of the signed-in user. Returns the saved address. */
export async function saveAddressAction(input: AddressInput & { id?: number | null }): Promise<ActionResult<AddressItem>> {
  return userAction(async (user) => {
    const parsed = addressSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "لطفاً اطلاعات نشانی را بررسی کنید", errors: firstErrors(parsed.error) };
    const d = parsed.data;
    const userId = BigInt(user.id);
    const id = input.id ? zId.parse(input.id) : null;

    // the city must belong to the chosen province (both come from the browser)
    const city = await db.city.findFirst({ where: { id: BigInt(d.cityId), provinceId: BigInt(d.provinceId) }, include: { province: true } });
    if (!city) return { ok: false, message: "شهر انتخاب‌شده با استان هم‌خوانی ندارد", errors: { cityId: "شهر را دوباره انتخاب کنید" } };

    const saved = await db.$transaction(async (tx) => {
      const count = await tx.address.count({ where: { userId } });
      if (!id && count >= MAX_ADDRESSES) throw new UserError(`حداکثر ${MAX_ADDRESSES.toLocaleString("fa-IR")} نشانی می‌توانید ذخیره کنید`);
      if (id) {
        const own = await tx.address.findFirst({ where: { id: BigInt(id), userId }, select: { id: true } });
        if (!own) throw new UserError("نشانی پیدا نشد");
      }
      // the first address is always the default one
      const isDefault = d.isDefault || count === 0 || (count === 1 && !!id);
      if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });

      const data = { provinceId: city.provinceId, cityId: city.id, address: d.address, postalCode: d.postalCode };
      const row = id
        ? await tx.address.update({ where: { id: BigInt(id) }, data: isDefault ? { ...data, isDefault: true } : data })
        : await tx.address.create({ data: { ...data, userId, isDefault } });

      // never leave the user without a default address
      if (!(await tx.address.count({ where: { userId, isDefault: true } }))) {
        await tx.address.update({ where: { id: row.id }, data: { isDefault: true } });
        row.isDefault = true;
      }
      return row;
    });

    return {
      ok: true,
      message: id ? "نشانی ویرایش شد" : "نشانی جدید ذخیره شد",
      data: {
        id: Number(saved.id),
        provinceId: Number(city.provinceId),
        provinceName: city.province.name,
        cityId: Number(city.id),
        cityName: city.name,
        address: saved.address,
        postalCode: saved.postalCode,
        isDefault: saved.isDefault,
      },
    };
  });
}

export async function deleteAddressAction(id: number): Promise<ActionResult> {
  return userAction(async (user) => {
    const userId = BigInt(user.id);
    const address = await db.address.findFirst({ where: { id: BigInt(zId.parse(id)), userId } });
    if (!address) return { ok: false, message: "نشانی پیدا نشد" };
    await db.$transaction(async (tx) => {
      await tx.address.delete({ where: { id: address.id } });
      if (address.isDefault) {
        const next = await tx.address.findFirst({ where: { userId }, orderBy: { id: "desc" } });
        if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
      }
    });
    return { ok: true, message: "نشانی حذف شد" };
  });
}

export async function setDefaultAddressAction(id: number): Promise<ActionResult> {
  return userAction(async (user) => {
    const userId = BigInt(user.id);
    const address = await db.address.findFirst({ where: { id: BigInt(zId.parse(id)), userId }, select: { id: true } });
    if (!address) return { ok: false, message: "نشانی پیدا نشد" };
    await db.$transaction([
      db.address.updateMany({ where: { userId }, data: { isDefault: false } }),
      db.address.update({ where: { id: address.id }, data: { isDefault: true } }),
    ]);
    return { ok: true, message: "نشانی پیش‌فرض تغییر کرد" };
  });
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export async function updateProfileAction(input: ProfileInput): Promise<ActionResult> {
  return userAction(async (user) => {
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "لطفاً خطاهای فرم را برطرف کنید", errors: firstErrors(parsed.error) };
    const { firstName, lastName, email, nationalCode, birth } = parsed.data;

    const birthDate = birth ? jalaliToDate(birth.jy, birth.jm, birth.jd) : null;
    if (birthDate && (birthDate.getTime() > Date.now() || birthDate.getUTCFullYear() < 1900)) {
      return { ok: false, message: "تاریخ تولد معتبر نیست", errors: { birth: "تاریخ تولد معتبر نیست" } };
    }

    if (email) {
      const taken = await db.user.findFirst({ where: { email, id: { not: BigInt(user.id) } }, select: { id: true } });
      if (taken) return { ok: false, message: "این ایمیل قبلاً برای حساب دیگری ثبت شده است", errors: { email: "این ایمیل قبلاً ثبت شده است" } };
    }

    await db.user.update({ where: { id: BigInt(user.id) }, data: { firstName, lastName, email, nationalCode, birthDate } });
    return { ok: true, message: "اطلاعات حساب کاربری ذخیره شد" };
  });
}

/* ------------------------------------------------------------------ */
/* Sessions                                                            */
/* ------------------------------------------------------------------ */

export async function revokeSessionAction(id: number): Promise<ActionResult> {
  return userAction(async (user) => {
    const sessionId = zId.parse(id);
    if (sessionId === user.sessionId) return { ok: false, message: "برای خروج از این دستگاه از دکمه‌ی «خروج از حساب» استفاده کنید" };
    const res = await db.userSession.deleteMany({ where: { id: BigInt(sessionId), userId: BigInt(user.id) } });
    return res.count ? { ok: true, message: "دستگاه از حساب شما خارج شد" } : { ok: false, message: "این نشست پیدا نشد" };
  });
}

export async function revokeOtherSessionsAction(): Promise<ActionResult> {
  return userAction(async (user) => {
    const res = await db.userSession.deleteMany({ where: { userId: BigInt(user.id), id: { not: BigInt(user.sessionId) } } });
    return { ok: true, message: res.count ? `${res.count.toLocaleString("fa-IR")} دستگاه دیگر از حساب شما خارج شد` : "دستگاه دیگری وارد حساب شما نبود" };
  });
}

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */

/** Adds (`liked: true`) or removes a product from the signed-in user's wishlist. */
export async function setWishlistAction(productId: number, liked: boolean): Promise<ActionResult> {
  return userAction(
    async (user) => {
      const id = BigInt(zId.parse(productId));
      const userId = BigInt(user.id);
      if (!rateLimit(`wishlist:${user.id}`, 120, 60_000).ok) return { ok: false, message: "کمی آهسته‌تر! چند ثانیه بعد دوباره تلاش کنید." };
      if (liked) {
        const product = await db.product.findFirst({ where: { id, status: "published" }, select: { id: true } });
        if (!product) return { ok: false, message: "محصول پیدا نشد" };
        const count = await db.wishlist.count({ where: { userId } });
        if (count >= 200) return { ok: false, message: "فهرست علاقه‌مندی‌های شما پر است" };
        await db.wishlist.createMany({ data: [{ userId, productId: id }], skipDuplicates: true });
        return { ok: true };
      }
      await db.wishlist.deleteMany({ where: { userId, productId: id } });
      return { ok: true };
    },
    // the heart updates optimistically; no need to re-render the page
    { refresh: false },
  );
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

/** Pending and rejected reviews can be withdrawn; published ones stay. */
export async function deleteReviewAction(id: number): Promise<ActionResult> {
  return userAction(async (user) => {
    const res = await db.productReview.deleteMany({ where: { id: BigInt(zId.parse(id)), userId: BigInt(user.id), status: { in: ["pending", "rejected"] } } });
    return res.count ? { ok: true, message: "نظر حذف شد" } : { ok: false, message: "فقط نظرهای در انتظار یا ردشده قابل حذف هستند" };
  });
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

/** A customer can cancel an order while it is still waiting for review and unpaid. */
export async function cancelOrderAction(number: string): Promise<ActionResult> {
  return userAction(async (user) => {
    if (!/^VH-\d{4,12}$/.test(number)) return { ok: false, message: "سفارش پیدا نشد" };
    await db.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { number, userId: BigInt(user.id) },
        include: { items: { select: { productId: true, quantity: true } } },
      });
      if (!order) throw new UserError("سفارش پیدا نشد");
      if (order.status !== "pending" || order.paymentStatus === "paid") {
        throw new UserError("این سفارش در حال پردازش است و دیگر قابل لغو نیست؛ برای لغو با پشتیبانی تماس بگیرید");
      }
      const updated = await tx.order.updateMany({ where: { id: order.id, status: "pending", paymentStatus: { not: "paid" } }, data: { status: "cancelled", paymentLink: null } });
      if (updated.count !== 1) throw new UserError("وضعیت سفارش تغییر کرده است؛ صفحه را تازه کنید");
      // give the reserved stock back
      for (const item of order.items) {
        if (!item.productId) continue;
        await tx.product.updateMany({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        await tx.product.updateMany({ where: { id: item.productId, soldCount: { gte: item.quantity } }, data: { soldCount: { decrement: item.quantity } } });
      }
    });
    updateTag(TAGS.catalog);
    return { ok: true, message: "سفارش لغو شد" };
  });
}
