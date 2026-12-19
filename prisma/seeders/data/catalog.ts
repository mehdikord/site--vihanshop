/**
 * Real Vihan Shop catalog, provided by the shop owner (Telegram chat, 30 Nov 2026).
 *
 * - The category tree is the owner's own list (message of 30.11.2026 12:20), the
 *   additions for the drinkware group (12:22 / 12:39), and the dedicated
 *   «ماگ، تراول ماگ و قمقمه» group requested on 19 Dec 2026.
 * - Images already live in the ArvanCloud bucket under the paths below; the seeder only
 *   registers them in the media library, so it does not need the original photos.
 *   Category tiles are crops of the shop's own shelf photos.
 * - Products: the chat contained only three single-product photos and no prices, so they are
 *   created as drafts with price 0 — the owner completes price, stock and details in the panel.
 */

export type MediaSpec = {
  /** storage key + public url path */
  path: string;
  size: number;
  width: number;
  height: number;
  alt: string;
};

export type SubCategorySpec = { name: string; slug: string };

export type CategorySpec = {
  name: string;
  slug: string;
  tagline: string;
  tone: string;
  image: MediaSpec;
  children: SubCategorySpec[];
};

const img = (path: string, size: number, width: number, height: number, alt: string): MediaSpec => ({ path, size, width, height, alt });

