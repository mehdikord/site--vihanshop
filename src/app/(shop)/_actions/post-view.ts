"use server";

import { z } from "zod";
import { db } from "@/lib/server/db";
import { rateLimit, requestMeta } from "@/lib/server/security";

const id = z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER);

/**
 * Counts one view of a live post. Throttled per visitor IP and post, and globally per IP,
 * so refreshing or scripting the endpoint can't inflate the counter. Never touches caches.
 */
export async function trackPostViewAction(postId: number): Promise<void> {
  const parsed = id.safeParse(postId);
  if (!parsed.success) return;
  const { ip } = await requestMeta();
  if (!rateLimit(`post-view:${ip}`, 60, 60 * 60_000).ok) return;
  if (!rateLimit(`post-view:${ip}:${parsed.data}`, 1, 6 * 60 * 60_000).ok) return;
  await db.post
    .updateMany({ where: { id: BigInt(parsed.data), status: "published", publishedAt: { lte: new Date() } }, data: { viewsCount: { increment: 1 } } })
    .catch(() => {});
}
