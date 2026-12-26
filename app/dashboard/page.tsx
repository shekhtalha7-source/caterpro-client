
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

// NEW: Booking status type from CaterPro backend
type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed";

// NEW: Booking structure matching backend booking fields
interface Booking {
  _id: string;
  packageName: string;
  guestCount: number;
  totalAmount: number;
  eventDate: string;
  eventLocation: {
    address: string;
    city: string;
    additionalDetails?: string;
  };
  status: BookingStatus;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  // NEW: Customer booking states
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");

  // Redirect based on role
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.role === "admin") {
      router.replace("/admin/dashboard");
    } else if (session.user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [isPending, session, router]);

  // NEW: Load logged-in customer's bookings
  useEffect(() => {
    if (isPending || session?.user.role !== "customer") return;

    let isMounted = true;

    const loadBookings = async () => {
      try {
        setBookingsLoading(true);
        setBookingError("");

        const data = await apiRequest<Booking[]>(
          "/bookings/my-bookings"
        );

        if (isMounted) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setBookingError(
            err instanceof Error
              ? err.message
              : "Failed to load your bookings"
          );
        }
      } finally {
        if (isMounted) {
          setBookingsLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      isMounted = false;
    };
  }, [isPending, session]);

  if (isPending || !session || session.user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading dashboard...
      </main>
    );
  }

  const user = session.user;

  // NEW: Calculate customer booking statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  // NEW: Show the five most recently created bookings
  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // NEW: Format booking status for display
  const getStatusLabel = (status: BookingStatus) => {
    const labels: Record<BookingStatus, string> = {
      pending: "Pending",
      confirmed: "Confirmed",
      rejected: "Rejected",
      preparation: "Preparation",
      in_progress: "In Progress",
      completed: "Completed",
    };

    return labels[status];
  };

  // NEW: Status colors
  const getStatusClass = (status: BookingStatus) => {
    const styles: Record<BookingStatus, string> = {
      pending: "bg-yellow-500/10 text-yellow-400",
      confirmed: "bg-blue-500/10 text-blue-400",
      rejected: "bg-red-500/10 text-red-400",
      preparation: "bg-purple-500/10 text-purple-400",
      in_progress: "bg-orange-500/10 text-orange-400",
      completed: "bg-green-500/10 text-green-400",
    };

    return styles[status];
  };

  // NEW: Safe date formatting
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // NEW: Currency formatting
  const formatAmount = (amount: number) => {
    return `৳${Number(amount).toLocaleString("en-BD")}`;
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
              onClick={async () => {
                await authClient.signOut();
                router.replace("/login");
                router.refresh();
              }}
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
            CUSTOMER DASHBOARD
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Welcome back, {user.name}!
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your catering bookings and explore delicious services.
          </p>
        </section>

        {/* UPDATED: Dynamic Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Total Bookings</p>
            <h2 className="mt-3 text-3xl font-bold text-[#D9B76E]">
              {bookingsLoading ? "..." : bookingError ? "—" : totalBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Pending Requests</p>
            <h2 className="mt-3 text-3xl font-bold text-yellow-400">
              {bookingsLoading ? "..." : bookingError ? "—" : pendingBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Completed Events</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {bookingsLoading ? "..." : bookingError ? "—" : completedBookings}
            </h2>
          </div>

        </section>

        {/* NEW: Recent Bookings */}
        <section className="mt-12">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">
              Recent Bookings
            </h2>

            <Link
              href="/bookings"
              className="text-sm font-semibold text-[#D9B76E] hover:underline"
            >
              View All Bookings →
            </Link>
          </div>

          {bookingError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {bookingError}
            </div>
          )}

          {bookingsLoading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-8 text-center text-gray-400">
              Loading your bookings...
            </div>
          ) : !bookingError && recentBookings.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-8 text-center">
              <h3 className="text-lg font-semibold">
                No bookings yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Explore our catering packages and make your first booking.
              </p>

              <Link
                href="/services"
                className="mt-5 inline-block rounded-lg bg-[#D9B76E] px-5 py-3 font-semibold text-[#071C16] hover:bg-[#E8C985]"
              >
                Explore Services
              </Link>
            </div>
          ) : !bookingError ? (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="rounded-2xl border border-white/10 bg-[#0D2920] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>
                      <h3 className="text-lg font-bold">
                        {booking.packageName}
                      </h3>

                      <p className="mt-2 text-sm text-gray-400">
                        Event Date: {formatDate(booking.eventDate)}
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Location: {booking.eventLocation?.city || "Not available"}
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Guests: {booking.guestCount}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                          booking.status
                        )}`}
                      >
                        {getStatusLabel(booking.status)}
                      </span>

                      <p className="mt-3 font-bold text-[#D9B76E]">
                        {formatAmount(booking.totalAmount)}
                      </p>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          ) : null}

        </section>

        {/* Quick Actions */}
        <section className="mt-12">

          <h2 className="mb-6 text-2xl font-bold">
            Quick Actions
          </h2>

          <div className="grid gap-6 md:grid-cols-2">

            <div className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-7">
              <h3 className="text-xl font-bold">
                Explore Catering Services
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Discover catering packages for weddings, corporate events and parties.
              </p>

              <Link
                href="/services"
                className="mt-6 inline-block rounded-lg bg-[#D9B76E] px-5 py-3 font-semibold text-[#071C16] hover:bg-[#E8C985]"
              >
                Explore Services
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-7">
              <h3 className="text-xl font-bold">
                My Bookings
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                View your booking requests and check event progress.
              </p>

              <Link
                href="/bookings"
                className="mt-6 inline-block rounded-lg border border-[#D9B76E] px-5 py-3 font-semibold text-[#D9B76E] hover:bg-[#D9B76E]/10"
              >
                View Bookings
              </Link>
            </div>

          </div>
        </section>

        {/* Account Information */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-[#0D2920] p-7">

          <h2 className="text-xl font-bold">
            Account Information
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-gray-400">Full Name</p>
              <p className="mt-2 font-semibold">{user.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Email Address</p>
              <p className="mt-2 break-all font-semibold">{user.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Account Role</p>
              <p className="mt-2 font-semibold text-[#D9B76E]">Customer</p>
            </div>

          </div>

          <Link
            href="/profile"
            className="mt-6 inline-block text-sm font-semibold text-[#D9B76E] hover:underline"
          >
            Manage Profile →
          </Link>

        </section>

      </div>

    </main>
  );
}
