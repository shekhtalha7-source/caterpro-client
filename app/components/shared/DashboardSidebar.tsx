"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";

import { useAuth } from "@/app/context/AuthContext";
import {
  dashboardNavigation,
  isNavItemActive,
} from "./dashboard-navigation";

type DashboardSidebarProps = {
  /** Desktop expanded/collapsed state (ignored on mobile). */
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Mobile slide-in drawer state (ignored on desktop). */
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

/**
 * One role-based sidebar shared by the Admin, Customer and Catering Manager
 * dashboards. The authenticated user's role (from AuthContext) decides which
 * navigation items are shown.
 *
 * Desktop: sticky sidebar, expanded by default, collapsible to icons-only
 *          with hover tooltips.
 * Mobile:  slide-in drawer with backdrop overlay and an accessible close
 *          button; closes when a navigation item is selected.
 */
export default function DashboardSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  // Never render navigation for unauthenticated visitors.
  if (!user) return null;

  const items = dashboardNavigation[user.role];

  return (
    <>
      {/* MOBILE BACKDROP */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        aria-label="Dashboard navigation"
        className={[
          // Base (mobile drawer): fixed full-height panel, off-canvas when closed.
          "fixed inset-y-0 left-0 z-[60] flex w-72 flex-col border-r border-white/10 bg-[#0a3a24] shadow-2xl transition-all duration-300 ease-in-out",
          // Desktop: in-flow sticky sidebar that ignores the mobile transform.
          "lg:sticky lg:top-0 lg:bottom-auto lg:z-auto lg:h-screen lg:translate-x-0 lg:shadow-none",
          // Open/closed state (invisible keeps closed links out of the tab order).
          mobileOpen ? "translate-x-0" : "-translate-x-full invisible lg:visible",
          // Width: drawer on mobile, expanded/collapsed on desktop.
          "w-72",
          collapsed ? "lg:w-[76px]" : "lg:w-64",
        ].join(" ")}
      >
        {/* HEADER: brand + close (mobile) / collapse toggle (desktop) */}
        <div
          className={`flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4 ${
            collapsed ? "lg:justify-center" : ""
          }`}
        >
          <Link
            href="/"
            aria-label="CaterPro home"
            className={`text-lg font-bold text-white transition hover:text-[#f7c52b] ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            Cater<span className="text-[#f7c52b]">Pro</span>
          </Link>

          {/* Accessible close button (mobile drawer) */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-white transition hover:bg-white/10 lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>

          {/* Expand/collapse toggle (desktop) */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-[#f7c52b] lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen size={20} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={20} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 px-3 py-4">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.href);
              const exact = pathname === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={exact ? "page" : undefined}
                    onClick={onCloseMobile}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#f7c52b] text-[#0a3a24]"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
                  >
                    <Icon
                      size={20}
                      aria-hidden="true"
                      className="shrink-0"
                    />

                    <span
                      className={collapsed ? "lg:hidden" : ""}
                    >
                      {item.label}
                    </span>

                    {/* Tooltip shown while the desktop sidebar is collapsed */}
                    {collapsed && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#071C16] px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100 lg:block"
                      >
                        {item.label}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
