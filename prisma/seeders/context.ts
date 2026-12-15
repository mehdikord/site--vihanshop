import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { S3Client } from "@aws-sdk/client-s3";
import { PrismaClient } from "../../src/generated/prisma/client";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined) throw new Error(`Missing env variable ${name}`);
  return value;
}

export const db = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: required("DB_USERNAME"),
    password: process.env.DB_PASSWORD ?? "",
    database: required("DB_DATABASE"),
    connectionLimit: 5,
    allowPublicKeyRetrieval: true,
    timezone: "Z",
  }),
});

export const s3 = new S3Client({
  endpoint: required("S3_ENDPOINT"),
  region: required("S3_REGION"),
  forcePathStyle: true,
  credentials: { accessKeyId: required("S3_ACCESS_KEY"), secretAccessKey: required("S3_SECRET_KEY") },
});

export const bucket = required("S3_BUCKET");

export function log(scope: string, message: string) {
  console.log(`  \x1b[36m${scope.padEnd(20)}\x1b[0m ${message}`);
}