export const catalogCategories: CategorySpec[] = [
  {
    name: "ظروف پذیرایی",
    slug: "serving-ware",
    tagline: "ظروف پذیرایی چوبی و سرامیکی، اردوخوری، دیس و سینی و ظروف سرو",
    tone: "bg-sand",
    image: img("categories/images/serving-ware.webp", 46368, 800, 800, "ظروف پذیرایی چوبی در ویهان شاپ"),
    children: [
      { name: "ظروف پذیرایی چوبی", slug: "wooden-serving-ware" },
      { name: "ظروف پذیرایی سرامیکی", slug: "ceramic-serving-ware" },
      { name: "اردوخوری و ظروف مزه", slug: "appetizer-dishes" },
      { name: "دیس و سینی", slug: "platters-and-trays" },
      { name: "ظروف سرو", slug: "serving-dishes" },
    ],
  },
  {
    name: "ظروف غذاخوری",
    slug: "dinnerware",
    tagline: "سرویس غذاخوری، بشقاب، کاسه و پیاله، ظروف چندخانه و قاشق و چنگال",
    tone: "bg-coral-soft",
    image: img("categories/images/dinnerware.webp", 59046, 800, 800, "ظروف غذاخوری سرامیکی در ویهان شاپ"),
    children: [
      { name: "سرویس غذاخوری", slug: "dinner-sets" },
      { name: "بشقاب", slug: "plates" },
      { name: "کاسه و پیاله", slug: "bowls" },
      { name: "ظروف غذاخوری سرامیکی", slug: "ceramic-dinnerware" },
      { name: "ظروف چندخانه", slug: "divided-dishes" },
      { name: "قاشق و چنگال غذاخوری", slug: "cutlery" },
      { name: "چاقو و چنگال میوه‌خوری", slug: "fruit-knives-and-forks" },
    ],
  },
  {
    name: "ماگ، تراول ماگ و قمقمه",
    slug: "mugs-travel-mugs-water-flasks",
    tagline: "ماگ، تراول ماگ و قمقمه برای خانه، محل کار و همراه داشتن نوشیدنی",
    tone: "bg-sand",
    image: img("categories/images/drinkware.webp", 55716, 800, 800, "ماگ، تراول ماگ و قمقمه در ویهان شاپ"),
    children: [
      { name: "ماگ", slug: "mugs" },
      { name: "تراول ماگ", slug: "travel-mugs" },
      { name: "قمقمه", slug: "water-flasks" },
    ],
  },
  {
    name: "ملزومات نوشیدنی",
    slug: "drinkware",
    tagline: "لیوان، بطری آب و فلاسک، قوری و کتری، فرنچ پرس و پارچ",
    tone: "bg-sand",
    image: img("categories/images/drinkware.webp", 55716, 800, 800, "ملزومات نوشیدنی در ویهان شاپ"),
    children: [
      { name: "لیوان", slug: "glasses" },
      { name: "لیوان دمنوش", slug: "tea-infuser-glasses" },
      { name: "لیوان اسموتی", slug: "smoothie-cups" },
      { name: "بطری آب", slug: "water-bottles" },
      { name: "فلاسک", slug: "thermos-flasks" },
      { name: "قوری و کتری", slug: "teapots-and-kettles" },
      { name: "دمنوش‌ساز", slug: "tea-makers" },
      { name: "فرنچ پرس", slug: "french-press" },
      { name: "وارمر", slug: "warmers" },
      { name: "پارچ", slug: "pitchers" },
      { name: "نی و نی‌شور", slug: "straws-and-cleaners" },
    ],
  },
  {
    name: "ابزار آشپزی و پخت‌وپز",
    slug: "cookware-and-tools",
    tagline: "قابلمه پیرکس، شیرجوش، ابزار سیلیکونی، کفگیر و ملاقه و ابزار آشپزخانه",
    tone: "bg-coral-soft",
    image: img("categories/images/cookware-tools.webp", 103814, 800, 800, "ابزار آشپزخانه در ویهان شاپ"),
    children: [
      { name: "قابلمه پیرکس", slug: "pyrex-pots" },
      { name: "شیرجوش", slug: "milk-pans" },
      { name: "ابزار سیلیکونی", slug: "silicone-tools" },
      { name: "ابزار آشپزخانه", slug: "kitchen-tools" },
      { name: "کفگیر و ملاقه", slug: "spatulas-and-ladles" },
    ],
  },
  {
    name: "نگهداری و نظم‌دهی",
    slug: "storage-and-organization",
    tagline: "بانکه و بانکه ادویه، ظروف نگهداری غذا، جایخی، جانونی و لانچ باکس",
    tone: "bg-sand",
    image: img("categories/images/storage-organization.webp", 37128, 800, 800, "بانکه‌های شیشه‌ای در ویهان شاپ"),
    children: [
      { name: "بانکه", slug: "jars" },
      { name: "بانکه ادویه", slug: "spice-jars" },
      { name: "ظروف نگهداری غذا", slug: "food-containers" },
      { name: "جایخی", slug: "ice-trays" },
      { name: "قالب بستنی", slug: "ice-cream-molds" },
      { name: "جانونی", slug: "bread-boxes" },
      { name: "خمره برنج", slug: "rice-containers" },
      { name: "لانچ باکس", slug: "lunch-boxes" },
    ],
  },
  {
    name: "لوازم کاربردی آشپزخانه",
    slug: "kitchen-essentials",
    tagline: "روغن‌ریز و اسپری روغن، ادویه‌ساب و نمک‌پاش، عسل‌خوری، آبلیمو و سس‌خوری",
    tone: "bg-coral-soft",
    image: img("categories/images/kitchen-essentials.webp", 36940, 800, 800, "روغن‌ریز و بطری‌های شیشه‌ای در ویهان شاپ"),
    children: [
      { name: "روغن‌ریز و اسپری روغن", slug: "oil-dispensers" },
      { name: "ادویه‌ساب و نمک‌پاش", slug: "grinders-and-shakers" },
      { name: "عسل‌خوری", slug: "honey-dispensers" },
      { name: "آبلیمو و سس‌خوری", slug: "sauce-dispensers" },
    ],
  },
  {
    name: "اکسسوری منزل",
    slug: "home-accessories",
    tagline: "پادری، خوشبوکننده، دکوری، گلدان، شمع، جاشمعی و جاعودی",
    tone: "bg-sand",
    image: img("categories/images/home-accessories.webp", 73840, 800, 800, "خوشبوکننده‌های محیط در ویهان شاپ"),
    children: [
      { name: "پادری", slug: "doormats" },
      { name: "خوشبوکننده", slug: "air-fresheners" },
      { name: "دکوری", slug: "decor" },
      { name: "گلدان", slug: "vases" },
      { name: "شمع", slug: "candles" },
      { name: "جاشمعی", slug: "candle-holders" },
      { name: "جاعودی", slug: "incense-holders" },
    ],
  },
];

