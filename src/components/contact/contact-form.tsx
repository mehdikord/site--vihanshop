"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { sendContactMessageAction } from "@/app/(shop)/_actions/contact";
import { CONTACT_TOPICS } from "@/lib/contact";
import { toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const topics = CONTACT_TOPICS;

const field =
  "w-full rounded-2xl border-2 border-transparent bg-cream px-4 text-sm font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-muted-foreground/70 focus:border-coral focus:bg-milk focus:ring-4 focus:ring-coral/15";

export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<(typeof topics)[number]>(topics[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [sending, startSending] = useTransition();
  const [sent, setSent] = useState(false);
  const state = sending ? "sending" : sent ? "sent" : "idle";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = "نام خود را وارد کنید";
    if (!/^09d{9}$/.test(phone)) found.phone = "شماره موبایل معتبر نیست";
    if (message.trim().length < 10) found.message = "پیام خود را کمی کامل‌تر بنویسید";
    setErrors(found);
    if (Object.keys(found).length) return;

    startSending(async () => {
      const res = await sendContactMessageAction({ name, phone, topic, message, website });
      if (!res.ok) {
        setErrors(res.errors ?? {});
        toast.error(res.message);
        return;
      }
      setSent(true);
      setName("");
      setPhone("");
      setMessage("");
      toast.success(res.message ?? "پیام شما دریافت شد");
      window.setTimeout(() => setSent(false), 3500);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="relative flex flex-col gap-5">
      {/* honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -start-[9999px] size-px opacity-0"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-bold text-ink">نام و نام خانوادگی</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            aria-invalid={!!errors.name}
            autoComplete="name"
            placeholder="مثلاً سارا محمدی"
            className={cn(field, "h-13", errors.name && "border-destructive/60")}
          />
          {errors.name && <span className="text-xs font-semibold text-destructive">{errors.name}</span>}
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-bold text-ink">شماره موبایل</span>
          <input
            dir="ltr"
            inputMode="numeric"
            maxLength={11}
            value={toFa(phone)}
            onChange={(e) => setPhone(toEn(e.target.value).replace(/\D/g, "").slice(0, 11))}
            aria-invalid={!!errors.phone}
            autoComplete="tel"
            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
            className={cn(field, "h-13 text-start tracking-widest", errors.phone && "border-destructive/60")}
          />
          {errors.phone && <span className="text-xs font-semibold text-destructive">{errors.phone}</span>}
        </label>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">موضوع پیام</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={topic === t}
              onClick={() => setTopic(t)}
              className={cn(
                "h-10 rounded-full border-2 px-4 text-xs font-bold transition sm:text-sm",
                topic === t ? "border-ink bg-ink text-cream" : "border-ink/10 text-ink hover:border-ink",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-bold text-ink">پیام شما</span>
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={3000}
          aria-invalid={!!errors.message}
          placeholder="هر سؤال یا درخواستی دارید اینجا بنویسید…"
          className={cn(field, "resize-none py-3.5 leading-7", errors.message && "border-destructive/60")}
        />
        {errors.message && <span className="text-xs font-semibold text-destructive">{errors.message}</span>}
      </label>

      <button
        type="submit"
        disabled={state !== "idle"}
        className={cn(
          "group flex h-14 items-center justify-center gap-2.5 rounded-full text-base font-extrabold text-white shadow-xl transition",
          state === "sent" ? "bg-ink shadow-ink/20" : "bg-coral shadow-coral/30 hover:bg-ink",
        )}
      >
        {state === "sending" && <Loader2 className="size-5 animate-spin" />}
        {state === "sent" && <Check className="size-5" strokeWidth={3} />}
        {state === "idle" && <Send className="size-5 -scale-x-100 transition-transform group-hover:-translate-x-1 group-hover:-translate-y-0.5" />}
        {state === "sending" ? "در حال ارسال…" : state === "sent" ? "پیام شما دریافت شد" : "ارسال پیام"}
      </button>
    </form>
  );
}
