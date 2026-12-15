"use server";

import { z } from "zod";
import { adminAction, fail, ok } from "@/lib/server/action";
import { db } from "@/lib/server/db";

const ids = z.array(z.coerce.number().int().positive()).min(1).max(200);

export async function markMessagesAction(input: number[], read: boolean) {
  return adminAction(async () => {
    const parsed = ids.safeParse(input);
    if (!parsed.success) return fail("موردی انتخاب نشده است");
    await db.contactMessage.updateMany({
      where: { id: { in: parsed.data.map(BigInt) } },
      data: read ? { isRead: true, readAt: new Date() } : { isRead: false, readAt: null },
    });
    return ok(read ? "خوانده شد" : "خوانده‌نشده علامت خورد");
  });
}

/** Opening a message marks it as read (silently, no toast). */
export async function openMessageAction(id: number) {
  return adminAction(async () => {
    await db.contactMessage.updateMany({ where: { id: BigInt(id), isRead: false }, data: { isRead: true, readAt: new Date() } });
    return ok();
  });
}

export async function deleteMessagesAction(input: number[]) {
  return adminAction(async () => {
    const parsed = ids.safeParse(input);
    if (!parsed.success) return fail("موردی انتخاب نشده است");
    const { count } = await db.contactMessage.deleteMany({ where: { id: { in: parsed.data.map(BigInt) } } });
    return ok(`${count.toLocaleString("fa-IR")} پیام حذف شد`);
  });
}
