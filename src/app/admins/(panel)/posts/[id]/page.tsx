import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { idParam } from "@/lib/server/list-params";
import { loadPost, loadPostCategories } from "../form-data";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "ویرایش مقاله" };
// per-request admin page (session + live data)
export const instant = false;

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = idParam((await params).id);
  if (!id) notFound();
  const [post, categories] = await Promise.all([loadPost(id), loadPostCategories()]);
  if (!post) notFound();
  return <PostForm key={post.id} initial={post} categories={categories} />;
}
