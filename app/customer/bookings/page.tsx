
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

// Booking status
type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled";

// Booking interface
interface Booking {
  _id: string;
  packageName: string;
  pricePerPerson: number;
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

// Payment interface
interface Payment {
  _id: string;
  bookingId: string | { _id: string };
  amount: number;
  status: "pending" | "paid" | "failed" | "refunded";
  gateway?: string;
}

// API response types
interface BookingListResponse {
  bookings?: Booking[];
  result?: Booking[];
}

interface PaymentListResponse {
  payments?: Payment[];
  result?: Payment[];
}

interface InitiatePaymentResponse {
  redirectUrl?: string;
  checkoutUrl?: string;
  url?: string;
}

// Extract booking list
const getBookingList = (
  data: Booking[] | BookingListResponse
): Booking[] => {
  if (Array.isArray(data)) return data;

  return data.bookings || data.result || [];
};

// Extract payment list
const getPaymentList = (
  data: Payment[] | PaymentListResponse
): Payment[] => {
  if (Array.isArray(data)) return data;

  return data.payments || data.result || [];
};

// Get booking ID from payment
const getPaymentBookingId = (payment: Payment): string => {
  if (typeof payment.bookingId === "string") {
    return payment.bookingId;
  }

  return payment.bookingId?._id || "";
};

export default function CustomerBookingsPage() {
  const router = useRouter();

  const { user, loading } = useAuth();

  // Booking states
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");

  // NEW: Payment states
  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState("");

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  // Status filter
  const [activeFilter, setActiveFilter] = useState("all");

  // Load customer bookings
  const loadBookings = useCallback(async () => {
    try {
      setBookingsLoading(true);
      setBookingError("");

      const data = await apiRequest<
        Booking[] | BookingListResponse
      >("/bookings/my-bookings");

      setBookings(getBookingList(data));
    } catch (error) {
      setBookingError(
        error instanceof Error
          ? error.message
          : "Failed to load bookings."
      );
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  // NEW: Load customer payments
  const loadPayments = useCallback(async () => {
    try {
      setPaymentLoading(true);
      setPaymentError("");

      const data = await apiRequest<
        Payment[] | PaymentListResponse
      >("/payments/my-payments");

      setPayments(getPaymentList(data));
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Failed to load payment information."
      );
    } finally {
      setPaymentLoading(false);
    }
  }, []);

  // Authentication check
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
      return;
    }

    if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [loading, user, router]);

  // Load bookings and payments after authentication
  useEffect(() => {
    if (loading || user?.role !== "customer") return;

    let isCancelled = false;

    const fetchData = async () => {
      await Promise.resolve();

      if (isCancelled) return;

      await Promise.all([
        loadBookings(),
        loadPayments(),
      ]);
    };

    void fetchData();

    return () => {
      isCancelled = true;
    };
  }, [loading, user?.role, loadBookings, loadPayments]);

  // Retry
  const handleRetry = () => {
    void Promise.all([
      loadBookings(),
      loadPayments(),
    ]);
  };

  // NEW: Find payment for a booking
  const getBookingPayment = (bookingId: string) => {
    return payments.find(
      (payment) => getPaymentBookingId(payment) === bookingId
    );
  };

  // NEW: Initiate Stripe payment
  const handlePayment = async (booking: Booking) => {
    if (booking.status !== "completed") {
      return;
    }

    const existingPayment = getBookingPayment(booking._id);

    if (existingPayment?.status === "paid") {
      return;
    }

    try {
      setPayingId(booking._id);
      setPaymentError("");

      const result = await apiRequest<InitiatePaymentResponse>(
        "/payments/initiate",
        {
          method: "POST",
          body: {
            bookingId: booking._id,
          },
        }
      );

      const checkoutUrl =
        result.redirectUrl ||
        result.checkoutUrl ||
        result.url;

      if (!checkoutUrl) {
        throw new Error(
          "Stripe Checkout URL was not returned by the server."
        );
      }

      // Redirect customer to Stripe Checkout
      window.location.assign(checkoutUrl);
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Unable to initiate payment."
      );

      setPayingId(null);
    }
  };

