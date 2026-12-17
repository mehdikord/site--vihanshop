import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Gem, HeartHandshake, MapPin, PackageCheck, Quote } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import CountUp from "@/components/reactbits/CountUp";
import { AboutHero } from "@/components/about/about-hero";
import { ScrollHighlight } from "@/components/about/scroll-highlight";
import { InstagramIcon } from "@/components/layout/logo";
import { getSiteInfo } from "@/lib/server/settings";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "داستان ویهان شاپ؛ فروشگاه اکسسوری و لوازم دکوراتیو خانه در گرگان با ارسال به سراسر ایران.",
};

const values = [
  { icon: Gem, title: "انتخاب با وسواس", text: "هر محصول پیش از آمدن به قفسه، از نظر کیفیت ساخت، لعاب و کاربرد بررسی می‌شود." },
  { icon: BadgeCheck, title: "اصل و سالم", text: "ضمانت اصالت و سلامت فیزیکی کالا، روی تک‌تک سفارش‌ها." },
  { icon: PackageCheck, title: "بسته‌بندی ایمن", text: "کالاهای شکستنی چندلایه بسته‌بندی می‌شوند تا سالم به دست شما برسند." },
  { icon: HeartHandshake, title: "همراهی واقعی", text: "قبل و بعد از خرید، هر روز هفته کنار شما هستیم و پاسخ می‌دهیم." },
];

const stats = [
  { to: 32, suffix: " هزار+", label: "همراه در اینستاگرام" },
  { to: 7, suffix: "", label: "دسته‌بندی محصول" },
  { to: 31, suffix: "", label: "استان تحت پوشش ارسال" },
  { to: 7, suffix: " روز", label: "پشتیبانی در هفته" },
];

const journey = [
  { title: "انتخاب شما", text: "از میان محصولات دست‌چین‌شده، آنچه به خانه‌تان می‌آید را انتخاب می‌کنید." },
  { title: "بررسی و بسته‌بندی", text: "سلامت کالا کنترل و سفارش با دقت و چندلایه بسته‌بندی می‌شود." },
  { title: "ارسال به سراسر ایران", text: "بسته با پست، تیپاکس یا پیک (در گرگان) راهی نشانی شما می‌شود." },
  { title: "کنار شما می‌مانیم", text: "اگر سؤالی بود یا مشکلی پیش آمد، پشتیبانی ویهان پاسخ‌گوست." },
];

const eyebrow = "inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral";
const h2 = "mt-3 text-[clamp(1.35rem,2.6vw,2rem)] font-black leading-[1.55] tracking-tight";

