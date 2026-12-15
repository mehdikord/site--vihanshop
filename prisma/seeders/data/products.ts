import { categoryMap, type CategorySlug } from "./categories";
import { finalPrice } from "../../../src/lib/format";

export type ProductColor = { name: string; hex: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  /** original price in Toman */
  price: number;
  /** discount percent (0 = none) */
  discount: number;
  finalPrice: number;
  images: string[];
  material: string;
  color: ProductColor;
  short: string;
  description: string[];
  features: string[];
  specs: { label: string; value: string }[];
  rating: number;
  reviewCount: number;
  sold: number;
  stock: number;
  isNew: boolean;
  isBestseller: boolean;
  isDeal: boolean;
  /** ISO date the product was added */
  createdAt: string;
};

export const colors: Record<string, ProductColor> = {
  white: { name: "سفید", hex: "#f6f2ea" },
  cream: { name: "کرم", hex: "#e6d6ba" },
  yellow: { name: "زرد", hex: "#f7c948" },
  pink: { name: "صورتی", hex: "#f2b3bd" },
  green: { name: "سبز", hex: "#2e9e7b" },
  blue: { name: "آبی", hex: "#3f7fd0" },
  navy: { name: "سرمه‌ای", hex: "#1f3552" },
  black: { name: "مشکی", hex: "#26232b" },
  brown: { name: "قهوه‌ای", hex: "#8a5a3b" },
  gold: { name: "طلایی", hex: "#c9a227" },
  silver: { name: "نقره‌ای", hex: "#b8bcc2" },
  red: { name: "قرمز", hex: "#c93a32" },
  gray: { name: "خاکستری", hex: "#9a9aa0" },
  multi: { name: "چندرنگ", hex: "conic-gradient(#f4502c, #f7c948, #2e9e7b, #3f7fd0, #f2b3bd, #f4502c)" },
};

type Row = [
  img: string,
  slug: string,
  name: string,
  category: CategorySlug,
  price: number,
  discount: number,
  material: string,
  color: keyof typeof colors,
  short: string,
  flags?: string, // n = new, b = bestseller, d = flash deal
];

