import "server-only";
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  type GetObjectCommandOutput,
} from "@aws-sdk/client-s3";
import { env } from "./env";

/**
 * ArvanCloud Object Storage (S3 compatible).
 * The bucket is private: files are streamed to visitors by the app (see app/api/media).
 * Object keys are exactly the media paths ("products/images/mug-01.webp").
 */
const globalForS3 = globalThis as unknown as { __s3?: S3Client };

export const s3 =
  globalForS3.__s3 ??
  new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: true,
    credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
  });

globalForS3.__s3 = s3;

const Bucket = env.S3_BUCKET;

export async function putObject(key: string, body: Buffer | Uint8Array, contentType: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ACL: "private",
    }),
  );
}

export async function getObject(key: string, range?: string | null): Promise<GetObjectCommandOutput> {
  return s3.send(new GetObjectCommand({ Bucket, Key: key, Range: range ?? undefined }));
}

export async function objectExists(key: string): Promise<boolean> {
  try {
    await s3.send(new HeadObjectCommand({ Bucket, Key: key }));
    return true;
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404) return false;
    throw error;
  }
}

export async function copyObject(from: string, to: string) {
  await s3.send(
    new CopyObjectCommand({
      Bucket,
      Key: to,
      CopySource: `${Bucket}/${from.split("/").map(encodeURIComponent).join("/")}`,
      ACL: "private",
      MetadataDirective: "COPY",
    }),
  );
}

export async function deleteObject(key: string) {
  await s3.send(new DeleteObjectCommand({ Bucket, Key: key }));
}

export async function deleteObjects(keys: string[]) {
  for (let i = 0; i < keys.length; i += 1000) {
    const chunk = keys.slice(i, i + 1000);
    if (!chunk.length) continue;
    await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: chunk.map((Key) => ({ Key })), Quiet: true } }));
  }
}

/** Move = copy + delete (S3 has no rename). */
export async function moveObject(from: string, to: string) {
  if (from === to) return;
  await copyObject(from, to);
  await deleteObject(from);
}
