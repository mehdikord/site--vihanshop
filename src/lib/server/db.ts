import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseConfig } from "./database-config";
import { env, isProduction } from "./env";

function createClient() {
  const adapter = new PrismaMariaDb(databaseConfig(env.DATABASE_URL, env.DB_CONNECTION_LIMIT));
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
