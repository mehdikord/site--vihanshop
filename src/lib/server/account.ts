import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { AddressItem } from "@/lib/account";
import { productImageUrl } from "@/lib/media";
import type { OrderStatus, PaymentStatus } from "@/lib/order-meta";
import type { ProductSummary } from "@/lib/types";
import { getProductsByIds } from "./catalog";
import { db } from "./db";

/**
 * Data access for the customer account area. Every function is scoped to a user id that
 * the caller got from `requireUser()`; nothing here trusts an id coming from the browser.
 */

export const ACTIVE_STATUSES = ["pending", "processing", "shipped"] as const satisfies readonly OrderStatus[];

export const ORDER_TABS = ["all", "active", "delivered", "cancelled"] as const;
export type OrderTab = (typeof ORDER_TABS)[number];

const tabWhere: Record<OrderTab, Prisma.OrderWhereInput> = {
  all: {},
  active: { status: { in: [...ACTIVE_STATUSES] } },
  delivered: { status: "delivered" },
  cancelled: { status: "cancelled" },
};

export const ORDERS_PAGE_SIZE = 8;

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export type OrderThumb = { name: string; image: string | null; slug: string | null; quantity: number };

export type OrderCardData = {
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  itemsCount: number;
  thumbs: OrderThumb[];
  shippingTitle: string;
  trackingCode: string | null;
};

const cardSelect = {
  number: true,
  createdAt: true,
  status: true,
  paymentStatus: true,
  total: true,
  shippingTitle: true,
  trackingCode: true,
  items: { orderBy: { id: "asc" }, select: { productName: true, productImage: true, productSlug: true, quantity: true } },
} satisfies Prisma.OrderSelect;

function toCard(o: Prisma.OrderGetPayload<{ select: typeof cardSelect }>): OrderCardData {
  return {
    number: o.number,
    createdAt: o.createdAt.toISOString(),
    status: o.status,
    paymentStatus: o.paymentStatus,
    total: o.total,
    itemsCount: o.items.reduce((s, i) => s + i.quantity, 0),
    thumbs: o.items.map((i) => ({ name: i.productName, image: i.productImage, slug: i.productSlug, quantity: i.quantity })),
    shippingTitle: o.shippingTitle,
    trackingCode: o.trackingCode,
  };
}

export async function getOrderTabCounts(userId: number): Promise<Record<OrderTab, number>> {
  const groups = await db.order.groupBy({ by: ["status"], where: { userId: BigInt(userId) }, _count: { _all: true } });
  const of = (s: OrderStatus) => groups.find((g) => g.status === s)?._count._all ?? 0;
  const all = groups.reduce((s, g) => s + g._count._all, 0);
  return { all, active: ACTIVE_STATUSES.reduce((s, st) => s + of(st), 0), delivered: of("delivered"), cancelled: of("cancelled") };
}

export async function getOrders(userId: number, tab: OrderTab, page: number) {
  const where: Prisma.OrderWhereInput = { userId: BigInt(userId), ...tabWhere[tab] };
  const [rows, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { id: "desc" }, skip: (page - 1) * ORDERS_PAGE_SIZE, take: ORDERS_PAGE_SIZE, select: cardSelect }),
    db.order.count({ where }),
  ]);
  return { orders: rows.map(toCard), total, pages: Math.max(1, Math.ceil(total / ORDERS_PAGE_SIZE)) };
}

