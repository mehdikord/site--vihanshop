export type Review = {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
  createdAt: string;
};

export type Testimonial = {
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
  tone: string;
};

/** Homepage testimonials (sample content) */
export const testimonials: Testimonial[] = [
  { name: "سارا محمدی", city: "تهران", rating: 5, product: "ست قوری سفالی عسل", tone: "bg-coral-soft", text: "بسته‌بندی آن‌قدر محکم و باسلیقه بود که دلم نمی‌آمد بازش کنم! قوری دقیقاً همان چیزی بود که در عکس‌ها دیده بودم." },
  { name: "نگار رضایی", city: "گرگان", rating: 5, product: "گلدان سفالی کویر", tone: "bg-sand", text: "حضوری هم از فروشگاه خرید کرده‌ام؛ کیفیت و برخوردشان عالی است. گلدان کویر حال‌وهوای پذیرایی‌مان را عوض کرد." },
  { name: "مریم احمدی", city: "اصفهان", rating: 5, product: "سرویس ۲۴ پارچه رنگین‌کمان", tone: "bg-sand", text: "سه‌روزه به دستم رسید و حتی یک تکه هم لب‌پر نشده بود. رنگ‌ها از عکس هم قشنگ‌ترند." },
  { name: "علی کریمی", city: "شیراز", rating: 4, product: "تراول ماگ زرین", tone: "bg-sand", text: "قهوه‌ام تا ظهر داغ می‌ماند. پشتیبانی هم نیمه‌شب جواب سؤالم را داد که واقعاً انتظارش را نداشتم." },
  { name: "الهام نوری", city: "مشهد", rating: 5, product: "قابلمه چدنی لعابی نیلی", tone: "bg-sand", text: "قابلمه‌ی نیلی هم سنگین و باکیفیت است هم آن‌قدر زیباست که مستقیم سر سفره می‌آورمش." },
  { name: "زهرا حسینی", city: "تبریز", rating: 5, product: "شمع معطر بهار", tone: "bg-coral-soft", text: "برای هدیه سفارش دادم؛ جعبه‌اش فوق‌العاده بود و بوی شمع کل خانه را برداشت. حتماً دوباره خرید می‌کنم." },
  { name: "رضا مرادی", city: "رشت", rating: 5, product: "ست کاسه و بشقاب چوبی بلوط", tone: "bg-sand", text: "کار چوبش تمیز و بی‌نقص است. با اسنپ‌پی قسطی خریدم و خیلی راحت بود." },
  { name: "فاطمه جعفری", city: "ساری", rating: 5, product: "ماگ سرامیکی رُز", tone: "bg-coral-soft", text: "ماگ رُز عشق اول صبح‌های من شده! اصل بودن کالا و ضمانت سلامتش باعث شد با خیال راحت سفارش بدهم." },
];

const authors = [
  ["سارا م.", "تهران"],
  ["نگار ر.", "گرگان"],
  ["علی ک.", "شیراز"],
  ["مریم الف.", "اصفهان"],
  ["حسین ب.", "کرج"],
  ["الهام ن.", "مشهد"],
  ["پریسا ش.", "رشت"],
  ["محمد ت.", "تبریز"],
  ["زهرا ح.", "ساری"],
  ["کیان د.", "یزد"],
  ["مهسا ق.", "اهواز"],
  ["امیر ف.", "قم"],
];

const bodies: [title: string, body: string, rating: number][] = [
  ["عالی و باکیفیت", "دقیقاً مطابق عکس‌ها بود و کیفیت ساختش از انتظارم بهتر بود. بسته‌بندی هم کاملاً ایمن بود.", 5],
  ["ارزش خرید دارد", "نسبت به قیمتش واقعاً می‌ارزد. چند هفته است استفاده می‌کنم و کاملاً راضی‌ام.", 5],
  ["ارسال سریع", "دو روزه به دستم رسید. رنگش در واقعیت حتی از عکس هم قشنگ‌تر است.", 5],
  ["خیلی شیک", "برای هدیه خریدم و طرف مقابل عاشقش شد. ظرافت کار خیلی بالاست.", 5],
  ["خوب بود", "در کل راضی‌ام؛ فقط کاش رنگ‌بندی بیشتری داشت. کیفیت خود محصول خوب است.", 4],
  ["بسته‌بندی عالی", "با اینکه شکستنی بود کاملاً سالم رسید. از دقت فروشگاه در بسته‌بندی ممنونم.", 5],
  ["پیشنهاد می‌کنم", "دومین خریدم از ویهان شاپ است و باز هم راضی بودم. پشتیبانی هم خیلی خوش‌برخورد بود.", 5],
  ["مناسب و کاربردی", "اندازه‌اش کمی کوچک‌تر از تصورم بود ولی کیفیت و ظاهرش خیلی خوب است.", 4],
  ["اصل و باکیفیت", "کالا کاملاً اصل بود و با ضمانت سلامت رسید. خیالم از خرید اینترنتی راحت شد.", 5],
  ["زیباتر از عکس", "هر کس خانه‌مان می‌آید می‌پرسد از کجا خریدی! واقعاً به دکور خانه جان داد.", 5],
];

function seeded(id: number, salt: number): number {
  const x = Math.sin(id * 91.17 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

const BASE = Date.UTC(2026, 10, 26);

/** Deterministic sample reviews for a product */
export function getReviews(productId: number): Review[] {
  const count = 4 + Math.round(seeded(productId, 1) * 2);
  return Array.from({ length: count }, (_, i) => {
    const a = authors[Math.floor(seeded(productId, i * 3 + 2) * authors.length)];
    const b = bodies[(productId * 3 + i * 7) % bodies.length];
    const daysAgo = 2 + Math.round(seeded(productId, i * 5 + 4) * 120);
    return {
      id: `${productId}-${i}`,
      author: a[0],
      city: a[1],
      rating: b[2],
      title: b[0],
      body: b[1],
      date: new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" }).format(
        new Date(BASE - daysAgo * 86400000),
      ),
      verified: seeded(productId, i + 9) > 0.25,
      createdAt: new Date(BASE - daysAgo * 86400000).toISOString(),
    };
  });
}
