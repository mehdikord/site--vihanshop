import Image from "next/image";

export function LoginVisual() {
  return (
    <div className="relative hidden overflow-hidden bg-coral-soft lg:block">
      <Image src="/categories/images/serving-ware.webp" alt="" fill sizes="50vw" className="object-cover" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent px-12 pt-40 pb-14 text-white">
        <p className="font-display text-5xl leading-tight">خانه‌ای زیباتر،<br />با انتخاب‌های دوست‌داشتنی‌تر</p>
      </div>
    </div>
  );
}
