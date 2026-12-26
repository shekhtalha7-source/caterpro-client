
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

interface CustomerBooking {
  _id: string;
  packageName: string;
  guestCount: number;
  totalAmount: number;
  eventDate: string;
  status: string;
  eventLocation?: {
    address?: string;
    city?: string;
  };
}

interface CustomerPayment {
  _id: string;
  bookingId: string | { _id: string };
  amount: number;
  currency: string;
  status: string;
}

function getArray<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    for (const key of keys) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }

  return [];
}

function getBookingId(payment: CustomerPayment): string {
  return typeof payment.bookingId === "string"
    ? payment.bookingId
    : payment.bookingId?._id || "";
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatAmount(amount: number): string {
  return `৳${(Number(amount) || 0).toLocaleString("en-BD")}`;
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase();

  const styles: Record<string, string> = {
    paid: "bg-green-50 text-green-700 ring-green-200",
    completed: "bg-green-50 text-green-700 ring-green-200",
    pending: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    failed: "bg-red-50 text-red-700 ring-red-200",
    refunded: "bg-purple-50 text-purple-700 ring-purple-200",
    confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    cancelled: "bg-gray-100 text-gray-600 ring-gray-200",
  };

  const label = normalized
    ? normalized.replace("_", " ")
    : "unpaid";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        styles[normalized] || "bg-gray-100 text-gray-600 ring-gray-200"
      }`}
    >
      {label}
    </span>
  );
}

export default function CustomerPaymentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [payments, setPayments] = useState<CustomerPayment[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingBookingId, setPayingBookingId] = useState("");

  // Load customer bookings and payment history
  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResponse, paymentResponse] = await Promise.all([
        apiRequest<unknown>("/bookings/my-bookings"),
        apiRequest<unknown>("/payments/my-payments"),
      ]);

      const bookingList = getArray<CustomerBooking>(
        bookingResponse,
        ["bookings", "result", "data"]
      );

      const paymentList = getArray<CustomerPayment>(
        paymentResponse,
        ["payments", "result", "data"]
      );

      setBookings(bookingList);
      setPayments(paymentList);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your payment information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Authentication and role check
  useEffect(() => {
    if (authLoading) return;

    const timer = setTimeout(() => {
      if (!user) {
        router.replace("/login");
        return;
      }

      if (user.role !== "customer") {
        router.replace("/");
        return;
      }

      void loadPayments();
    }, 0);

    return () => clearTimeout(timer);
  }, [user, authLoading, router, loadPayments]);

  // Find payment belonging to a booking
  const findPayment = (bookingId: string) =>
    payments.find(
      (payment) => getBookingId(payment) === bookingId
    );

  // Initiate Stripe Checkout
  const handlePayNow = async (bookingId: string) => {
    try {
      setPayingBookingId(bookingId);
      setError("");

      const response = await apiRequest<unknown>(
        "/payments/initiate",
        {
          method: "POST",
          body: { bookingId },
        }
      );

      if (!response || typeof response !== "object") {
        throw new Error("Invalid payment response from server.");
      }

      const result = response as Record<string, unknown>;

      const redirectUrl =
        result.redirectUrl ||
        result.checkoutUrl ||
        result.paymentUrl ||
        result.url;

      if (
        typeof redirectUrl !== "string" ||
        !redirectUrl.startsWith("https://")
      ) {
        throw new Error("Stripe Checkout URL was not received.");
      }

      window.location.href = redirectUrl;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );

      setPayingBookingId("");
    }
  };

  // Summary information
  const totalBookings = bookings.length;

  const paidPayments = payments.filter(
    (payment) => payment.status === "paid"
  ).length;

  const totalPaid = payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  // Loading screen
  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-9 w-56 rounded bg-gray-200" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-28 rounded-xl bg-white" />
            ))}
          </div>
          <div className="h-56 rounded-xl bg-white" />
          <div className="h-56 rounded-xl bg-white" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
              Customer Account
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              My Payments
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your booking payments securely and easily.
            </p>
          </div>

          <button
            onClick={() => void loadPayments()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100"
          >
            <span>↻</span>
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span className="text-lg">⚠</span>
            <p>{error}</p>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Bookings
              </p>
              <span className="rounded-lg bg-blue-50 p-2 text-xl">
                📋
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold text-gray-900">
              {totalBookings}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Your total bookings
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Successful Payments
              </p>
              <span className="rounded-lg bg-green-50 p-2 text-xl">
                ✓
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold text-green-700">
              {paidPayments}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Payments confirmed
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Paid
              </p>
              <span className="rounded-lg bg-purple-50 p-2 text-xl">
                ৳
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold text-gray-900">
              {formatAmount(totalPaid)}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Successfully paid amount
            </p>
          </div>
        </div>

        {/* Booking List */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Booking Payment Details
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Check your booking status and payment information.
            </p>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mb-4 text-5xl">📦</div>

            <h3 className="text-xl font-bold text-gray-900">
              No bookings yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
              Your bookings and payment information will appear here
              once you book a catering package.
            </p>

            <Link
              href="/services"
              className="mt-6 inline-flex rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Explore Catering Packages
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const payment = findPayment(booking._id);

              const isPaid = payment?.status === "paid";
              const isRefunded = payment?.status === "refunded";

              const canPay =
                booking.status === "completed" &&
                !isPaid &&
                !isRefunded;

              return (
                <article
                  key={booking._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:px-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900 sm:text-xl">
                          {booking.packageName}
                        </h3>

                        <StatusBadge status={booking.status} />
                      </div>

                      <p className="mt-2 text-xs text-gray-400">
                        Booking ID: {booking._id}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                        Booking Amount
                      </p>

                      <p className="mt-1 text-2xl font-bold text-gray-900">
                        {formatAmount(booking.totalAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7">
                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-blue-50 p-2 text-lg">
                        📅
                      </span>
                      <div>
                        <p className="text-xs text-gray-400">Event Date</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {formatDate(booking.eventDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-orange-50 p-2 text-lg">
                        👥
                      </span>
                      <div>
                        <p className="text-xs text-gray-400">Guests</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {booking.guestCount} Guests
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-green-50 p-2 text-lg">
                        📍
                      </span>
                      <div>
                        <p className="text-xs text-gray-400">Event Location</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {booking.eventLocation?.address || "Address unavailable"}
                          {booking.eventLocation?.city
                            ? `, ${booking.eventLocation.city}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-purple-50 p-2 text-lg">
                        💳
                      </span>
                      <div>
                        <p className="text-xs text-gray-400">
                          Payment Status
                        </p>
                        <div className="mt-1">
                          <StatusBadge
                            status={payment?.status || "unpaid"}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-7">
                    <div className="text-sm">
                      {isPaid ? (
                        <p className="font-medium text-green-700">
                          ✓ Your payment has been confirmed.
                        </p>
                      ) : isRefunded ? (
                        <p className="font-medium text-purple-700">
                          Your payment has been refunded.
                        </p>
                      ) : booking.status !== "completed" ? (
                        <p className="text-gray-500">
                          Payment is available after booking completion.
                        </p>
                      ) : (
                        <p className="text-gray-500">
                          Your booking is ready for payment.
                        </p>
                      )}
                    </div>

                    {canPay && (
                      <button
                        onClick={() => void handlePayNow(booking._id)}
                        disabled={payingBookingId !== ""}
                        className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {payingBookingId === booking._id
                          ? "Connecting..."
                          : "Pay Now →"}
                      </button>
                    )}

                    {isPaid && (
                      <span className="text-sm font-semibold text-green-700">
                        Payment Complete ✓
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Security note */}
        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="flex items-start gap-3">
            <span className="text-xl">🔒</span>
            <div>
              <h3 className="text-sm font-semibold text-blue-900">
                Secure Payments
              </h3>
              <p className="mt-1 text-xs leading-5 text-blue-800">
                Payments are processed securely through Stripe.
                CaterPro verifies your payment with the payment provider
                before confirming its status.
              </p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
