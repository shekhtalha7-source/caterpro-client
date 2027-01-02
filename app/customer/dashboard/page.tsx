
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

// Booking status type
type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed";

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
interface Payment {
  bookingId: string;
  status: "pending" | "paid" | "failed" | "refunded";
}

interface Review {
  bookingId: string;
}

export default function CustomerDashboardPage() {
  const router = useRouter();

  // UPDATED: Custom JWT AuthContext
  const { user, loading, logout } = useAuth();

  // Booking states
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");

  // Payment and review states
const [payments, setPayments] = useState<Payment[]>([]);
const [reviews, setReviews] = useState<Review[]>([]);
const [reviewRatings, setReviewRatings] = useState<Record<string, number>>({});
const [reviewComments, setReviewComments] = useState<Record<string, string>>({});
const [submittingReviewId, setSubmittingReviewId] = useState<string | null>(null);
const [reviewError, setReviewError] = useState("");

  // UPDATED: Role-based redirect
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
    } else if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [loading, user, router]);

  // UPDATED: Load customer's own bookings
  useEffect(() => {
    if (loading || user?.role !== "customer") return;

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
              : "Failed to load bookings"
          );
        }
      } finally {
        if (isMounted) {
          setBookingsLoading(false);
        }
      }
    };

    void loadBookings();

    return () => {
      isMounted = false;
    };
  }, [loading, user?.role]);

  // Load customer's payments and submitted reviews
useEffect(() => {
  if (loading || user?.role !== "customer") return;

  let isMounted = true;

  const loadPaymentAndReviews = async () => {
    const [paymentResult, reviewResult] = await Promise.allSettled([
      apiRequest<Payment[]>("/payments/my-payments"),
      apiRequest<Review[]>("/reviews/my-reviews"),
    ]);

    if (!isMounted) return;

    if (paymentResult.status === "fulfilled") {
      setPayments(
        Array.isArray(paymentResult.value) ? paymentResult.value : []
      );
    } else {
      console.error("Failed to load payments:", paymentResult.reason);
    }

    if (reviewResult.status === "fulfilled") {
      setReviews(
        Array.isArray(reviewResult.value) ? reviewResult.value : []
      );
    } else {
      console.error("Failed to load reviews:", reviewResult.reason);
    }
  };

  void loadPaymentAndReviews();

  return () => {
    isMounted = false;
  };
}, [loading, user?.role]);

  // Loading and redirect screen
  if (loading || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading dashboard...
      </main>
    );
  }

  // Current customer
  const currentUser = user;

  // Dynamic statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  // Latest five bookings
  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // Status labels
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

  // Status colors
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

  // Date formatting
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

  // Currency formatting
  const formatAmount = (amount: number) => {
    return `৳${Number(amount).toLocaleString("en-BD")}`;
  };
