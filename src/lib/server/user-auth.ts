import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { USER_COOKIE, SECURE_COOKIES } from "@/lib/auth-cookie";
import { fullNameOf, type SessionUser } from "@/lib/account";
import { db } from "./db";
import { hashToken, randomToken } from "./security";

/**
 * Customer sessions (same model as the admin sessions, separate table and cookie).
 *
 * - The cookie holds a random opaque token; the DB stores only its peppered SHA-256.
 * - Customers stay signed in for 60 days on the device; sessions can be revoked from
 *   the account page ("active devices").
 * - `proxy.ts` only checks that the cookie exists; every page and Server Action checks
 *   the session again through `getCurrentUser()` / `requireUser()`.
 */
const SESSION_MS = 60 * 24 * 60 * 60 * 1000;
const TOUCH_EVERY_MS = 10 * 60 * 1000;

export type CurrentUser = SessionUser & { sessionId: number };

export async function createUserSession(userId: bigint, meta: { ip: string; userAgent: string }) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.userSession.create({
    data: { userId, tokenHash: hashToken(token), ipAddress: meta.ip, userAgent: meta.userAgent, expiresAt },
  });
  (await cookies()).set(USER_COOKIE, token, { httpOnly: true, secure: SECURE_COOKIES, sameSite: "lax", path: "/", expires: expiresAt });
}

/** The signed-in customer for the current request (memoized per request), or null. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(USER_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  // sessions are checked against the current time: always evaluate at request time
  await connection();

  const session = await db.userSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, firstName: true, lastName: true, phone: true, isActive: true } } },
  });
  const now = Date.now();
  if (!session || session.expiresAt.getTime() <= now || !session.user.isActive) return null;

  if (now - session.lastActivityAt.getTime() > TOUCH_EVERY_MS) {
    await db.userSession.update({ where: { id: session.id }, data: { lastActivityAt: new Date(now) } }).catch(() => {});
  }

  const u = session.user;
  return {
    id: Number(u.id),
    firstName: u.firstName ?? "",
    lastName: u.lastName ?? "",
    phone: u.phone,
    fullName: fullNameOf(u),
    sessionId: Number(session.id),
  };
});

/** Pages and Server Actions of the account area: redirects to the login page when signed out. */
export async function requireUser(next = "/users"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export function toSessionUser(user: CurrentUser): SessionUser {
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, phone: user.phone, fullName: user.fullName };
}

export async function destroyCurrentUserSession() {
  const store = await cookies();
  const token = store.get(USER_COOKIE)?.value;
  if (token) await db.userSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(USER_COOKIE);
}

export async function purgeExpiredUserSessions() {
  await db.userSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
}