export default async function AboutPage() {
  const site = await getSiteInfo();
  return (
    <>
      <AboutHero />

      {/* manifesto */}
      <section className="container-x py-16 md:py-24">
        <Quote className="size-8 -scale-x-100 fill-coral text-coral md:size-10" />
        <ScrollHighlight
          className="mt-5 max-w-4xl text-[clamp(1.1rem,2vw,1.6rem)] font-extrabold leading-[2] text-ink"
          text="ویهان شاپ از یک باور ساده شروع شد: هر خانه‌ای، با هر متراژ و هر بودجه‌ای، لایق گوشه‌هایی است که *حال *آدم *را *خوب *کند. برای همین ظرف‌ها، ماگ‌ها و قطعات دکوراتیو را یکی‌یکی و با حوصله انتخاب می‌کنیم؛ تا آنچه به دست شما می‌رسد هم *زیبا باشد، هم *باکیفیت و هم *ماندگار."
        />
      </section>

      {/* story 1 */}
      <section className="container-x pb-16 md:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <AnimatedContent distance={60} duration={1} threshold={0.15}>
            <div className="relative">
              <div className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] bg-sand md:rounded-[2.75rem]">
                <Image src="/categories/images/serving-ware.webp" alt="قفسه ظروف پذیرایی فروشگاه" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-6 -start-3 w-40 rotate-6 overflow-hidden rounded-[1.75rem] border-[6px] border-cream shadow-2xl shadow-ink/25 md:w-56 lg:-start-10">
                <div className="relative aspect-square">
                  <Image src="/categories/images/drinkware.webp" alt="ملزومات نوشیدنی" fill sizes="224px" className="object-cover" />
                </div>
              </div>
              <span className="absolute -end-3 top-8 grid size-24 -rotate-12 place-items-center rounded-full bg-coral text-center text-xs font-black leading-5 text-white shadow-xl shadow-coral/30 md:size-32 lg:-end-8 md:text-sm md:leading-6">
                از گرگان
                <br />
                با عشق
              </span>
            </div>
          </AnimatedContent>

          <AnimatedContent distance={60} duration={1} delay={0.1} threshold={0.15}>
            <span className={eyebrow}>
              <MapPin className="size-3.5" /> فروشگاه ما
            </span>
            <h2 className={`${h2} text-ink`}>
              از گرگان، برای خانه‌های <span className="text-coral">سراسر ایران</span>
            </h2>
            <p className="mt-4 text-sm leading-8 text-ink/75 md:text-[0.95rem]">
              فروشگاه حضوری ویهان در مجتمع هیرکان، خیابان ۵ آذر گرگان است؛ جایی که می‌توانید محصولات را از نزدیک ببینید، لمس
              کنید و با خیال راحت انتخاب کنید.
            </p>
            <p className="mt-3 text-sm leading-8 text-ink/75 md:text-[0.95rem]">
              اما مرز ویهان به گرگان ختم نمی‌شود. سفارش‌های آنلاین با همان دقت خرید حضوری آماده می‌شوند و با بسته‌بندی ایمن و
              ضمانت سلامت کالا، به شهرهای مختلف ایران می‌رسند.
            </p>
            <Link
              href="/contact#map"
              className="group mt-6 inline-flex h-12 items-center gap-2.5 rounded-full border-2 border-ink px-6 text-sm font-extrabold text-ink transition hover:bg-ink hover:text-cream"
            >
              نشانی فروشگاه روی نقشه
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </AnimatedContent>
        </div>
      </section>

      {/* stats band */}
      <section className="px-3 md:px-5">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-cream md:rounded-[2.75rem] md:py-20">
          <span className="pointer-events-none absolute -start-32 -top-32 -z-10 size-[28rem] rounded-full bg-coral/45 blur-[110px]" />
          <span className="pointer-events-none absolute -bottom-40 end-0 -z-10 size-[30rem] rounded-full bg-apricot/25 blur-[120px]" />
          <span className="bg-dots pointer-events-none absolute inset-0 -z-10 opacity-40 invert" />

          <div className="container-x">
            <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-apricot">
                  <InstagramIcon className="size-3.5" /> خانواده‌ی ویهان
                </span>
                <h2 className={`${h2} text-cream`}>
                  جمعی به بزرگیِ بیش از <span className="text-coral">۳۲ هزار</span> خانه
                </h2>
              </div>
              <p className="text-sm leading-8 text-cream/70">
                بخش بزرگی از ویهان در اینستاگرام شکل گرفته است؛ جایی که هر روز محصولات تازه، ایده‌های چیدمان و تجربه‌ی واقعی
                خریداران را به اشتراک می‌گذاریم. اعتماد همین همراهان، بزرگ‌ترین سرمایه‌ی ماست.
              </p>
            </div>

            <AnimatedContent distance={50} duration={0.9} stagger={0.08} threshold={0.15} className="mt-10 grid grid-cols-2 gap-3 md:mt-12 md:gap-4 lg:grid-cols-4">
              {stats.map((s, i) => (
                <div key={s.label} className={`rounded-[1.5rem] p-5 md:p-6 ${i === 0 ? "bg-coral text-white" : "bg-white/[0.06]"}`}>
                  <p className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] leading-none">
                    <CountUp to={s.to} duration={1.6} suffix={s.suffix} />
                  </p>
                  <p className={`mt-2 text-xs font-semibold ${i === 0 ? "text-white/85" : "text-cream/60"}`}>{s.label}</p>
                </div>
              ))}
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* values */}
      <section className="container-x py-16 md:py-24">
        <div className="flex flex-col items-center text-center">
          <span className={eyebrow}>
            <Gem className="size-3.5" /> آنچه به آن پایبندیم
          </span>
          <h2 className={`${h2} text-ink`}>چهار قولی که به شما می‌دهیم</h2>
        </div>

        <AnimatedContent distance={60} duration={0.9} stagger={0.08} threshold={0.1} className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-10 lg:grid-cols-4">
          {values.map((v, i) => (
            <div
              key={v.title}
              className="group relative overflow-hidden rounded-[1.5rem] border border-border bg-milk p-6 transition duration-500 hover:-translate-y-1.5 hover:border-ink hover:bg-ink hover:text-cream"
            >
              <span className="absolute -end-3 -top-6 font-display text-[4.5rem] leading-none text-ink/[0.05] transition-colors duration-500 group-hover:text-white/[0.07]">
                {["۱", "۲", "۳", "۴"][i]}
              </span>
              <span className="relative grid size-11 place-items-center rounded-xl bg-coral-soft text-coral transition-colors duration-500 group-hover:bg-coral group-hover:text-white">
                <v.icon className="size-5" strokeWidth={1.8} />
              </span>
              <h3 className="relative mt-5 text-base font-extrabold">{v.title}</h3>
              <p className="relative mt-1.5 text-[0.8rem] leading-6 text-muted-foreground transition-colors duration-500 group-hover:text-cream/70">{v.text}</p>
            </div>
          ))}
        </AnimatedContent>
      </section>

      {/* journey */}
      <section className="bg-sand/60 py-16 md:py-24">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className={eyebrow}>
              <PackageCheck className="size-3.5" /> از قفسه‌ی ما تا خانه‌ی شما
            </span>
            <h2 className={`${h2} text-ink`}>هر سفارش، چهار قدم با دقت</h2>
          </div>

          <AnimatedContent distance={50} duration={0.9} stagger={0.1} threshold={0.12} className="relative mt-10 grid gap-7 md:mt-12 md:grid-cols-4 md:gap-6">
            {journey.map((j, i) => (
              <div key={j.title} className="relative">
                {/* connector */}
                {i < journey.length - 1 && (
                  <span className="absolute start-14 top-5 hidden h-0.5 w-[calc(100%-2.5rem)] bg-[repeating-linear-gradient(to_left,var(--color-coral)_0_8px,transparent_8px_16px)] opacity-50 md:block" />
                )}
                <span className="relative grid size-10 place-items-center rounded-full bg-ink font-display text-lg text-cream">
                  {["۱", "۲", "۳", "۴"][i]}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-ink">{j.title}</h3>
                <p className="mt-1.5 max-w-xs text-[0.8rem] leading-6 text-ink/70">{j.text}</p>
              </div>
            ))}
          </AnimatedContent>
        </div>
      </section>

      {/* cta */}
      <section className="container-x py-16 md:py-24">
        <AnimatedContent distance={60} duration={1} scale={0.97} threshold={0.2}>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-coral px-6 py-12 text-center text-white md:rounded-[2.75rem] md:py-16">
            <span className="pointer-events-none absolute -start-20 -top-24 -z-10 size-80 rounded-full bg-apricot/70 blur-3xl" />
            <span className="pointer-events-none absolute -bottom-28 -end-16 -z-10 size-96 rounded-full bg-coral-dark/70 blur-3xl" />
            <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.35]">خانه‌تان منتظر یک قطعه‌ی تازه است</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-white/85">
              محصولات ویهان را ببینید، یا اگر گرگان هستید سری به فروشگاه بزنید؛ خوشحال می‌شویم میزبانتان باشیم.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/products"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-sm font-extrabold text-cream transition hover:bg-milk hover:text-ink"
              >
                مشاهده محصولات
                <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
              </Link>
              {site.instagram.url && (
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2.5 rounded-full border-2 border-white/70 px-6 text-sm font-extrabold transition hover:bg-milk hover:text-ink"
              >
                <InstagramIcon /> <span dir="ltr">{site.instagram.handle}</span>
              </a>
              )}
            </div>
          </div>
        </AnimatedContent>
      </section>
    </>
  );
}
