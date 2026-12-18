import type { TourStep } from "../engine";

export const outro: TourStep = {
  target: "tour-button",
  title: "مرور دوبارهٔ راهنما",
  body: "هر وقت خواستید به این توضیحات برگردید، از همین دکمهٔ <b>مشاهده راهنما</b> استفاده کنید. برای بستن راهنما <b>پایان راهنما</b> یا <kbd>Esc</kbd> را بزنید.",
  align: "end",
};

export const pagination: TourStep = {
  target: "pagination",
  title: "مرور نتیجه‌ها",
  body: "بازهٔ فعلی و تعداد کل نتیجه‌ها را اینجا می‌بینید. اگر بیش از یک صفحه باشد، با شماره‌ها یا پیکان‌ها جابه‌جا شوید؛ فیلترهای فعلی حفظ می‌شوند.",
};

export function modalFooter(reveal: string, action = "ذخیره"): TourStep {
  return {
    target: "modal-footer", reveal, side: "top", align: "end",
    title: "ثبت یا انصراف",
    body: `پس از بررسی فیلدها، <b>${action}</b> را برای ثبت بزنید. با <b>انصراف</b> اطلاعات این فرم کنار گذاشته می‌شود.<p class="tour-note">راهنما در مرحلهٔ بعد پنجره را بدون ثبت می‌بندد.</p>`,
  };
}

export function seoSteps(reveal?: string): TourStep[] {
  return [
    { target: "seo", reveal, title: "پیش‌نمایش سئو", body: reveal === "new-category"
      ? "این پیش‌نمایش برای بازبینی عنوان و توضیح دسته است. اطلاعات سئو ذخیره می‌شود، اما در نسخهٔ فعلی عنوان و توضیح صفحهٔ فهرست محصولات ثابت است."
      : "در <b>تنظیمات سئو</b> پیش‌نمایش نشانی و متن را ببینید. این نمونه، نمایش دقیق نتیجه در موتور جست‌وجو را تضمین نمی‌کند." },
    { target: "seo-title", reveal, title: "عنوان سئو", body: "برای معرفی صفحه در نتایج جست‌وجو عنوانی روشن و متمایز بنویسید. <b>۶۰ نویسه</b> طول پیشنهادی است، نه حد مجاز ورود متن." },
    { target: "seo-description", reveal, title: "توضیحات سئو", body: "خلاصه‌ای از محتوای صفحه بنویسید که به انتخاب خواننده کمک کند. به‌جای تکرار عنوان، در حدود <b>۱۶۰ نویسه</b> نکتهٔ اصلی را توضیح دهید." },
  ];
}
