import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { env, isProduction } from "./env";

/**
 * Safely URL-decode a value. Plain passwords without `%` sequences pass through unchanged;
 * malformed sequences fall back to the raw value instead of throwing.
 */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Parse DATABASE_URL (e.g. mysql://user:pass@host:port/db) into adapter config.
 * The WHATWG URL API automatically decodes username & password, which fixes the
 * URL-encoded password problem in production .env files.
 */
function parseDatabaseUrl(): {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
} | null {
  if (!env.DATABASE_URL) return null;
  try {
    const parsed = new URL(env.DATABASE_URL);
    return {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: parsed.username,
      password: parsed.password,
      database: parsed.pathname.replace(/^\//, ""),
    };
  } catch {
    return null;
  }
}

function createClient() {
  // Prefer DATABASE_URL (single source of truth, auto-decoded password), else individual DB_* vars.
  const urlConfig = parseDatabaseUrl();
  const adapter = new PrismaMariaDb({
    host: urlConfig?.host ?? env.DB_HOST,
    port: urlConfig?.port ?? env.DB_PORT,
    user: urlConfig?.user ?? env.DB_USERNAME,
    password: urlConfig?.password ?? safeDecode(env.DB_PASSWORD),
    database: urlConfig?.database ?? env.DB_DATABASE,
    // Keep the pool small so serverless / build workers don't exhaust connections.
    connectionLimit: Math.min(env.DB_CONNECTION_LIMIT, 5),
    // Fail fast instead of hanging forever when the DB is unreachable during build.
    connectTimeout: 10_000,
    // MySQL 8+/9 default auth (caching_sha2_password) over a non-TLS local socket
    allowPublicKeyRetrieval: true,
    timezone: "Z",
  });
  return new PrismaClient({ adapter, log: isProduction ? ["error"] : ["error", "warn"] });
}

/**
 * Run a Prisma query but return `fallback` when the DB is unreachable.
 * Keeps `next build` from crashing when the database isn't reachable at
 * prerender time; data is still fetched normally at request time.
 */
export async function dbOrEmpty<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

// Reuse a single client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

export const db = globalForPrisma.__prisma ?? createClient();

if (!isProduction) globalForPrisma.__prisma = db;
