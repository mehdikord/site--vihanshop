import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { S3Client } from "@aws-sdk/client-s3";
import { PrismaClient } from "../../src/generated/prisma/client";
import { databaseConfig } from "../../src/lib/server/database-config";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined) throw new Error(`Missing env variable ${name}`);
  return value;
}

export const db = new PrismaClient({
  adapter: new PrismaMariaDb(databaseConfig(required("DATABASE_URL"))),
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
