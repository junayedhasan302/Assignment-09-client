import {
  CheckSquare,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  PlusCircle,
  Settings,
  ShoppingBag,
  Users,
  UtensilsCrossed,
  Crown,
} from "lucide-react";

export const VENDOR_NAV_ITEMS = [
  { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: PlusCircle },
  { href: "/dashboard/vendor/my-items", label: "My Menu Items", icon: UtensilsCrossed },
  { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
  { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
  { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
];

export const CUSTOMER_NAV_ITEMS = [
  { href: "/dashboard/customer", label: "Overview & Orders", icon: ShoppingBag },
  { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
];

export const ADMIN_NAV_ITEMS = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: CheckSquare },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile Settings", icon: Settings },
];