export const catalogColors = [
  { name: "مشکی", hex: "#2b2b2d" },
  { name: "کرم", hex: "#efe6d4" },
  { name: "شفاف", hex: "linear-gradient(135deg,#f4f7f8,#d9e4e8)" },
];

export const catalogMaterials = ["سرامیک", "شیشه"];

export type ProductSpec = {
  name: string;
  slug: string;
  /** slug of a sub category */
  category: string;
  color: string;
  material: string;
  shortDescription: string;
  description: string;
  specs: { label: string; value: string }[];
  images: MediaSpec[];
};

export const catalogProducts: ProductSpec[] = [
  {
    name: "سرویس سرامیکی مشکی مات",
    slug: "black-matte-ceramic-set",
    category: "dinner-sets",
    color: "مشکی",
    material: "سرامیک",
    shortDescription: "مجموعه ظروف سرامیکی مشکی با لعاب مات؛ دیس مستطیل، ظروف دو و سه‌خانه، کاسه، بشقاب گود، فنجان و نعلبکی.",
    description:
      "<p>مجموعه‌ای از ظروف سرامیکی مشکی با لعاب مات که برای پذیرایی و سرو روزانه کنار هم چیده می‌شوند.</p>" +
      "<p>در این مجموعه دیس مستطیل، ظرف سه‌خانه و دوخانه، کاسه‌ی بزرگ و کوچک، بشقاب گود، بشقاب تخت، فنجان اسپرسو و فنجان و نعلبکی دیده می‌شود.</p>",
    specs: [
      { label: "جنس", value: "سرامیک" },
      { label: "رنگ", value: "مشکی مات" },
    ],
    images: [img("products/images/black-matte-ceramic-set-01.webp", 158994, 900, 1600, "سرویس سرامیکی مشکی مات")],
  },
  {
    name: "سرویس سرامیکی کرم",
    slug: "cream-ceramic-set",
    category: "dinner-sets",
    color: "کرم",
    material: "سرامیک",
    shortDescription: "مجموعه ظروف سرامیکی کرم؛ دیس مستطیل، ظروف دو و سه‌خانه، کاسه، بشقاب گود، فنجان و نعلبکی.",
    description:
      "<p>مجموعه‌ای از ظروف سرامیکی کرم‌رنگ برای سرو و پذیرایی؛ هم‌خانواده‌ی سرویس مشکی مات.</p>" +
      "<p>در این مجموعه دیس مستطیل، ظرف سه‌خانه و دوخانه، کاسه‌ی بزرگ و کوچک، بشقاب گود، بشقاب تخت، فنجان اسپرسو و فنجان و نعلبکی دیده می‌شود.</p>",
    specs: [
      { label: "جنس", value: "سرامیک" },
      { label: "رنگ", value: "کرم" },
    ],
    images: [img("products/images/cream-ceramic-set-01.webp", 137614, 900, 1600, "سرویس سرامیکی کرم")],
  },
  {
    name: "قوری و کتری دوطبقه شیشه‌ای با صافی استیل",
    slug: "double-glass-teapot",
    category: "teapots-and-kettles",
    color: "شفاف",
    material: "شیشه",
    shortDescription: "ست قوری و کتری شیشه‌ای روی هم با صافی استیل داخل قوری و کفی استیل زیر کتری.",
    description:
      "<p>ست قوری و کتری شیشه‌ای که روی هم قرار می‌گیرند؛ مناسب دم کردن چای به روش سنتی.</p>" +
      "<p>قوری صافی استیل دارد و زیر کتری یک کفی استیل (با حک SUS 304) قرار گرفته است.</p>",
    specs: [
      { label: "جنس بدنه", value: "شیشه" },
      { label: "صافی", value: "استیل" },
      { label: "کفی کتری", value: "استیل SUS 304" },
    ],
    images: [img("products/images/double-glass-teapot-01.webp", 138606, 1200, 1600, "قوری و کتری دوطبقه شیشه‌ای")],
  },
];
