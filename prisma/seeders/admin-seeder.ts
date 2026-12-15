import bcrypt from "bcryptjs";
import { db, log } from "./context";

/** Creates the default administrator (idempotent — an existing account is left untouched). */
export async function adminSeeder() {
  const phone = "09120000000";
  const existing = await db.admin.findUnique({ where: { phone } });
  if (existing) {
    log("AdminSeeder", `admin ${phone} already exists — skipped`);
    return;
  }
  await db.admin.create({
    data: { name: "Admin", phone, password: await bcrypt.hash("admin123", 12), isActive: true },
  });
  log("AdminSeeder", `created admin ${phone}`);
}
