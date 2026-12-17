import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const vazir = localFont({
  src: "./fonts/Vazirmatn-RD-Variable.woff2",
  variable: "--font-vazir",
  weight: "100 900",
  display: "swap",
});

const lalezar = localFont({
  src: "./fonts/Lalezar-Arabic.woff2",
  variable: "--font-lalezar",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "ویهان شاپ | فروشگاه اکسسوری و لوازم دکوراتیو خانه",
    template: "%s | ویهان شاپ",
  },
  description:
    "ویهان شاپ؛ فروشگاه آنلاین اکسسوری منزل، لوازم آشپزخانه، ماگ، تراول ماگ، ظروف سرامیکی و چوبی. ارسال به سراسر ایران با ضمانت سلامت کالا.",
  keywords: ["ویهان شاپ", "اکسسوری منزل", "لوازم دکوراتیو", "ماگ", "تراول ماگ", "ظروف سرامیکی", "لوازم آشپزخانه"],
  // brand icons live under /images (root-level .png urls are reserved for the media library, see proxy.ts)
  icons: {
    // src/app/favicon.ico is added automatically by Next
    icon: [{ url: "/images/brand/icon-512.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/images/brand/apple-icon-180.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#507259",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} ${lalezar.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-clip">
        <Providers>
          {children}
          <Toaster position="bottom-center" dir="rtl" />
        </Providers>
      </body>
    </html>
  );
}
