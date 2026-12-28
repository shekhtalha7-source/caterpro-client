
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Menu } from "lucide-react";

import { useAuth } from "@/app/context/AuthContext";
import DashboardSidebar from "./DashboardSidebar";

const SIDEBAR_STORAGE_KEY = "caterpro-sidebar-collapsed";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const { user } = useAuth();

  // Desktop sidebar state.
  const [collapsed, setCollapsed] = useState(() => {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return (
      localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
});

  // Mobile sidebar state.
  const [mobileOpen, setMobileOpen] = useState(false);

  

  // Handle mobile drawer Escape key and background scroll.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Toggle desktop sidebar.
  const handleToggleSidebar = () => {
    setCollapsed((previous) => {
      const next = !previous;

      try {
        localStorage.setItem(
          SIDEBAR_STORAGE_KEY,
          String(next)
        );
      } catch {
        // Ignore localStorage errors.
      }

      return next;
    });
  };

  // Open mobile sidebar.
  const handleOpenMobile = () => {
    setMobileOpen(true);
  };

  // Close mobile sidebar.
  const handleCloseMobile = () => {
    setMobileOpen(false);
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Role-based dashboard sidebar */}
      {user && (
        <DashboardSidebar
          collapsed={collapsed}
          onToggleCollapse={handleToggleSidebar}
          mobileOpen={mobileOpen}
          onCloseMobile={handleCloseMobile}
        />
      )}

      {/* Main dashboard content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile navigation button */}
        {user && (
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#0a3a24] px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={handleOpenMobile}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="dashboard-sidebar"
              className="rounded-lg border border-[#f7c52b]/50 p-2 text-white transition hover:bg-white/10"
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            <span className="text-sm font-semibold text-white">
              Dashboard Menu
            </span>
          </div>
        )}

        {/* Dashboard page content */}
        {children}
      </div>
    </div>
  );
}
