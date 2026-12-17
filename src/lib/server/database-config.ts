// Shared by Next.js and the standalone Prisma seed scripts.
export function databaseConfig(databaseUrl: string, connectionLimit = 5) {
  const url = URL.canParse(databaseUrl) ? new URL(databaseUrl) : null;
  if (url?.protocol !== "mysql:" || !url.hostname || !url.username || !/^\/[^/]+$/.test(url.pathname)) {
    throw new Error("DATABASE_URL must have the form mysql://user:password@host:3306/database");
  }

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: Math.min(connectionLimit, 5),
    connectTimeout: 10_000,
    allowPublicKeyRetrieval: true,
    timezone: "Z",
  };
}
