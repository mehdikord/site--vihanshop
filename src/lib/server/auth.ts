import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SECURE_COOKIES } from "@/lib/auth-cookie";
import { db } from "./db";
import { hashToken, randomToken } from "./security";

/**
 * Admin sessions.
 *
 * - The cookie holds a random opaque token; the DB stores only its peppered SHA-256.
 * - Sessions are revocable (logout, deactivating an admin, changing a password).
 * - `proxy.ts` only checks that the cookie exists (optimistic redirect); the real
 *   check happens here, in every page, Server Action and Route Handler.
 */
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const LONG_SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days ("remember me")
const TOUCH_EVERY_MS = 5 * 60 * 1000;

export type CurrentAdmin = { id: number; name: string; phone: string; sessionId: number };

export async function createAdminSession(adminId: bigint, remember: boolean, meta: { ip: string; userAgent: string }) {
  const token = randomToken(32);
  const ttl = remember ? LONG_SESSION_MS : SHORT_SESSION_MS;
  const expiresAt = new Date(Date.now() + ttl);

  await db.adminSession.create({
    data: { adminId, tokenHash: hashToken(token), ipAddress: meta.ip, userAgent: meta.userAgent, expiresAt },
  });

  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: SECURE_COOKIES,
    sameSite: "lax",
    path: "/",
    // without "remember me" the cookie dies with the browser (the DB row still expires in 12h)
    ...(remember ? { expires: expiresAt } : {}),
  });
}

/** Resolves the signed-in admin for the current request (memoized per request). */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  // sessions are checked against the current time: always evaluate at request time
  await connection();

  const session = await db.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { admin: { select: { id: true, name: true, phone: true, isActive: true } } },
  });

  const now = Date.now();
  if (!session || session.expiresAt.getTime() <= now || !session.admin.isActive) return null;

  if (now - session.lastActivityAt.getTime() > TOUCH_EVERY_MS) {
    await db.adminSession.update({ where: { id: session.id }, data: { lastActivityAt: new Date(now) } }).catch(() => {});
  }

  return { id: Number(session.admin.id), name: session.admin.name, phone: session.admin.phone, sessionId: Number(session.id) };
});

/** Use in admin pages and Server Actions: redirects to the login page when not signed in. */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admins/login");
  return admin;
}

export async function destroyCurrentSession() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(ADMIN_COOKIE);
}

export async function purgeExpiredSessions() {
  await db.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
}
