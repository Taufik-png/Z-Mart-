import {
  LayoutDashboard,
  Package,
  TrendingUp,
  ShoppingCart,
  Users,
  CreditCard,
} from "lucide-react";

export const NAV_ITEMS = [
  { key: "dashboard",   label: "Dashboard",            icon: LayoutDashboard },
  { key: "sales",       label: "Penjualan",            icon: CreditCard },
  { key: "inventori",   label: "Inventori",            icon: Package },
  { key: "forecast",    label: "Smart Forecast",       icon: TrendingUp },
  { key: "procurement", label: "e-Procurement",        icon: ShoppingCart },
  { key: "supplier",    label: "Manajemen Supplier",   icon: Users },
];

export const PAGE_TITLES = {
  dashboard:   "Dashboard",
  sales:       "Penjualan",
  inventori:   "Inventori",
  forecast:    "Smart Forecast",
  procurement: "e-Procurement",
  supplier:    "Manajemen Supplier",
};
