"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

// NEW: Booking status type
type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled";

// NEW: Minimal booking information needed for dashboard
interface ManagerBooking {
  _id: string;
  status: BookingStatus;
}

// NEW: Dashboard statistics
interface DashboardStats {
  totalPackages: number;
  newRequests: number;
  confirmedBookings: number;
  completedEvents: number;
}

const initialStats: DashboardStats = {
  totalPackages: 0,
  newRequests: 0,
  confirmedBookings: 0,
  completedEvents: 0,
};

export default function ManagerDashboard() {
  const router = useRouter();

  const { user, loading: authLoading, logout } = useAuth();

  // NEW: Dashboard state
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // NEW: Load real statistics from backend
  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // UPDATED: Fetch manager packages and bookings together
      const [packages, bookings] = await Promise.all([
        apiRequest<unknown[]>("/packages/manager"),
        apiRequest<ManagerBooking[]>("/bookings/manager-bookings"),
      ]);

      // NEW: Calculate statistics
      setStats({
        totalPackages: packages.length,

        newRequests: bookings.filter(
          (booking) => booking.status === "pending"
        ).length,

        confirmedBookings: bookings.filter(
          (booking) => booking.status === "confirmed"
        ).length,

        completedEvents: bookings.filter(
          (booking) => booking.status === "completed"
        ).length,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // NEW: Load dashboard after authentication
  useEffect(() => {
    if (authLoading) return;

    if (!user || user.role !== "cateringManager") return;

    const timer = setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => clearTimeout(timer);
  }, [authLoading, user, loadDashboard]);

  // UPDATED: Role-based access check
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
    } else if (user.role === "customer") {
      router.replace("/dashboard");
    }
  }, [authLoading, user, router]);

  // UPDATED: Authentication check
  if (authLoading || !user || user.role !== "cateringManager") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading manager dashboard...
      </main>
    );
  }

  // UPDATED: Logout using custom backend JWT
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <main className="min-h-screen bg-[#071C16] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D2920] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-[#D9B76E]">
            CaterPro.
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/profile" className="text-sm hover:text-[#D9B76E]">
              My Profile
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/20"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome */}
        <section className="mb-10">
          <p className="text-sm tracking-widest text-[#D9B76E]">
            CATERING MANAGER PANEL
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Welcome, {user.name}!
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your catering business and customer events.
          </p>
        </section>

        {/* NEW: Dashboard error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* UPDATED: Real Dashboard Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Total Packages</p>
            <h2 className="mt-3 text-3xl font-bold text-[#D9B76E]">
              {loading ? "..." : stats.totalPackages}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">New Requests</p>
            <h2 className="mt-3 text-3xl font-bold text-yellow-400">
              {loading ? "..." : stats.newRequests}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Confirmed Bookings</p>
            <h2 className="mt-3 text-3xl font-bold text-blue-400">
              {loading ? "..." : stats.confirmedBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Completed Events</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {loading ? "..." : stats.completedEvents}
            </h2>
          </div>
        </section>

        {/* NEW: Refresh Dashboard */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="rounded-lg border border-white/20 px-4 py-2 text-sm text-gray-300 transition hover:border-[#D9B76E] hover:text-[#D9B76E] disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Statistics"}
          </button>
        </div>

        {/* Management Sections */}
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">
            Business Management
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/manager/packages"
              className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]"
            >
              <h3 className="text-xl font-bold">Manage Packages</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Create, edit and manage catering packages.
              </p>
              <p className="mt-5 font-semibold text-[#D9B76E]">
                Open Packages →
              </p>
            </Link>

            <Link
              href="/manager/menus"
              className="rounded-2xl border border-white/10 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]"
            >
              <h3 className="text-xl font-bold">Manage Menus</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Organize food menus and menu items.
              </p>
              <p className="mt-5 font-semibold text-[#D9B76E]">
                Open Menus →
              </p>
            </Link>

            <Link
              href="/manager/requests"
              className="rounded-2xl border border-white/10 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]"
            >
              <h3 className="text-xl font-bold">Booking Requests</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Review and respond to customer requests.
              </p>
              <p className="mt-5 font-semibold text-[#D9B76E]">
                View Requests →
              </p>
            </Link>

            <Link
              href="/manager/bookings"
              className="rounded-2xl border border-white/10 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]"
            >
              <h3 className="text-xl font-bold">Confirmed Bookings</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Manage approved customer bookings.
              </p>
              <p className="mt-5 font-semibold text-[#D9B76E]">
                View Bookings →
              </p>
            </Link>

            <Link
              href="/manager/events"
              className="rounded-2xl border border-white/10 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]"
            >
              <h3 className="text-xl font-bold">Event Management</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Track event progress and completion.
              </p>
              <p className="mt-5 font-semibold text-[#D9B76E]">
                Manage Events →
              </p>
            </Link>
          </div>
        </section>

        {/* Account Information */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-[#0D2920] p-7">
          <h2 className="text-xl font-bold">Account Information</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-400">Manager Name</p>
              <p className="mt-2 font-semibold">{user.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Email Address</p>
              <p className="mt-2 break-all font-semibold">{user.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Account Role</p>
              <p className="mt-2 font-semibold text-[#D9B76E]">
                Catering Manager
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}