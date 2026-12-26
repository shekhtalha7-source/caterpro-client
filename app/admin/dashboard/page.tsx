"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";

interface DashboardUser {
  _id: string;
  role: "customer" | "cateringManager" | "admin";
  isApproved: boolean;
}

interface DashboardCategory {
  _id: string;
  name: string;
}

interface DashboardBooking {
  _id: string;
}

const adminLinks = [
  {
    title: "Manage Managers",
    description: "Approve or manage catering managers.",
    href: "/admin/managers",
  },
  {
    title: "Manage Users",
    description: "View and manage registered users.",
    href: "/admin/users",
  },
  {
    title: "Service Categories",
    description: "Manage catering service categories.",
    href: "/admin/categories",
  },
  {
    title: "Activities",
    description: "Monitor platform activities.",
    href: "/admin/activities",
  },
];

export default function AdminDashboard() {
  const router = useRouter();

  // UPDATED: Custom AuthContext
  const { user, loading, logout } = useAuth();

  const [totalUsers, setTotalUsers] = useState(0);
  const [pendingManagers, setPendingManagers] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);

  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState("");

  // UPDATED: Admin access check using AuthContext
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "customer") {
      router.replace("/dashboard");
    } else if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [loading, user, router]);

  // UPDATED: Load Dashboard Statistics
  useEffect(() => {
    if (loading || user?.role !== "admin") return;

    let isMounted = true;

    const loadDashboardStats = async () => {
      try {
        const [users, bookings, categories] = await Promise.all([
          apiRequest<DashboardUser[]>("/users"),
          apiRequest<DashboardBooking[]>("/bookings"),
          apiRequest<DashboardCategory[]>("/categories"),
        ]);

        if (!isMounted) return;

        setTotalUsers(users.length);

        setPendingManagers(
          users.filter(
            (item) =>
              item.role === "cateringManager" && !item.isApproved
          ).length
        );

        setTotalBookings(bookings.length);
        setTotalCategories(categories.length);
        setError("");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard statistics"
        );
      } finally {
        if (isMounted) {
          setLoadingStats(false);
        }
      }
    };

    // UPDATED: Defer async work to avoid synchronous effect updates
    const startLoading = async () => {
      await Promise.resolve();

      if (!isMounted) return;

      await loadDashboardStats();
    };

    void startLoading();

    return () => {
      isMounted = false;
    };
  }, [loading, user?.role]);

  // UPDATED: Logout using AuthContext
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Logout failed"
      );
    }
  };

  // UPDATED: Authentication loading check
  if (loading || !user || user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">
          Loading dashboard...
        </p>
      </main>
    );
  }

  const stats = [
    { title: "Total Users", value: totalUsers },
    { title: "Pending Managers", value: pendingManagers },
    { title: "Total Bookings", value: totalBookings },
    { title: "Service Categories", value: totalCategories },
  ];

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">CaterPro Admin</h1>
            <p className="text-sm text-green-100">
              Platform Management
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/profile" className="hover:text-yellow-300">
              My Profile
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-[#d6a84f] px-4 py-2 font-semibold text-[#173d2b] hover:bg-[#e7bd69]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#b38b3d]">
            Admin Overview
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#173d2b]">
            Welcome, {user.name}
          </h2>

          <p className="mt-2 text-gray-600">
            Manage your CaterPro platform from one place.
          </p>
        </div>

        {/* Dashboard Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {stat.title}
              </p>

              <p className="mt-3 text-3xl font-bold text-[#173d2b]">
                {loadingStats ? "..." : stat.value}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Management Sections */}
        <div className="mt-12">
          <h3 className="mb-6 text-2xl font-bold text-[#173d2b]">
            Platform Management
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            {adminLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <h4 className="text-xl font-bold text-[#173d2b] group-hover:text-[#b38b3d]">
                  {item.title}
                </h4>

                <p className="mt-2 text-gray-600">
                  {item.description}
                </p>

                <p className="mt-5 font-semibold text-[#b38b3d]">
                  Manage Section →
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Admin Account */}
        <div className="mt-12 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#173d2b]">
            Admin Account Information
          </h3>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="mt-1 font-semibold text-[#b38b3d]">
                Administrator
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}