  // Cancel booking
  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      });

      await loadBookings();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Status labels
  const getStatusLabel = (status: BookingStatus) => {
    const labels: Record<BookingStatus, string> = {
      pending: "Pending",
      confirmed: "Confirmed",
      rejected: "Rejected",
      preparation: "Preparation",
      in_progress: "In Progress",
      completed: "Completed",
      cancelled: "Cancelled",
    };

    return labels[status];
  };

  // Status colors
  const getStatusClass = (status: BookingStatus) => {
    const styles: Record<BookingStatus, string> = {
      pending: "bg-yellow-500/10 text-yellow-400",
      confirmed: "bg-blue-500/10 text-blue-400",
      rejected: "bg-red-500/10 text-red-400",
      preparation: "bg-purple-500/10 text-purple-400",
      in_progress: "bg-orange-500/10 text-orange-400",
      completed: "bg-green-500/10 text-green-400",
      cancelled: "bg-gray-500/10 text-gray-400",
    };

    return styles[status];
  };

  // Format date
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

  // Format amount
  const formatAmount = (amount: number) => {
    return `৳${Number(amount).toLocaleString("en-BD")}`;
  };

  // Filter bookings
  const filteredBookings =
    activeFilter === "all"
      ? bookings
      : bookings.filter(
          (booking) => booking.status === activeFilter
        );

  // Statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  // Loading screen
  if (loading || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading bookings...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#071C16] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D2920] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-bold text-[#D9B76E]"
          >
            CaterPro.
          </Link>

          <div className="flex items-center gap-5">
            <Link
              href="/customer/dashboard"
              className="text-sm text-gray-300 hover:text-[#D9B76E]"
            >
              Dashboard
            </Link>

            <Link
              href="/customer/profile"
              className="text-sm text-gray-300 hover:text-[#D9B76E]"
            >
              My Profile
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Page Heading */}
        <section className="mb-10">
          <p className="text-sm tracking-widest text-[#D9B76E]">
            CUSTOMER PANEL
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            My Bookings
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your catering bookings and track your event progress.
          </p>
        </section>

        {/* Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Total Bookings</p>
            <h2 className="mt-3 text-3xl font-bold text-[#D9B76E]">
              {bookingsLoading ? "..." : totalBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Pending</p>
            <h2 className="mt-3 text-3xl font-bold text-yellow-400">
              {bookingsLoading ? "..." : pendingBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Confirmed</p>
            <h2 className="mt-3 text-3xl font-bold text-blue-400">
              {bookingsLoading ? "..." : confirmedBookings}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Completed</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {bookingsLoading ? "..." : completedBookings}
            </h2>
          </div>
        </section>

        {/* Booking List */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">
              All Bookings
            </h2>

            <Link
              href="/services"
              className="rounded-lg bg-[#D9B76E] px-5 py-3 text-sm font-bold text-[#071C16] hover:bg-[#E8C985]"
            >
              + New Booking
            </Link>
          </div>

          {/* Filters */}
          <div className="mb-6 flex flex-wrap gap-3">
            {[
              { label: "All", value: "all" },
              { label: "Pending", value: "pending" },
              { label: "Confirmed", value: "confirmed" },
              { label: "Completed", value: "completed" },
              { label: "Rejected", value: "rejected" },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.value
                    ? "bg-[#D9B76E] text-[#071C16]"
                    : "border border-white/10 bg-[#0D2920] text-gray-300 hover:border-[#D9B76E]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Booking Error */}
          {bookingError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {bookingError}

              <button
                type="button"
                onClick={handleRetry}
                className="ml-3 font-semibold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Payment Error */}
          {paymentError && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {paymentError}
            </div>
          )}

          {/* Loading */}
          {bookingsLoading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-10 text-center text-gray-400">
              Loading your bookings...
            </div>
          ) : !bookingError && filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-10 text-center">
              <h3 className="text-xl font-bold">
                No Bookings Found
              </h3>

              <p className="mt-3 text-sm text-gray-400">
                {bookings.length === 0
                  ? "You have not made any bookings yet."
                  : "No bookings found for this status."}
              </p>

              {bookings.length === 0 && (
                <Link
                  href="/services"
                  className="mt-6 inline-block rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16]"
                >
                  Explore Services
                </Link>
              )}
            </div>
          ) : !bookingError ? (
            <div className="space-y-5">
              {filteredBookings.map((booking) => {
                const payment = getBookingPayment(booking._id);

                const isPaid = payment?.status === "paid";

                const canPay =
                  booking.status === "completed" &&
                  !isPaid &&
                  !paymentLoading;

                return (
                  <div
                    key={booking._id}
                    className="rounded-2xl border border-white/10 bg-[#0D2920] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-5">
                      <div>
                        <h3 className="text-xl font-bold">
                          {booking.packageName}
                        </h3>

                        <p className="mt-3 text-sm text-gray-400">
                          Booking ID: {booking._id}
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                          Event Date: {formatDate(booking.eventDate)}
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                          Location:{" "}
                          {booking.eventLocation?.address || "Not available"},{" "}
                          {booking.eventLocation?.city || ""}
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                          Guests: {booking.guestCount}
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                          Booking Date: {formatDate(booking.createdAt)}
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

                        <p className="mt-4 text-sm text-gray-400">
                          Total Amount
                        </p>

                        <p className="mt-1 text-2xl font-bold text-[#D9B76E]">
                          {formatAmount(booking.totalAmount)}
                        </p>

                        {/* NEW: Payment status */}
                        {booking.status === "completed" && (
                          <div className="mt-4">
                            {paymentLoading ? (
                              <p className="text-sm text-gray-400">
                                Checking payment...
                              </p>
                            ) : isPaid ? (
                              <span className="inline-block rounded-lg bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
                                ✓ Paid
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={!canPay || payingId === booking._id}
                                  onClick={() => void handlePayment(booking)}
                                  className="rounded-lg bg-[#D9B76E] px-5 py-3 text-sm font-bold text-[#071C16] hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {payingId === booking._id
                                    ? "Redirecting to Stripe..."
                                    : "Pay Now"}
                                </button>

                                {payment?.status === "failed" && (
                                  <p className="mt-2 text-xs text-red-400">
                                    Previous payment failed. You can retry.
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        )}

                        {/* Payment information for other statuses */}
                        {booking.status !== "completed" && (
                          <p className="mt-3 text-xs text-gray-500">
                            Payment available after event completion.
                          </p>
                        )}

                        {/* Cancel only pending bookings */}
                        {booking.status === "pending" && (
                          <button
                            type="button"
                            disabled={cancellingId === booking._id}
                            onClick={() =>
                              void handleCancelBooking(booking._id)
                            }
                            className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                          >
                            {cancellingId === booking._id
                              ? "Cancelling..."
                              : "Cancel Booking"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* Payment loading notice */}
          {paymentLoading && !bookingsLoading && (
            <p className="mt-4 text-center text-xs text-gray-500">
              Loading payment information...
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
