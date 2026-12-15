import Image from "next/image";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { InstagramIcon } from "@/components/layout/logo";
import { getSiteInfo } from "@/lib/server/settings";

const shots = [
  "/images/products/mug-02.webp",
  "/images/products/decor-06.webp",
  "/images/products/tea-05.webp",
  "/images/products/ceramic-05.webp",
  "/images/products/candle-04.webp",
  "/images/products/wood-02.webp",
];

export async function InstagramCta() {
  const site = await getSiteInfo();
  return (
    <section className="container-x py-20 md:py-28">
      <AnimatedContent distance={60} duration={1} threshold={0.15}>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col items-start">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral">
              <InstagramIcon className="size-3.5" /> ویهان در اینستاگرام
            </span>
            <h2 className="mt-4 text-[clamp(1.75rem,4.6vw,3.25rem)] font-black leading-[1.35] tracking-tight text-ink">
              هر روز ایده‌ی تازه برای <span className="text-coral">خانه‌ی شما</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-8 text-muted-foreground md:text-base">
              به جمع بیش از ۳۲ هزار همراه ویهان شاپ بپیوندید؛ محصولات جدید، ایده‌های چیدمان و تخفیف‌های ویژه را اول از همه
              در پیج ما ببینید.
            </p>
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-7 inline-flex h-14 items-center gap-3 rounded-full bg-gradient-to-l from-apricot to-coral pe-7 ps-2 text-sm font-extrabold text-white shadow-xl shadow-coral/30 transition-transform hover:scale-[1.03] md:text-base"
            >
              <span className="grid size-10 place-items-center rounded-full bg-milk/20">
                <InstagramIcon />
              </span>
              <span dir="ltr">{site.instagram.handle}</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {shots.map((src, i) => (
              <a
                key={src}
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="مشاهده پیج اینستاگرام ویهان شاپ"
                className={`group relative aspect-square overflow-hidden rounded-[1.6rem] bg-muted md:rounded-[2rem] ${i % 3 === 1 ? "md:translate-y-6" : ""}`}
              >
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 220px, 33vw" className="object-cover transition duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-coral/70 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <InstagramIcon className="size-8" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}
