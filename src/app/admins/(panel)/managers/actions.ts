"use server";

import { z } from "zod";
import { adminAction, fail, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { zBool, zMobile, zOptionalId, zPassword, zRequired } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  name: zRequired(100, "نام"),
  phone: zMobile,
  password: z.union([zPassword, z.literal("")]).optional().default(""),
  isActive: zBool,
});

export async function saveManagerAction(input: z.input<typeof schema>) {
  return adminAction(async (me) => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, name, phone, password, isActive } = v.data;
    const self = id === me.id;

    if (!id && !password) return fail("برای مدیر جدید رمز عبور تعیین کنید", { password: "رمز عبور الزامی است" });
    if (self && !isActive) return fail("نمی‌توانید حساب خودتان را غیرفعال کنید", { isActive: "حساب خودتان" });
    if (self && password) return fail("رمز عبور خودتان را از صفحه‌ی «حساب من» تغییر دهید", { password: "از صفحه‌ی حساب من" });

    if (!id) {
      await db.admin.create({ data: { name, phone, isActive, password: await hashPassword(password) } });
      return ok("مدیر جدید اضافه شد");
    }

    const adminId = BigInt(id);
    await db.$transaction(async (tx) => {
      await tx.admin.update({ where: { id: adminId }, data: { name, phone, isActive, ...(password && { password: await hashPassword(password) }) } });
      // a new password or deactivation signs the admin out everywhere
      if (password || !isActive) await tx.adminSession.deleteMany({ where: { adminId } });
    });
    return ok(password ? "اطلاعات به‌روز شد و مدیر از همه‌ی دستگاه‌ها خارج شد" : "اطلاعات مدیر به‌روز شد");
  });
}

export async function deleteManagerAction(id: number) {
  return adminAction(async (me) => {
    if (id === me.id) return fail("نمی‌توانید حساب خودتان را حذف کنید");
    const adminId = BigInt(id);
    const others = await db.admin.count({ where: { isActive: true, id: { not: adminId } } });
    if (others < 1) return fail("حداقل یک مدیر فعال باید باقی بماند");
    // sessions cascade; posts and uploaded media keep existing without an owner
    await db.admin.delete({ where: { id: adminId } });
    return ok("مدیر حذف شد");
  });
}

export async function revokeManagerSessionsAction(id: number) {
  return adminAction(async (me) => {
    const where = id === me.id ? { adminId: BigInt(id), id: { not: BigInt(me.sessionId) } } : { adminId: BigInt(id) };
    const { count } = await db.adminSession.deleteMany({ where });
    return ok(count ? `${count.toLocaleString("fa-IR")} نشست بسته شد` : "نشست فعالی وجود نداشت");
  });
}
