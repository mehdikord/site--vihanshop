import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/server/auth";
import { UserError } from "@/lib/server/errors";
import { uploadMedia } from "@/lib/server/media";
import { isSameOrigin, rateLimit } from "@/lib/server/security";

/**
 * Admin file upload (multipart: `file`, optional `folderId`).
 * A route handler instead of a Server Action so large videos are not limited
 * by the Server Action body size and the browser can report upload progress.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ ok: false, message: "درخواست نامعتبر است" }, { status: 403 });

  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "نشست شما منقضی شده است؛ دوباره وارد شوید" }, { status: 401 });

  if (!rateLimit(`upload:${admin.id}`, 300, 10 * 60_000).ok) {
    return NextResponse.json({ ok: false, message: "تعداد آپلودها زیاد است؛ چند دقیقه بعد دوباره تلاش کنید" }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "فایل دریافت نشد" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, message: "فایلی انتخاب نشده است" }, { status: 400 });
  const rawFolder = String(form.get("folderId") ?? "");
  const folderId = /^\d{1,18}$/.test(rawFolder) ? Number(rawFolder) : null;

  try {
    const media = await uploadMedia({ file, folderId, adminId: admin.id });
    return NextResponse.json({ ok: true, media });
  } catch (error) {
    if (error instanceof UserError) return NextResponse.json({ ok: false, message: error.message }, { status: 422 });
    console.error("[media upload]", error);
    return NextResponse.json({ ok: false, message: "آپلود فایل با خطا مواجه شد" }, { status: 500 });
  }
}
