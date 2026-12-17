import { InstagramIcon } from "@/components/layout/logo";
import { getSiteInfo } from "@/lib/server/settings";

export async function InstagramCta() {
  const { instagram } = await getSiteInfo();
  if (!instagram.url) return null;
  return (
    <section className="container-x mb-10 flex flex-wrap items-center justify-center gap-4 border-t border-border pt-8 text-sm">
      <h2 className="font-bold">تازه‌های ویهان شاپ در اینستاگرام</h2>
      <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-coral-soft px-5 font-bold text-coral-dark hover:underline">
        <InstagramIcon /> <span dir="ltr">{instagram.handle}</span>
      </a>
    </section>
  );
}
