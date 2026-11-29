export type CategorySlug =
  | "mugs"
  | "travel"
  | "teapots"
  | "ceramics"
  | "wooden"
  | "cookware"
  | "decor"
  | "candles";

export type Category = {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: string;
  /** tailwind background class used behind tiles */
  tone: string;
};

export const categories: Category[] = [
  {
    slug: "mugs",
    name: "ماگ و فنجان",
    tagline: "برای قهوه‌های صبح و چای‌های عصر",
    image: "/images/products/mug-03.webp",
    tone: "bg-coral-soft",
  },
  {
    slug: "decor",
    name: "گلدان و دکوری",
    tagline: "گوشه‌های خانه را زنده کنید",
    image: "/images/products/decor-01.webp",
    tone: "bg-sand",
  },
  {
    slug: "ceramics",
    name: "ظروف سرامیکی",
    tagline: "میز غذایی که به چشم می‌آید",
    image: "/images/products/ceramic-01.webp",
    tone: "bg-sand",
  },
  {
    slug: "teapots",
    name: "قوری و چای‌خوری",
    tagline: "دورهمی‌های گرم و خوش‌عطر",
    image: "/images/products/tea-02.webp",
    tone: "bg-coral-soft",
  },
  {
    slug: "cookware",
    name: "قابلمه و پخت‌وپز",
    tagline: "آشپزی با ابزار درست و زیبا",
    image: "/images/products/cook-01.webp",
    tone: "bg-sand",
  },
  {
    slug: "travel",
    name: "تراول ماگ و فلاسک",
    tagline: "نوشیدنی گرم، همه‌جا همراه شما",
    image: "/images/products/travel-02.webp",
    tone: "bg-sand",
  },
  {
    slug: "wooden",
    name: "ظروف چوبی",
    tagline: "گرمای طبیعت روی میز شما",
    image: "/images/products/wood-01.webp",
    tone: "bg-sand",
  },
  {
    slug: "candles",
    name: "شمع و جاشمعی",
    tagline: "نور ملایم، حال خوب",
    image: "/images/products/candle-01.webp",
    tone: "bg-coral-soft",
  },
];

export const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c])) as Record<
  CategorySlug,
  Category
>;
