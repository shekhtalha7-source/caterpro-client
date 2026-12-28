"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { useAuth } from "@/app/context/AuthContext";
import DashboardSidebar from "./DashboardSidebar";

const SIDEBAR_STORAGE_KEY = "caterpro-sidebar-collapsed";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

/**
 * Common layout for all authenticated dashboards (Admin, Customer and
 * Catering Manager). Renders the shared role-based sidebar next to the page
 * content; the existing global Navbar stays above it (rendered by the root
 * layout), so no Navbar is duplicated here.
 *
 * Route segments wrap their pages with this layout via a thin `layout.tsx`
 * (app/admin, app/customer, app/manager) — URLs are unchanged and public,
 * login and register pages never render the sidebar.
 */
export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  // Desktop expanded by default; the preference is restored after mount.
  const [collapsed, setCollapsed] = useState(false);

  // Mobile slide-in drawer.
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restore the persisted expanded/collapsed preference (client only).
  useEffect(() => {
    try {
      setCollapsed(
        window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"
      );
    } catch {
      // localStorage unavailable — keep the default (expanded).
    }
  }, []);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close the drawer with the Escape key and lock background scroll while open.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const handleToggleCollapse = () => {
    setCollapsed((previous) => {
      const next = !previous;

      try {
        window.localStorage.setItem(
          SIDEBAR_STORAGE_KEY,
          String(next)
        );
      } catch {
        // Ignore storage errors — the toggle still works for this session.
      }

      return next;
    });
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Role-based sidebar (only for authenticated users) */}
      {user && (
        <DashboardSidebar
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      {/* MAIN DASHBOARD CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile drawer trigger */}
        {user && (
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#0a3a24] px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="rounded-lg border border-[#f7c52b]/50 p-2 text-white transition hover:bg-white/10"
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            <span className="text-sm font-semibold text-white">
              Dashboard Menu
            </span>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