const rows: Row[] = [
  // ماگ و فنجان
  ["mug-01", "aftab-enamel-mug", "ماگ لعابی آفتاب", "mugs", 385000, 0, "لعابی", "yellow", "ماگ لعابی زرد با لبه‌ی مشکی؛ شروعی پرانرژی برای هر صبح.", "bn"],
  ["mug-02", "koohestan-handmade-mug-set", "ست ماگ دست‌ساز کوهستان", "mugs", 890000, 15, "سفال", "cream", "ست دو عددی ماگ سفالی با لعاب دست‌ساز و طرح کوه.", "b"],
  ["mug-03", "rose-ceramic-mug", "ماگ سرامیکی رُز", "mugs", 320000, 0, "سرامیک", "pink", "ماگ سرامیکی مات با رنگ صورتی ملایم و دسته‌ی خوش‌دست.", "bn"],
  ["mug-04", "zomorrod-cup-saucer", "فنجان و نعلبکی زمرد", "mugs", 465000, 20, "سرامیک", "green", "فنجان کاپوچینوخوری سبز زمردی به همراه نعلبکی هم‌رنگ.", "d"],
  ["mug-05", "meh-matte-cup", "لیوان سرامیکی مات مِه", "mugs", 295000, 0, "سرامیک", "gray", "لیوان بدون دسته با بدنه‌ی مات و طراحی مینیمال اسکاندیناوی."],
  ["mug-06", "khak-pottery-mug", "ماگ سفالی خاک", "mugs", 340000, 10, "سفال", "cream", "ماگ سفالی با بافت طبیعی؛ هر عدد منحصربه‌فرد و دست‌ساز."],
  ["mug-07", "abr-cup-set", "ست ۴ عددی فنجان ابر", "mugs", 1150000, 0, "سرامیک", "white", "چهار فنجان دست‌ساز با فرم ارگانیک و لعاب سفید شیری.", "n"],
  ["mug-08", "shab-cup-saucer", "فنجان و نعلبکی شب", "mugs", 480000, 0, "سرامیک", "navy", "فنجان سرمه‌ای با نعلبکی کرم؛ ترکیبی کلاسیک و همیشه شیک.", "b"],
  ["mug-09", "limoo-cup-saucer", "فنجان لیمو با نعلبکی آبی", "mugs", 430000, 25, "سرامیک", "yellow", "فنجان زرد لیمویی روی نعلبکی آبی؛ شادترین عضو میز شما.", "d"],
  ["mug-10", "barf-espresso-cup", "فنجان اسپرسو برف", "mugs", 260000, 0, "سرامیک", "white", "فنجان کوچک و سفید مخصوص اسپرسو و قهوه‌ی ترک."],

  // تراول ماگ و فلاسک
  ["travel-01", "poolad-steel-flask", "فلاسک استیل پولاد ۵۰۰ میل", "travel", 980000, 0, "استیل", "silver", "فلاسک دوجداره‌ی استیل؛ ۱۲ ساعت گرم و ۲۴ ساعت خنک.", "b"],
  ["travel-02", "zarrin-travel-mug", "تراول ماگ زرین", "travel", 1250000, 18, "استیل", "gold", "تراول ماگ طلایی با نوار سیلیکونی ضدلغزش و درب آب‌بند.", "bd"],
  ["travel-03", "khorshid-thermos", "فلاسک یک‌لیتری خورشید", "travel", 1680000, 0, "استیل", "gold", "فلاسک خانوادگی یک لیتری با درب لیوانی برای سفر و پیک‌نیک.", "n"],
  ["travel-04", "gholleh-outdoor-flask", "فلاسک کوهنوردی قله", "travel", 1420000, 12, "استیل", "black", "فلاسک مقاوم مشکی؛ همراه مطمئن کوه و طبیعت‌گردی."],
  ["travel-05", "safar-travel-mug", "تراول ماگ استیل سفر", "travel", 870000, 0, "استیل", "silver", "تراول ماگ سبک با بند حمل؛ مناسب کیف و جالیوانی خودرو.", "n"],
  ["travel-06", "gandom-steel-bottle", "بطری استیل گندم‌زار", "travel", 760000, 30, "استیل", "silver", "بطری تک‌جداره‌ی سبک برای آب و نوشیدنی‌های خنک روزانه.", "d"],

  // قوری و چای‌خوری
  ["tea-01", "anar-red-teapot", "قوری سرامیکی انار", "teapots", 920000, 0, "سرامیک", "red", "قوری قرمز براق با صافی داخلی؛ مناسب ۴ تا ۶ فنجان چای.", "b"],
  ["tea-02", "asal-teapot-tray-set", "ست قوری سفالی عسل با سینی", "teapots", 1850000, 15, "سفال", "brown", "قوری سفالی، استکان شیشه‌ای و سینی چوبی برای یک چای دونفره.", "bn"],
  ["tea-03", "sepid-tea-set", "سرویس چای‌خوری سپید", "teapots", 2400000, 0, "سرامیک", "white", "قوری و چهار پیاله‌ی مات به سبک ژاپنی همراه با سینی."],
  ["tea-04", "fil-elephant-teapot", "قوری سرامیکی فیل سفید", "teapots", 1380000, 22, "سرامیک", "white", "قوری فانتزی طرح فیل؛ یک قطعه‌ی دکوری و کاربردی هم‌زمان.", "d"],
  ["tea-05", "shabchere-black-teapot", "قوری مشکی شب‌چره با سینی چوبی", "teapots", 1560000, 0, "سرامیک", "black", "قوری مشکی مات با زیرقوری چوب طبیعی برای شب‌نشینی‌ها.", "n"],

  // ظروف سرامیکی
  ["ceramic-01", "naghsh-bowl-set", "ست کاسه سرامیکی نقش", "ceramics", 680000, 0, "سرامیک", "blue", "دو کاسه‌ی طرح‌دار با نقوش آبی؛ مناسب سوپ، ماست و دسر.", "bn"],
  ["ceramic-02", "rangin-dinner-set", "سرویس ۲۴ پارچه رنگین‌کمان", "ceramics", 6800000, 20, "سرامیک", "multi", "سرویس کامل بشقاب و کاسه در رنگ‌های شاد برای ۶ نفر.", "bd"],
  ["ceramic-03", "sahel-plate-set", "ست بشقاب سرامیکی ساحل", "ceramics", 2950000, 0, "سرامیک", "multi", "دوازده بشقاب در سه سایز با لعاب‌های آبی و خاکی."],
  ["ceramic-04", "ghasedak-handpainted-bowl", "کاسه نقاشی دست قاصدک", "ceramics", 540000, 10, "سرامیک", "blue", "کاسه‌ی آبی با نقاشی دست طرح قاصدک؛ هر عدد یک اثر هنری.", "n"],
  ["ceramic-05", "firoozeh-mezze-set", "ست پیاله و بشقاب فیروزه", "ceramics", 3200000, 0, "سرامیک", "blue", "ست پذیرایی با حاشیه‌ی فیروزه‌ای برای مزه، دیپ و پیش‌غذا.", "b"],
  ["ceramic-06", "sang-plate-set", "سرویس بشقاب سنگ", "ceramics", 2650000, 15, "سرامیک", "gray", "بشقاب‌های خاکستری مات با بافت سنگی برای میزهای مدرن."],
  ["ceramic-07", "shokoofeh-soup-bowl", "کاسه سوپ‌خوری شکوفه", "ceramics", 390000, 0, "سرامیک", "white", "کاسه‌ی سفید با طرح شکوفه‌ی سرمه‌ای به سبک شرقی."],
  ["ceramic-08", "darya-salad-bowl", "کاسه سالادخوری دریا", "ceramics", 720000, 28, "سرامیک", "blue", "کاسه‌ی بزرگ راه‌راه آبی برای سالاد و پاستای خانوادگی.", "d"],

  // ظروف چوبی
  ["wood-01", "baloot-wooden-set", "ست کاسه و بشقاب چوبی بلوط", "wooden", 2100000, 0, "چوب", "brown", "ست سرو چوبی با حاشیه‌ی تیره؛ ضدآب و مناسب مواد غذایی.", "b"],
  ["wood-02", "gerdoo-serving-set", "ست قاشق و تخته سرو گردو", "wooden", 1350000, 12, "چوب", "brown", "دو تخته‌ی سرو و مجموعه‌ی کفگیر و قاشق چوب گردو.", "n"],
  ["wood-03", "darchin-spice-spoons", "ست ۳ عددی قاشق ادویه دارچین", "wooden", 290000, 0, "چوب", "brown", "قاشق‌های چوبی کوچک برای ادویه، نمک و چاشنی‌ها.", "b"],
  ["wood-04", "rash-serving-board", "تخته سرو چوب راش", "wooden", 640000, 0, "چوب", "cream", "تخته‌ی یک‌تکه‌ی راش با دسته؛ مناسب سرو و برش."],
  ["wood-05", "bamboo-breakfast-board", "تخته صبحانه بامبو", "wooden", 420000, 20, "چوب", "cream", "تخته‌ی بامبو با جای قاشق؛ یک صبحانه‌ی تک‌نفره‌ی کامل.", "d"],
  ["wood-06", "jangal-trunk-bowl", "کاسه تنه‌درختی جنگل با قاشق", "wooden", 980000, 0, "چوب", "brown", "کاسه‌ی تراش‌خورده از تنه‌ی درخت همراه با قاشق چوبی.", "n"],
  ["wood-07", "sobhaneh-bread-board", "تخته نان و پنیر صبحانه", "wooden", 560000, 0, "چوب", "cream", "تخته‌ی بلند با بند چرمی برای نان، پنیر و میان‌وعده."],
  ["wood-08", "zeytoon-wooden-bowl", "کاسه چوبی زیتون", "wooden", 480000, 15, "چوب", "brown", "کاسه‌ی چوب زیتون با رگه‌های طبیعی برای سالاد و آجیل."],

  // قابلمه و پخت‌وپز
  ["cook-01", "nili-cast-iron-pot", "قابلمه چدنی لعابی نیلی", "cookware", 5400000, 15, "چدن", "blue", "قابلمه‌ی چدنی با لعاب آبی؛ پخت یکنواخت روی همه‌ی اجاق‌ها.", "bd"],
  ["cook-02", "zoghal-cast-iron-pot", "قابلمه چدنی زغال", "cookware", 4900000, 0, "چدن", "black", "قابلمه‌ی چدن مشکی با درب سنگین؛ مناسب فر و گاز.", "b"],
  ["cook-03", "laleh-mini-cocotte", "ست ۲ عددی سوپ‌خوری چدنی لاله", "cookware", 1950000, 0, "چدن", "red", "دو کاسه‌ی چدنی قرمز دسته‌دار برای سرو داغ سوپ و خوراک.", "n"],
  ["cook-04", "mesi-milk-pan", "شیرجوش دسته‌چوبی مسی", "cookware", 1150000, 10, "مس", "gold", "شیرجوش چکش‌کاری‌شده با دسته‌ی چوبی و لبه‌ی ریزش."],
  ["cook-05", "ashpaz-steel-pan-set", "ست تابه و قابلمه استیل آشپز", "cookware", 7900000, 25, "استیل", "silver", "ست ۵ پارچه‌ی استیل سه‌لایه برای آشپزی حرفه‌ای خانگی.", "d"],
  ["cook-06", "classic-steel-pot", "قابلمه استیل کلاسیک", "cookware", 2300000, 0, "استیل", "silver", "قابلمه‌ی استیل با درب پیرکس و دسته‌های نسوز."],
  ["cook-07", "mes-copper-pan-set", "ست تابه مسی آویز", "cookware", 6200000, 0, "مس", "brown", "مجموعه‌ی تابه‌های مسی قلع‌اندود با قابلیت آویز دکوراتیو.", "n"],

  // گلدان و دکوری
  ["decor-01", "kavir-clay-vase", "گلدان سفالی کویر", "decor", 870000, 0, "سفال", "brown", "گلدان سفالی دست‌ساز با بافت خاکی؛ زیبا با گل خشک.", "bn"],
  ["decor-02", "morvarid-white-vase", "گلدان سرامیکی مروارید", "decor", 1250000, 15, "سرامیک", "white", "گلدان گرد سفید با بافت برجسته برای گل‌های تازه.", "b"],
  ["decor-03", "ghoo-minimal-vase", "گلدان مینیمال قو", "decor", 690000, 0, "سرامیک", "white", "گلدان سفید مات با فرم قطره‌ای برای تک‌شاخه.", "b"],
  ["decor-04", "yaghoot-red-vase", "گلدان لعابی یاقوت", "decor", 780000, 20, "سرامیک", "red", "گلدان باریک با لعاب قرمز عمیق؛ نقطه‌ی رنگی دکور شما.", "d"],
  ["decor-05", "sarakhs-bottle-vase", "گلدان بطری سرخس", "decor", 450000, 0, "سرامیک", "brown", "گلدان بطری‌شکل قهوه‌ای برای برگ و شاخه‌های سبز."],
  ["decor-06", "moj-wavy-vase", "گلدان موج", "decor", 1480000, 0, "سرامیک", "cream", "گلدان کرم با فرم موج‌دار؛ مجسمه‌ای حتی بدون گل.", "n"],
  ["decor-07", "yashm-green-vase", "گلدان لعابی یشم", "decor", 820000, 10, "سرامیک", "green", "گلدان استوانه‌ای با لعاب سبز یشمی و درخشش ملایم."],
  ["decor-08", "minimal-decor-set", "ست دکوری گلدان و شمعدان مینیمال", "decor", 2200000, 18, "سرامیک", "white", "ست سه‌تکه‌ی گلدان سفید و دو شمعدان مشکی برای کنسول.", "n"],

  // شمع و جاشمعی
  ["candle-01", "paeez-pumpkin-holder", "جاشمعی سرامیکی پاییز", "candles", 520000, 30, "سرامیک", "multi", "جاشمعی درب‌دار طرح کدو در رنگ‌های گرم پاییزی.", "bd"],
  ["candle-02", "bahar-scented-candle", "شمع معطر بهار با جعبه هدیه", "candles", 460000, 0, "شیشه", "green", "شمع سویا با رایحه‌ی گل‌های بهاری در جعبه‌ی هدیه‌ی گل‌دار.", "bn"],
  ["candle-03", "aramesh-candle-diffuser-set", "ست شمع و خوشبوکننده آرامش", "candles", 890000, 15, "شیشه", "cream", "دو شمع استوانه‌ای و خوشبوکننده‌ی چوبی برای حال‌وهوای اسپا."],
  ["candle-04", "vanil-jar-candle", "شمع لیوانی وانیل", "candles", 340000, 0, "شیشه", "cream", "شمع لیوانی با رایحه‌ی وانیل و زمان سوخت ۴۰ ساعت.", "b"],
  ["candle-05", "ghoroob-pillar-candle", "شمع استوانه‌ای غروب", "candles", 220000, 0, "موم طبیعی", "cream", "شمع استوانه‌ای بدون دود با نور گرم و ماندگار."],
  ["candle-06", "shabtab-crystal-holders", "ست جاشمعی کریستال شب‌تاب", "candles", 610000, 20, "شیشه", "gold", "سه جاشمعی شیشه‌ای تراش‌دار برای شمع وارمر.", "d"],
  ["candle-07", "almas-geometric-holder", "جاشمعی هندسی الماس", "candles", 730000, 0, "استیل", "black", "فانوس فلزی هندسی مشکی برای شمع‌های وارمر.", "n"],
];

