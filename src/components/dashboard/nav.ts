import {
  BadgePercent,
  CreditCard,
  Heart,
  LayoutDashboard,
  Layers,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Star,
  Store,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

export interface DashNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  hint?: string;
}

export const DASHBOARD_NAV: Record<UserRole, DashNavItem[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard, exact: true, hint: "Spending, downloads & activity" },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag, hint: "Orders, receipts & downloads" },
    { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart, hint: "Assets you've saved" },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star, hint: "Verified reviews you've written" },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserCog, hint: "Account & preferences" },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true, hint: "Storefront performance" },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package, exact: true, hint: "Manage listings & status" },
    { label: "Add Product", href: "/dashboard/seller/products/add", icon: PlusCircle, exact: true, hint: "Publish a new asset" },
    { label: "Sales", href: "/dashboard/seller/sales", icon: ReceiptText, hint: "Orders, 10% fee & 90% net" },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet, hint: "Revenue, payouts & trend" },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star, hint: "What buyers are saying" },
    { label: "Profile & Verification", href: "/dashboard/seller/profile", icon: UserCog, hint: "Creator profile & badge" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true, hint: "Platform health & revenue" },
    { label: "Users", href: "/dashboard/admin/users", icon: Users, hint: "Roles, status & access" },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: Store, hint: "Applications & verification" },
    { label: "Products", href: "/dashboard/admin/products", icon: Package, hint: "Review & moderate listings" },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ReceiptText, hint: "Every order across the platform" },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard, hint: "Transactions & revenue split" },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star, hint: "Moderate buyer feedback" },
    { label: "Coupons", href: "/dashboard/admin/coupons", icon: BadgePercent, hint: "Discount codes & limits" },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Layers, hint: "Catalog structure" },
  ],
};

export const DASHBOARD_SECTION: Record<UserRole, { label: string; tagline: string }> = {
  buyer: { label: "Buyer workspace", tagline: "Your library, wishlist and reviews" },
  seller: { label: "Creator studio", tagline: "Products, sales and earnings" },
  admin: { label: "Admin control room", tagline: "Users, catalog, payments and trust" },
};

/** Returns the role that owns a dashboard path, or null for the bare /dashboard route. */
export function requiredRoleForPath(pathname: string): UserRole | null {
  const clean = (pathname || "").split("?")[0].split("#")[0];
  if (clean === "/dashboard/admin" || clean.startsWith("/dashboard/admin/")) return "admin";
  if (clean === "/dashboard/seller" || clean.startsWith("/dashboard/seller/")) return "seller";
  if (clean === "/dashboard/buyer" || clean.startsWith("/dashboard/buyer/")) return "buyer";
  return null;
}

export function isNavItemActive(pathname: string, item: DashNavItem): boolean {
  const clean = (pathname || "").split("?")[0].split("#")[0];
  if (item.exact) return clean === item.href || clean === `${item.href}/`;
  return clean === item.href || clean.startsWith(`${item.href}/`);
}

export function navItemForPath(pathname: string, role: UserRole): DashNavItem | undefined {
  return DASHBOARD_NAV[role].find((item) => isNavItemActive(pathname, item));
}
