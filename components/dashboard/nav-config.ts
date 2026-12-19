import {
  CreditCard,
  Heart,
  LayoutDashboard,
  ListPlus,
  Star,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Tag,
  Users,
  FolderTree,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const USER_NAV: DashboardNavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My orders", icon: Package },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/user/reviews", label: "My reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile", icon: Settings },
];

export const SELLER_NAV: DashboardNavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My listings", icon: Tag },
  { href: "/dashboard/seller/listings/create", label: "Create listing", icon: ListPlus },
  { href: "/dashboard/seller/sales", label: "My sales", icon: ShoppingBag },
  { href: "/dashboard/seller/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/seller/purchases", label: "My purchases", icon: Package },
  { href: "/dashboard/seller/profile", label: "Profile", icon: Settings },
];

export const ADMIN_NAV: DashboardNavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Manage sellers", icon: Store },
  { href: "/dashboard/admin/listings", label: "Manage listings", icon: Tag },
  { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
];

export function navForRole(role: string): DashboardNavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "seller") return SELLER_NAV;
  return USER_NAV;
}
