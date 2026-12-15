import type { Metadata } from "next";
import { ArrowUpLeft, Clock, Headset, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { ContactForm } from "@/components/contact/contact-form";
import { StoreMap } from "@/components/contact/store-map";
import { InstagramIcon } from "@/components/layout/logo";
import { mapLinksFor } from "@/lib/settings";
import { getSiteInfo } from "@/lib/server/settings";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteInfo();
  return {
    title: "تماس با ما",
    description: `راه‌های ارتباط با ${site.name}: تلفن، اینستاگرام، تلگرام، واتساپ و نشانی فروشگاه${site.address.city ? ` در ${site.address.city}` : ""} روی نقشه.`,
  };
}

export default async function ContactPage() {
  const site = await getSiteInfo();
  const mapLinks = mapLinksFor(site);
  const channels = [
    { icon: Phone, label: "تلفن فروشگاه", value: site.phone.display, href: site.phone.href, hint: "پاسخ‌گویی در ساعات کاری" },
    { icon: InstagramIcon, label: "اینستاگرام", value: site.instagram.handle, href: site.instagram.url, hint: "سریع‌ترین راه: دایرکت", external: true },
    { icon: Send, label: "تلگرام", value: site.telegram.handle, href: site.telegram.url, hint: "ثبت سفارش و پیگیری", external: true },
    { icon: MessageCircle, label: "واتساپ", value: site.whatsapp.display, href: site.whatsapp.url, hint: "ارسال عکس و مشاوره", external: true },
  ].filter((c) => c.value && c.href);

  return (
    <>
      {/* intro */}
      <section className="relative overflow-hidden">
        <span className="pointer-events-none absolute -end-24 -top-24 size-96 rounded-full bg-coral-soft blur-3xl" />
        <span className="pointer-events-none absolute -start-32 top-40 size-96 rounded-full bg-sand blur-3xl" />
        <div className="container-x relative pb-10 pt-10 md:pb-14 md:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral">
            <Headset className="size-3.5" /> تماس با ما
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,7.5vw,6rem)] leading-[1.15] text-ink">
            یک پیام تا <span className="text-coral">ویهان</span> فاصله دارید
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-8 text-muted-foreground md:text-lg md:leading-9">
            برای مشاوره‌ی خرید، پیگیری سفارش یا هر سؤال دیگری، از هر راهی که برایتان راحت‌تر است با ما در ارتباط باشید؛ هفت روز
            هفته پاسخ‌گو هستیم.
          </p>

          {/* channels */}
          <AnimatedContent distance={50} duration={0.8} stagger={0.08} threshold={0.05} className="mt-10 grid gap-3 sm:grid-cols-2 md:mt-14 md:gap-4 lg:grid-cols-4">
            {channels.map((c, i) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-[2rem] p-6 transition duration-500 hover:-translate-y-1.5",
                  i === 0
                    ? "bg-coral text-white shadow-xl shadow-coral/25"
                    : "border border-border bg-milk text-ink hover:border-ink hover:bg-ink hover:text-cream",
                )}
              >
                <span className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-13 place-items-center rounded-2xl transition-colors duration-500",
                      i === 0 ? "bg-white/20" : "bg-coral-soft text-coral group-hover:bg-coral group-hover:text-white",
                    )}
                  >
                    <c.icon className="size-6" />
                  </span>
                  <ArrowUpLeft className="size-5 opacity-40 transition duration-500 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                </span>
                <span className={cn("mt-8 text-xs font-bold", i === 0 ? "text-white/80" : "text-muted-foreground group-hover:text-cream/60")}>{c.label}</span>
                <span dir="ltr" className="mt-1 text-right text-xl font-black tracking-tight md:text-2xl">
                  {c.value}
                </span>
                <span className={cn("mt-3 text-xs", i === 0 ? "text-white/80" : "text-muted-foreground group-hover:text-cream/60")}>{c.hint}</span>
              </a>
            ))}
          </AnimatedContent>
        </div>
      </section>

      {/* map */}
      <section className="px-3 md:px-5" id="map">
        <AnimatedContent distance={60} duration={1} threshold={0.1}>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-sand md:rounded-[3.5rem]">
            <div className="h-[24rem] md:h-[40rem]">
              <StoreMap site={site} />
            </div>

            {/* soft edge so the map blends into the page */}
            <span className="pointer-events-none absolute inset-0 z-[500] rounded-[inherit] shadow-[inset_0_0_80px_30px_rgba(246,233,216,0.75)]" />

            <div className="pointer-events-none relative z-[600] p-3 md:absolute md:start-8 md:top-8 md:w-[24rem] md:p-0">
              <div className="pointer-events-auto relative overflow-hidden rounded-[2rem] bg-ink p-6 text-cream shadow-2xl shadow-ink/40 md:p-7">
                <span className="absolute -end-10 -top-12 size-36 rounded-full bg-coral/60 blur-3xl" />
                <p className="relative flex items-center gap-2 text-xs font-extrabold text-apricot">
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-coral opacity-70" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-coral" />
                  </span>
                  فروشگاه حضوری {site.name}
                </p>
                <h2 className="relative mt-3 font-display text-3xl leading-tight md:text-4xl">بیایید از نزدیک ببینید</h2>
                <p className="relative mt-3 flex gap-2.5 text-sm leading-7 text-cream/80">
                  <MapPin className="mt-1 size-4.5 shrink-0 text-coral" />
                  {site.address.line}
                </p>
                <ul className="relative mt-3 space-y-1.5 border-t border-white/10 pt-3 text-sm">
                  {site.hours.map((h) => (
                    <li key={h.days} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-cream/70">
                        <Clock className="size-4 text-coral" /> {h.days}
                      </span>
                      <span className="font-bold">{h.time}</span>
                    </li>
                  ))}
                </ul>
                <div className="relative mt-5 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-cream/60">
                    <Navigation className="size-3.5" /> مسیریابی با
                  </span>
                  {mapLinks.map((m, i) => (
                    <a
                      key={m.label}
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "flex h-10 items-center rounded-full px-4 text-xs font-extrabold transition",
                        i === 0 ? "bg-coral text-white hover:bg-milk hover:text-ink" : "bg-white/10 text-cream hover:bg-milk hover:text-ink",
                      )}
                    >
                      {m.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </AnimatedContent>
      </section>

      {/* form */}
      <section className="container-x py-20 md:py-28">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          <AnimatedContent distance={50} duration={0.9} threshold={0.15}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral">
              <Mail className="size-3.5" /> فرم تماس
            </span>
            <h2 className="mt-4 text-[clamp(1.75rem,4.6vw,3.25rem)] font-black leading-[1.35] tracking-tight text-ink">
              حرفی، سؤالی، پیشنهادی دارید؟
            </h2>
            <p className="mt-3 max-w-md text-sm leading-8 text-muted-foreground md:text-base">
              فرم را پر کنید؛ همکاران ما در کوتاه‌ترین زمان با شما تماس می‌گیرند. برای پاسخ سریع‌تر، دایرکت اینستاگرام را
              پیشنهاد می‌کنیم.
            </p>

            <ul className="mt-8 space-y-3">
              <li className="flex items-center gap-4 rounded-[1.5rem] bg-sand/70 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-cream">
                  <Headset className="size-5.5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-ink">پشتیبانی آنلاین ۲۴ ساعته</span>
                  <span className="text-xs text-muted-foreground">هفت روز هفته، قبل و بعد از خرید</span>
                </span>
              </li>
              {site.email && (
              <li className="flex items-center gap-4 rounded-[1.5rem] bg-sand/70 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-cream">
                  <Mail className="size-5.5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-ink">ایمیل</span>
                  <a href={`mailto:${site.email}`} dir="ltr" className="text-xs text-muted-foreground hover:text-coral">
                    {site.email}
                  </a>
                </span>
              </li>
              )}
              {site.mobile.display && (
              <li className="flex items-center gap-4 rounded-[1.5rem] bg-sand/70 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-cream">
                  <Phone className="size-5.5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-ink">موبایل</span>
                  <a href={site.mobile.href} dir="ltr" className="text-xs text-muted-foreground hover:text-coral">
                    {site.mobile.display}
                  </a>
                </span>
              </li>
              )}
            </ul>
          </AnimatedContent>

          <AnimatedContent distance={50} duration={0.9} delay={0.1} threshold={0.1}>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-milk p-6 shadow-[0_30px_90px_-55px_rgba(31,25,21,0.55)] md:p-10">
              <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-apricot via-coral to-ink" />
              <ContactForm />
            </div>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
}
