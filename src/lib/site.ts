/**
 * Single source of truth for the shop's contact details.
 *
 * Instagram and the street address come from the shop's Instagram page.
 * Everything marked PLACEHOLDER is sample data and must be replaced with the real value.
 */
export const site = {
  name: "ویهان شاپ",
  slogan: "خانه و آشپزخانه‌ای زیبا با محصولات ما",

  instagram: { handle: "@vihanshopcom", url: "https://www.instagram.com/Vihanshopcom" },

  // PLACEHOLDER — replace with the real Telegram / WhatsApp accounts
  telegram: { handle: "@vihanshopcom", url: "https://t.me/vihanshopcom" },
  whatsapp: { display: "۰۹۱۱ ۰۰۰ ۰۰۰۰", url: "https://wa.me/989110000000" },

  // PLACEHOLDER — replace with the real phone numbers and email
  phone: { display: "۰۱۷ - ۳۲۰۰ ۰۰۰۰", href: "tel:+981732000000" },
  mobile: { display: "۰۹۱۱ ۰۰۰ ۰۰۰۰", href: "tel:+989110000000" },
  email: "info@vihanshop.com",

  address: {
    city: "گرگان",
    line: "گرگان، خیابان ۵ آذر، مجتمع هیرکان",
    // Midpoint of 5 Azar street (OpenStreetMap). PLACEHOLDER — set the exact shop location.
    lat: 36.8356,
    lng: 54.4313,
  },

  hours: [
    { days: "شنبه تا پنجشنبه", time: "۱۰ صبح تا ۱۰ شب" },
    { days: "جمعه‌ها", time: "۵ عصر تا ۱۰ شب" },
  ],
} as const;

const { lat, lng } = site.address;

export const mapLinks = [
  { label: "گوگل مپ", url: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` },
  { label: "بلد", url: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=17` },
  { label: "ویز", url: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` },
];
