import type { LucideIcon } from "lucide-react";
import {
  Activity,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  Settings,
  Tags,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react";

import type { UserRole } from "@/app/context/AuthContext";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export type DashboardNavigation = Record<UserRole, DashboardNavItem[]>;

/**
 * Centralized navigation configuration for every authenticated dashboard.
 *
 * The shared DashboardSidebar reads from this file (and the Navbar profile
 * dropdown uses it for the Dashboard entry), so role-based dashboard routes
 * are defined in exactly one place.
 */
export const dashboardNavigation: DashboardNavigation = {
  cateringManager: [
    {
      label: "Dashboard",
      href: "/manager/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Packages",
      href: "/manager/packages",
      icon: UtensilsCrossed,
    },
    {
      label: "Manage Menus",
      href: "/manager/menus",
      icon: ClipboardList,
    },
    {
      label: "Customer Requests",
      href: "/manager/requests",
      icon: Users,
    },
    {
      label: "Confirmed Bookings",
      href: "/manager/bookings",
      icon: CalendarDays,
    },
    {
      label: "Event Management",
      href: "/manager/events",
      icon: Activity,
    },
  ],

  customer: [
    {
      label: "Dashboard",
      href: "/customer/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Bookings",
      href: "/customer/bookings",
      icon: CalendarDays,
    },
    {
      label: "Favorites",
      href: "/customer/favorites",
      icon: Heart,
    },
    {
      label: "Payments",
      href: "/customer/payments",
      icon: CreditCard,
    },
    {
      label: "Settings",
      href: "/customer/settings",
      icon: Settings,
    },
  ],

  admin: [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Managers",
      href: "/admin/managers",
      icon: Users,
    },
    {
      label: "Manager Revenue",
      href: "/admin/revenue",
      icon: CreditCard,
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: UserRound,
    },
    {
      label: "Categories",
      href: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Activities",
      href: "/admin/activities",
      icon: Activity,
    },
  ],
};

/**
 * Active-route check that also supports nested routes, e.g.
 * `/admin/managers/requests` keeps "Managers" highlighted.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
