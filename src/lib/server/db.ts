import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { env, isProduction } from "./env";

function createClient() {
  // Prefer DATABASE_URL when provided (single source of truth), otherwise fall back to individual DB_* vars.
  const adapter = new PrismaMariaDb({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,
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

// Reuse a single client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

export const db = globalForPrisma.__prisma ?? createClient();

if (!isProduction) globalForPrisma.__prisma = db;