export type OrderDetail = OrderCardData & {
  updatedAt: string;
  paidAt: string | null;
  firstName: string;
  lastName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  note: string | null;
  subtotal: number;
  discountTotal: number;
  cashDiscount: number;
  installmentFee: number;
  paymentLink: string | null;
  shippingCost: number;
  paymentMethod: string;
  items: {
    id: number;
    productId: number | null;
    name: string;
    slug: string | null;
    image: string | null;
    unitPrice: number;
    discountPercent: number;
    unitFinalPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
};

export async function getOrderDetail(userId: number, number: string): Promise<OrderDetail | null> {
  if (!/^VH-\d{4,12}$/.test(number)) return null;
  const o = await db.order.findFirst({
    where: { number, userId: BigInt(userId) },
    include: { items: { orderBy: { id: "asc" } } },
  });
  if (!o) return null;
  return {
    ...toCard(o),
    updatedAt: o.updatedAt.toISOString(),
    paidAt: o.paidAt?.toISOString() ?? null,
    firstName: o.firstName,
    lastName: o.lastName,
    phone: o.phone,
    province: o.province,
    city: o.city,
    address: o.address,
    postalCode: o.postalCode,
    note: o.note,
    subtotal: o.subtotal,
    discountTotal: o.discountTotal,
    cashDiscount: o.cashDiscount,
    installmentFee: o.installmentFee,
    paymentLink: o.paymentLink,
    shippingCost: o.shippingCost,
    paymentMethod: o.paymentMethod,
    items: o.items.map((i) => ({
      id: Number(i.id),
      productId: i.productId ? Number(i.productId) : null,
      name: i.productName,
      slug: i.productSlug,
      image: i.productImage,
      unitPrice: i.unitPrice,
      discountPercent: i.discountPercent,
      unitFinalPrice: i.unitFinalPrice,
      quantity: i.quantity,
      lineTotal: i.lineTotal,
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Invoices                                                            */
/* ------------------------------------------------------------------ */

export type InvoiceRow = {
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  itemsCount: number;
  subtotal: number;
  discountTotal: number;
  shippingCost: number;
  total: number;
};

export async function getInvoices(userId: number, page: number) {
  const where = { userId: BigInt(userId) };
  const [rows, total, paid, unpaid] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * ORDERS_PAGE_SIZE,
      take: ORDERS_PAGE_SIZE,
      select: {
        number: true,
        createdAt: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        subtotal: true,
        discountTotal: true,
        shippingCost: true,
        total: true,
        items: { select: { quantity: true } },
      },
    }),
    db.order.count({ where }),
    db.order.aggregate({ where: { ...where, paymentStatus: "paid" }, _sum: { total: true, discountTotal: true }, _count: { _all: true } }),
    db.order.aggregate({ where: { ...where, paymentStatus: "unpaid", status: { not: "cancelled" } }, _sum: { total: true }, _count: { _all: true } }),
  ]);
  return {
    invoices: rows.map(
      (o): InvoiceRow => ({
        number: o.number,
        createdAt: o.createdAt.toISOString(),
        status: o.status,
        paymentStatus: o.paymentStatus,
        paymentMethod: o.paymentMethod,
        itemsCount: o.items.reduce((s, i) => s + i.quantity, 0),
        subtotal: o.subtotal,
        discountTotal: o.discountTotal,
        shippingCost: o.shippingCost,
        total: o.total,
      }),
    ),
    total,
    pages: Math.max(1, Math.ceil(total / ORDERS_PAGE_SIZE)),
    stats: {
      paidTotal: paid._sum.total ?? 0,
      paidCount: paid._count._all,
      savedTotal: paid._sum.discountTotal ?? 0,
      unpaidTotal: unpaid._sum.total ?? 0,
      unpaidCount: unpaid._count._all,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */

export async function getWishlistIds(userId: number): Promise<number[]> {
  const rows = await db.wishlist.findMany({ where: { userId: BigInt(userId) }, orderBy: { id: "desc" }, select: { productId: true } });
  return rows.map((r) => Number(r.productId));
}

export async function getWishlistProducts(userId: number, limit?: number): Promise<ProductSummary[]> {
  const ids = await getWishlistIds(userId);
  return getProductsByIds(limit ? ids.slice(0, limit) : ids);
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

export type MyReview = {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  status: "pending" | "approved" | "rejected";
  adminReply: string | null;
  createdAt: string;
  verified: boolean;
  product: { name: string; slug: string; image: string | null };
};

export async function getMyReviews(userId: number): Promise<MyReview[]> {
  const rows = await db.productReview.findMany({
    where: { userId: BigInt(userId) },
    orderBy: { id: "desc" },
    take: 100,
    include: { product: { select: { name: true, slug: true, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { media: { select: { path: true } } } } } } },
  });
  return rows.map((r) => ({
    id: Number(r.id),
    rating: r.rating,
    title: r.title,
    body: r.body,
    status: r.status,
    adminReply: r.adminReply,
    createdAt: r.createdAt.toISOString(),
    verified: r.isVerifiedBuyer,
    product: { name: r.product.name, slug: r.product.slug, image: r.product.images[0] ? productImageUrl(r.product.images[0].media.path) : null },
  }));
}

/** Products the user received (delivered orders) but has not reviewed yet. */
export async function getAwaitingReviews(userId: number, limit = 8): Promise<ProductSummary[]> {
  const uid = BigInt(userId);
  const [bought, reviewed] = await Promise.all([
    db.orderItem.findMany({
      where: { order: { userId: uid, status: "delivered" }, productId: { not: null } },
      orderBy: { id: "desc" },
      distinct: ["productId"],
      select: { productId: true },
      take: 60,
    }),
    db.productReview.findMany({ where: { userId: uid }, select: { productId: true } }),
  ]);
  const done = new Set(reviewed.map((r) => Number(r.productId)));
  const ids = bought.map((b) => Number(b.productId)).filter((id) => !done.has(id));
  return getProductsByIds(ids.slice(0, limit));
}

/** True when the user has a delivered order that contains the product. */
export async function hasBought(userId: number, productId: number): Promise<boolean> {
  const found = await db.orderItem.findFirst({
    where: { productId: BigInt(productId), order: { userId: BigInt(userId), status: "delivered" } },
    select: { id: true },
  });
  return !!found;
}

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

export async function getAddresses(userId: number): Promise<AddressItem[]> {
  const rows = await db.address.findMany({
    where: { userId: BigInt(userId) },
    orderBy: [{ isDefault: "desc" }, { id: "desc" }],
    include: { province: { select: { name: true } }, city: { select: { name: true } } },
  });
  return rows.map((a) => ({
    id: Number(a.id),
    provinceId: Number(a.provinceId),
    provinceName: a.province.name,
    cityId: Number(a.cityId),
    cityName: a.city.name,
    address: a.address,
    postalCode: a.postalCode,
    isDefault: a.isDefault,
  }));
}

/* ------------------------------------------------------------------ */
/* Profile & sessions                                                  */
/* ------------------------------------------------------------------ */

export type ProfileData = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  nationalCode: string;
  /** "YYYY-MM-DD" (calendar date) or null */
  birthDate: string | null;
  createdAt: string;
};

export async function getProfile(userId: number): Promise<ProfileData> {
  const u = await db.user.findUniqueOrThrow({ where: { id: BigInt(userId) } });
  return {
    firstName: u.firstName ?? "",
    lastName: u.lastName ?? "",
    phone: u.phone,
    email: u.email ?? "",
    nationalCode: u.nationalCode ?? "",
    birthDate: u.birthDate ? u.birthDate.toISOString().slice(0, 10) : null,
    createdAt: u.createdAt.toISOString(),
  };
}

/** 0–100: how much of the optional profile is filled in. */
export function profileCompletion(p: Pick<ProfileData, "firstName" | "lastName" | "email" | "nationalCode" | "birthDate">, addresses: number): number {
  const checks = [!!p.firstName, !!p.lastName, !!p.email, !!p.nationalCode, !!p.birthDate, addresses > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export type SessionRow = { id: number; ip: string | null; userAgent: string | null; lastActivityAt: string; createdAt: string; current: boolean };

export async function getSessions(userId: number, currentSessionId: number): Promise<SessionRow[]> {
  const rows = await db.userSession.findMany({
    where: { userId: BigInt(userId), expiresAt: { gt: new Date() } },
    orderBy: { lastActivityAt: "desc" },
    take: 20,
  });
  return rows.map((s) => ({
    id: Number(s.id),
    ip: s.ipAddress,
    userAgent: s.userAgent,
    lastActivityAt: s.lastActivityAt.toISOString(),
    createdAt: s.createdAt.toISOString(),
    current: Number(s.id) === currentSessionId,
  }));
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export async function getDashboard(userId: number) {
  const uid = BigInt(userId);
  const [profile, counts, spent, wishlistCount, addressesCount, reviewsCount, activeOrder, recent, wishlist, awaiting] = await Promise.all([
    getProfile(userId),
    getOrderTabCounts(userId),
    db.order.aggregate({ where: { userId: uid, status: { not: "cancelled" } }, _sum: { total: true, discountTotal: true } }),
    db.wishlist.count({ where: { userId: uid } }),
    db.address.count({ where: { userId: uid } }),
    db.productReview.count({ where: { userId: uid } }),
    db.order.findFirst({ where: { userId: uid, status: { in: [...ACTIVE_STATUSES] } }, orderBy: { id: "desc" }, select: cardSelect }),
    db.order.findMany({ where: { userId: uid }, orderBy: { id: "desc" }, take: 4, select: cardSelect }),
    getWishlistProducts(userId, 8),
    getAwaitingReviews(userId, 6),
  ]);

  return {
    profile,
    completion: profileCompletion(profile, addressesCount),
    counts,
    spent: spent._sum.total ?? 0,
    saved: spent._sum.discountTotal ?? 0,
    wishlistCount,
    addressesCount,
    reviewsCount,
    activeOrder: activeOrder ? toCard(activeOrder) : null,
    recent: recent.map(toCard),
    wishlist,
    awaiting,
  };
}

/** Badges for the account navigation. */
export async function getNavCounts(userId: number) {
  const uid = BigInt(userId);
  const [active, wishlist, addresses, awaiting, user] = await Promise.all([
    db.order.count({ where: { userId: uid, status: { in: [...ACTIVE_STATUSES] } } }),
    db.wishlist.count({ where: { userId: uid } }),
    db.address.count({ where: { userId: uid } }),
    getAwaitingReviews(userId, 20).then((p) => p.length),
    db.user.findUniqueOrThrow({ where: { id: uid }, select: { createdAt: true } }),
  ]);
  return { counts: { active, wishlist, addresses, awaiting }, memberSince: user.createdAt.toISOString() };
}
