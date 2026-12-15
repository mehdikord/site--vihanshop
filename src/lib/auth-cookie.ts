/**
 * Session cookie names, shared by `proxy.ts` and the server auth modules.
 * On HTTPS the cookies use the `__Host-` prefix (secure, host-only, path=/).
 */
export const SECURE_COOKIES = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");

export const ADMIN_COOKIE = SECURE_COOKIES ? "__Host-vihan_admin" : "vihan_admin";

/** customer (shop user) session */
export const USER_COOKIE = SECURE_COOKIES ? "__Host-vihan_session" : "vihan_session";
