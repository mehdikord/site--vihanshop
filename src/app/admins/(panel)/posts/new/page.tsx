import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { emptyPost, loadPostCategories } from "../form-data";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "مقاله جدید" };
// per-request admin page (session + live data)
export const instant = false;

export default async function NewPostPage() {
  await requireAdmin();
  return <PostForm initial={emptyPost} categories={await loadPostCategories()} />;
}