// SubmitReview function
  const handleSubmitReview = async (bookingId: string) => {
  const rating = reviewRatings[bookingId] || 0;
  const comment = (reviewComments[bookingId] || "").trim();

  if (rating < 1 || rating > 5) {
    setReviewError("Please select a rating from 1 to 5 stars.");
    return;
  }

  if (!comment) {
    setReviewError("Please write your review.");
    return;
  }

  if (comment.length > 1000) {
    setReviewError("Review comment cannot exceed 1000 characters.");
    return;
  }

  try {
    setSubmittingReviewId(bookingId);
    setReviewError("");

    await apiRequest("/reviews", {
      method: "POST",
      body: JSON.stringify({
        bookingId,
        rating,
        comment,
      }),
    });

    // Mark this booking as reviewed
    setReviews((previous) => [...previous, { bookingId }]);

    setReviewRatings((previous) => ({
      ...previous,
      [bookingId]: 0,
    }));

    setReviewComments((previous) => ({
      ...previous,
      [bookingId]: "",
    }));
  } catch (error) {
    setReviewError(
      error instanceof Error
        ? error.message
        : "Failed to submit review."
    );
  } finally {
    setSubmittingReviewId(null);
  }
};

  // UPDATED: Custom JWT logout
  const handleLogout = async () => {
    await logout();
    router.replace("/login");
    router.refresh();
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

            <Link
              href="/customer/profile"
              className="text-sm hover:text-[#D9B76E]"
            >
              My Profile
            </Link>

            {/* UPDATED: Custom JWT Logout */}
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
            CUSTOMER DASHBOARD
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Welcome back, {currentUser.name}!
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your catering bookings and explore delicious services.
          </p>
        </section>

        {/* Dynamic Statistics */}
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

        {/* Recent Bookings */}
        <section className="mt-12">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">
              Recent Bookings
            </h2>

            <Link
              href="/customer/bookings"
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


                    ---------------

                    {/* Review Section */}
{(() => {
  const payment = payments.find(
    (item) => item.bookingId === booking._id
  );

  const alreadyReviewed = reviews.some(
    (review) => review.bookingId === booking._id
  );

  const canReview =
    booking.status === "completed" &&
    payment?.status === "paid";

  if (!canReview) return null;

  if (alreadyReviewed) {
    return (
      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="font-semibold text-green-400">
          ✓ Review Submitted
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 border-t border-white/10 pt-5">
      <h4 className="text-lg font-bold text-[#D9B76E]">
        Write Your Review
      </h4>

      <p className="mt-2 text-sm text-gray-400">
        Share your experience with this catering package.
      </p>

      {/* Star Rating */}
      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-gray-300">
          Rating
        </p>

        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() =>
                setReviewRatings((previous) => ({
                  ...previous,
                  [booking._id]: star,
                }))
              }
              aria-label={`Rate ${star} out of 5 stars`}
              className={`text-3xl transition ${
                star <= (reviewRatings[booking._id] || 0)
                  ? "text-[#D9B76E]"
                  : "text-gray-600"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      {/* Comment */}
      <div className="mt-4">
        <label
          htmlFor={`review-${booking._id}`}
          className="mb-2 block text-sm font-medium text-gray-300"
        >
          Your Comment
        </label>

        <textarea
          id={`review-${booking._id}`}
          value={reviewComments[booking._id] || ""}
          onChange={(event) =>
            setReviewComments((previous) => ({
              ...previous,
              [booking._id]: event.target.value,
            }))
          }
          placeholder="Share your experience..."
          maxLength={1000}
          rows={4}
          className="w-full rounded-xl border border-white/10 bg-[#071C16] p-4 text-white outline-none focus:border-[#D9B76E]"
        />

        <p className="mt-1 text-right text-xs text-gray-500">
          {(reviewComments[booking._id] || "").length}/1000
        </p>
      </div>

      {reviewError && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {reviewError}
        </p>
      )}

      <button
        type="button"
        onClick={() => handleSubmitReview(booking._id)}
        disabled={submittingReviewId === booking._id}
        className="mt-4 rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submittingReviewId === booking._id
          ? "Submitting..."
          : "Submit Review"}
      </button>
    </div>
  );
})()}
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

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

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
                href="/customer/bookings"
                className="mt-6 inline-block rounded-lg border border-[#D9B76E] px-5 py-3 font-semibold text-[#D9B76E] hover:bg-[#D9B76E]/10"
              >
                View Bookings
              </Link>

            </div>

          </div>
          {/* AI Intri */}
          <div className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-7">
  <h3 className="text-xl font-bold">
    AI Catering Assistant ✨
  </h3>

  <p className="mt-3 text-sm leading-6 text-gray-400">
    Get AI-powered catering suggestions based on your
    event, guest count, budget and food preferences.
  </p>

  <Link
    href="/customer/ai-assistant"
    className="mt-6 inline-block rounded-lg bg-[#D9B76E] px-5 py-3 font-semibold text-[#071C16] hover:bg-[#E8C985]"
  >
    Ask AI Assistant
  </Link>
</div>
        </section>
{/* NEW: My Payments */}
<div className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-7">

  <h3 className="text-xl font-bold">
    My Payments
  </h3>

  <p className="mt-3 text-sm leading-6 text-gray-400">
    View your payment history and securely pay for completed bookings through Stripe.
  </p>

  <Link
    href="/customer/payments"
    className="mt-6 inline-block rounded-lg border border-[#D9B76E] px-5 py-3 font-semibold text-[#D9B76E] hover:bg-[#D9B76E]/10"
  >
    View Payments
  </Link>

</div>
        {/* Account Information */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-[#0D2920] p-7">

          <h2 className="text-xl font-bold">
            Account Information
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-gray-400">Full Name</p>
              <p className="mt-2 font-semibold">{currentUser.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Email Address</p>
              <p className="mt-2 break-all font-semibold">{currentUser.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Account Role</p>
              <p className="mt-2 font-semibold text-[#D9B76E]">
                Customer
              </p>
            </div>

          </div>

          <Link
            href="/customer/profile"
            className="mt-6 inline-block text-sm font-semibold text-[#D9B76E] hover:underline"
          >
            Manage Profile →
          </Link>

        </section>

      </div>
    </main>
  );
}
