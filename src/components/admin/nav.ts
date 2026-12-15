import {
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  type LucideIcon,
  Mail,
  MessageSquareQuote,
  MessagesSquare,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Tags,
  Truck,
  UserCog,
  Award,
  Newspaper,
} from "lucide-react";

export type NavBadgeKey = "orders" | "reviews" | "messages";

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: NavBadgeKey; exact?: boolean };
export type NavGroup = { title?: string; items: NavItem[] };

export const adminNav: NavGroup[] = [
  { items: [{ href: "/admins", label: "داشبورد", icon: LayoutDashboard, exact: true }] },
  {
    title: "فروشگاه",
    items: [
      { href: "/admins/products", label: "محصولات", icon: Package },
      { href: "/admins/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
      { href: "/admins/brands", label: "برندها", icon: Award },
      { href: "/admins/attributes", label: "رنگ و جنس", icon: Palette },
      { href: "/admins/reviews", label: "نظرات محصولات", icon: MessagesSquare, badge: "reviews" },
    ],
  },
  {
    title: "فروش",
    items: [
      { href: "/admins/orders", label: "سفارش‌ها", icon: ShoppingCart, badge: "orders" },
      { href: "/admins/shipping", label: "روش‌های ارسال", icon: Truck },
    ],
  },
  {
    title: "محتوا",
    items: [
      { href: "/admins/media", label: "رسانه", icon: ImageIcon },
      { href: "/admins/posts", label: "نوشته‌های وبلاگ", icon: Newspaper },
      { href: "/admins/post-categories", label: "دسته‌های وبلاگ", icon: Tags },
      { href: "/admins/testimonials", label: "نظرات مشتریان", icon: MessageSquareQuote },
      { href: "/admins/messages", label: "پیام‌های تماس", icon: Mail, badge: "messages" },
    ],
  },
  {
    title: "سیستم",
    items: [
      { href: "/admins/managers", label: "مدیران", icon: UserCog },
      { href: "/admins/settings", label: "تنظیمات", icon: Settings },
    ],
  },
];

export const pageIcon = FileText;