/** deterministic pseudo random in [0, 1) */
function seeded(id: number, salt: number): number {
  const x = Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const OUT_OF_STOCK = new Set([10, 37, 49]);
const LOW_STOCK = new Set([5, 21, 44, 12]);

const descriptionByCategory: Record<CategorySlug, (name: string) => string[]> = {
  mugs: (n) => [
    `${n} برای کسانی طراحی شده که نوشیدنی روزانه‌شان را با حوصله و سلیقه می‌نوشند. بدنه‌ی مقاوم و لعاب بهداشتی آن طعم نوشیدنی را تغییر نمی‌دهد و گرما را برای مدت بیشتری نگه می‌دارد.`,
    `دسته‌ی خوش‌دست، وزن متعادل و رنگ‌بندی چشم‌نواز، این محصول را به انتخابی عالی برای استفاده‌ی شخصی یا هدیه تبدیل کرده است.`,
  ],
  travel: (n) => [
    `${n} با بدنه‌ی استیل ضدزنگ ساخته شده و نوشیدنی شما را ساعت‌ها در دمای دلخواه نگه می‌دارد. درب کاملاً آب‌بند آن خیالتان را هنگام حمل در کیف راحت می‌کند.`,
    `بدون BPA، بدون بو و طعم، و مناسب استفاده‌ی هرروزه در مسیر کار، دانشگاه، باشگاه و سفر.`,
  ],
  teapots: (n) => [
    `${n} چای را خوش‌رنگ و خوش‌عطر دم می‌کند و گرما را به‌خوبی در خود نگه می‌دارد. دهانه‌ی مهندسی‌شده از چکه‌کردن جلوگیری می‌کند.`,
    `یک انتخاب دوست‌داشتنی برای دورهمی‌های خانوادگی، پذیرایی از مهمان و البته چیدمان زیبای میز و کابینت.`,
  ],
  ceramics: (n) => [
    `${n} از سرامیک درجه‌یک با لعاب بهداشتی و بدون سرب تولید شده است. رنگ و طرح آن زیر لعاب قرار دارد و با شست‌وشوی مکرر تغییر نمی‌کند.`,
    `این محصول میز غذای روزمره را به یک قاب دیدنی تبدیل می‌کند و برای مهمانی‌ها نیز انتخابی مطمئن است.`,
  ],
  wooden: (n) => [
    `${n} از چوب طبیعی و یک‌تکه ساخته شده و با روغن خوراکی پوشش داده شده است. رگه‌های طبیعی چوب باعث می‌شود هیچ دو عددی کاملاً شبیه هم نباشند.`,
    `گرمای چوب در کنار ظروف سرامیکی و شیشه‌ای، جلوه‌ای صمیمی و طبیعی به میز شما می‌دهد.`,
  ],
  cookware: (n) => [
    `${n} گرما را به‌صورت یکنواخت پخش می‌کند تا غذا بدون سوختن و با طعم کامل پخته شود. ساختار مقاوم آن برای سال‌ها استفاده‌ی روزانه طراحی شده است.`,
    `ظاهر زیبای این محصول اجازه می‌دهد غذا را مستقیم از روی اجاق به سر میز بیاورید.`,
  ],
  decor: (n) => [
    `${n} یک قطعه‌ی دکوراتیو دست‌ساز است که به‌تنهایی یا در کنار گل تازه و خشک، به فضای خانه شخصیت می‌دهد.`,
    `فرم مینیمال و رنگ هماهنگ آن با سبک‌های مدرن، بوهو و اسکاندیناوی به‌خوبی ست می‌شود؛ مناسب میز کنسول، شلف و میز ناهارخوری.`,
  ],
  candles: (n) => [
    `${n} با نور گرم و ملایم خود، فضایی آرام و دلنشین در خانه ایجاد می‌کند. مواد اولیه‌ی باکیفیت، سوختی تمیز و بدون دود را تضمین می‌کند.`,
    `انتخابی عالی برای میز پذیرایی، اتاق خواب و حمام، و همچنین یک هدیه‌ی همیشه دوست‌داشتنی.`,
  ],
};

const featuresByCategory: Record<CategorySlug, string[]> = {
  mugs: ["لعاب بهداشتی و بدون سرب", "قابل استفاده در مایکروویو", "قابل شست‌وشو در ماشین ظرفشویی", "بسته‌بندی ایمن و مناسب هدیه"],
  travel: ["بدنه‌ی دوجداره‌ی استیل ۳۰۴", "درب آب‌بند و ضدچکه", "بدون BPA و بدون بو", "مناسب نوشیدنی گرم و سرد"],
  teapots: ["حفظ طولانی‌مدت گرما", "دهانه‌ی ضدچکه", "شست‌وشوی آسان", "مناسب پذیرایی ۴ تا ۶ نفر"],
  ceramics: ["لعاب بهداشتی بدون سرب", "مقاوم در برابر خط و خش", "قابل شست‌وشو در ماشین ظرفشویی", "رنگ ثابت زیر لعاب"],
  wooden: ["چوب طبیعی یک‌تکه", "پوشش روغن خوراکی", "سبک و مقاوم", "رگه‌های منحصربه‌فرد در هر قطعه"],
  cookware: ["پخش یکنواخت حرارت", "مناسب انواع اجاق و فر", "دسته‌های محکم و ایمن", "ماندگاری بالا"],
  decor: ["ساخت دست هنرمندان", "مناسب گل تازه و خشک", "هماهنگ با دکور مدرن", "بسته‌بندی ضدضربه"],
  candles: ["سوخت تمیز و بدون دود", "رایحه‌ی ملایم و ماندگار", "فتیله‌ی پنبه‌ای", "مناسب هدیه"],
};

function specsFor(row: Row, id: number): { label: string; value: string }[] {
  const [, , , category, , , material, color] = row;
  const r = (salt: number, min: number, max: number) => Math.round(min + seeded(id, salt) * (max - min));
  const common = [
    { label: "جنس", value: material },
    { label: "رنگ", value: colors[color].name },
  ];
  const care = { label: "ضمانت", value: "ضمانت سلامت و اصالت کالا" };
  switch (category) {
    case "mugs":
      return [...common, { label: "حجم", value: `${r(1, 18, 38) * 10} میلی‌لیتر` }, { label: "ارتفاع", value: `${r(2, 7, 11)} سانتی‌متر` }, { label: "مناسب مایکروویو", value: material === "لعابی" ? "خیر" : "بله" }, care];
    case "travel":
      return [...common, { label: "حجم", value: `${r(1, 35, 100) * 10} میلی‌لیتر` }, { label: "نگهداری گرما", value: `${r(2, 8, 14)} ساعت` }, { label: "نگهداری سرما", value: `${r(3, 18, 26)} ساعت` }, { label: "وزن", value: `${r(4, 24, 48) * 10} گرم` }, care];
    case "teapots":
      return [...common, { label: "حجم", value: `${r(1, 6, 13) * 100} میلی‌لیتر` }, { label: "تعداد قطعات", value: `${r(2, 1, 6)} عدد` }, { label: "صافی", value: "دارد" }, care];
    case "ceramics":
      return [...common, { label: "قطر دهانه", value: `${r(1, 12, 27)} سانتی‌متر` }, { label: "مناسب ماشین ظرفشویی", value: "بله" }, { label: "مناسب مایکروویو", value: "بله" }, care];
    case "wooden":
      return [...common, { label: "ابعاد", value: `${r(1, 18, 42)} × ${r(2, 12, 24)} سانتی‌متر` }, { label: "پوشش", value: "روغن خوراکی" }, { label: "شست‌وشو", value: "فقط با دست" }, care];
    case "cookware":
      return [...common, { label: "قطر", value: `${r(1, 18, 30)} سانتی‌متر` }, { label: "گنجایش", value: `${r(2, 2, 7)} لیتر` }, { label: "مناسب اجاق", value: "گاز، برقی و القایی" }, { label: "قابل استفاده در فر", value: "بله" }, care];
    case "decor":
      return [...common, { label: "ارتفاع", value: `${r(1, 14, 38)} سانتی‌متر` }, { label: "قطر دهانه", value: `${r(2, 3, 12)} سانتی‌متر` }, { label: "کاربرد", value: "گل تازه و خشک" }, care];
    case "candles":
      return [...common, { label: "ارتفاع", value: `${r(1, 6, 16)} سانتی‌متر` }, { label: "زمان سوخت", value: `${r(2, 20, 50)} ساعت` }, { label: "رایحه", value: ["وانیل", "گل یاس", "چوب صندل", "بدون رایحه"][r(3, 0, 3)] }, care];
  }
}

const BASE_DATE = Date.UTC(2026, 10, 27); // fixed so the catalog is fully static

export const products: Product[] = rows.map((row, index) => {
  const [img, slug, name, category, price, discount, material, color, short, flags = ""] = row;
  const id = index + 1;
  const isNew = flags.includes("n");
  const isBestseller = flags.includes("b");
  const isDeal = flags.includes("d");
  const daysAgo = isNew ? Math.round(seeded(id, 5) * 18) : 30 + Math.round(seeded(id, 5) * 300);
  const stock = OUT_OF_STOCK.has(id) ? 0 : LOW_STOCK.has(id) ? 2 + Math.round(seeded(id, 6)) : 6 + Math.round(seeded(id, 6) * 40);
  return {
    id,
    slug,
    name,
    category,
    categoryName: categoryMap[category].name,
    price,
    discount,
    finalPrice: finalPrice(price, discount),
    images: [
      `/images/products/${img}.webp`,
      `/images/products/${img}-detail.webp`,
      categoryMap[category].image === `/images/products/${img}.webp`
        ? `/images/products/${rows.find((r) => r[3] === category && r[0] !== img)![0]}.webp`
        : categoryMap[category].image,
    ],
    material,
    color: colors[color],
    short,
    description: descriptionByCategory[category](name),
    features: featuresByCategory[category],
    specs: specsFor(row, id),
    rating: Math.round((4.2 + seeded(id, 1) * 0.7 + (isBestseller ? 0.1 : 0)) * 10) / 10,
    reviewCount: (isBestseller ? 90 : 14) + Math.round(seeded(id, 2) * (isBestseller ? 220 : 70)),
    sold: (isBestseller ? 480 : 25) + Math.round(seeded(id, 3) * (isBestseller ? 1100 : 320)),
    stock,
    isNew,
    isBestseller,
    isDeal,
    createdAt: new Date(BASE_DATE - daysAgo * 86400000).toISOString(),
  };
});

export const productMap = new Map(products.map((p) => [p.id, p]));

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getBestsellers(limit = 10): Product[] {
  return products
    .filter((p) => p.isBestseller)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, limit);
}

export function getNewArrivals(limit = 8): Product[] {
  return products
    .filter((p) => p.isNew)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getDeals(limit = 4): Product[] {
  return products
    .filter((p) => p.isDeal && p.stock > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, limit);
}

export function getSimilar(product: Product, limit = 8): Product[] {
  const same = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products
    .filter((p) => p.category !== product.category && p.material === product.material)
    .slice(0, Math.max(0, limit - same.length));
  return [...same, ...others].slice(0, limit);
}

export const materials = Array.from(new Set(products.map((p) => p.material)));
export const colorOptions = Array.from(new Map(products.map((p) => [p.color.name, p.color])).values());
export const priceBounds = {
  min: Math.floor(Math.min(...products.map((p) => p.finalPrice)) / 100000) * 100000,
  max: Math.ceil(Math.max(...products.map((p) => p.finalPrice)) / 100000) * 100000,
};
