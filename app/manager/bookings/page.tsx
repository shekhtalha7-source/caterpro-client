"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/app/context/AuthContext";

// NEW: Booking status types
type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled";

type StatusFilter = "all" | BookingStatus;

// NEW: Booking data structure
interface ManagerBooking {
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
  specialRequirements?: string;
  status: BookingStatus;
  createdAt: string;
  customer?: {
    name: string;
    email: string;
    phone?: string;
    address?: string;
  } | null;
}

export default function ManagerBookingsPage() {
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // NEW: Fetch manager bookings from backend
  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<ManagerBooking[]>(
        "/bookings/manager-bookings"
      );

      setBookings(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // NEW: Load bookings after authentication
  useEffect(() => {
    if (authLoading) return;

    if (!user || user.role !== "cateringManager") return;

    const timer = setTimeout(() => {
      void loadBookings();
    }, 0);

    return () => clearTimeout(timer);
  }, [user, authLoading, loadBookings]);

  // NEW: Filter bookings by status
  const filteredBookings = useMemo(() => {
    const filtered =
      statusFilter === "all"
        ? bookings
        : bookings.filter((booking) => booking.status === statusFilter);

    return [...filtered].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
  }, [bookings, statusFilter]);

  // NEW: Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // NEW: Format currency
  const formatAmount = (amount: number) => {
    return `৳${amount.toLocaleString("en-BD")}`;
  };

  // NEW: Status styling
  const getStatusStyle = (status: BookingStatus) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "preparation":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-purple-100 text-purple-800";
      case "completed":
        return "bg-emerald-100 text-emerald-800";
      case "cancelled":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // NEW: Status counts
  const getStatusCount = (status: BookingStatus) => {
    return bookings.filter((booking) => booking.status === status).length;
  };

  // Authentication checks
  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        Loading account...
      </div>
    );
  }

  if (!user || user.role !== "cateringManager") {
    return (
      <div className="p-8 text-center text-red-600">
        You are not authorized to view this page.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Bookings
            </h1>
            <p className="mt-2 text-gray-600">
              View and track all your customer bookings.
            </p>
          </div>

          <button
            onClick={() => void loadBookings()}
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Booking Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {bookings.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pending</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-600">
              {getStatusCount("pending")}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Confirmed</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {getStatusCount("confirmed")}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Completed</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-600">
              {getStatusCount("completed")}
            </h2>
          </div>
        </div>

        {/* Status Filter */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Booking List
          </h2>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-12 text-center text-gray-500">
            Loading bookings...
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBookings.length === 0 && !error && (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No Bookings Found
            </h2>
            <p className="mt-2 text-gray-500">
              No bookings match your selected filter.
            </p>
          </div>
        )}

        {/* Booking Cards */}
        {!loading && filteredBookings.length > 0 && (
          <div className="space-y-6">
            {filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {booking.packageName}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Booking ID: {booking._id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                      booking.status
                    )}`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                </div>

                {/* Card Content */}
                <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">

                  {/* Customer Information */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Customer Information
                    </h4>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <strong>Name:</strong>{" "}
                        {booking.customer?.name || "Not available"}
                      </p>

                      <p>
                        <strong>Email:</strong>{" "}
                        {booking.customer?.email || "Not available"}
                      </p>

                      <p>
                        <strong>Phone:</strong>{" "}
                        {booking.customer?.phone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {/* Event Information */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Event Information
                    </h4>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <strong>Date:</strong>{" "}
                        {formatDate(booking.eventDate)}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {booking.eventLocation.address},{" "}
                        {booking.eventLocation.city}
                      </p>

                      <p>
                        <strong>Guests:</strong> {booking.guestCount}
                      </p>
                    </div>
                  </div>

                  {/* Price Information */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Price Information
                    </h4>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <strong>Price per person:</strong>{" "}
                        {formatAmount(booking.pricePerPerson)}
                      </p>

                      <p>
                        <strong>Total amount:</strong>{" "}
                        <span className="font-bold text-gray-900">
                          {formatAmount(booking.totalAmount)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Special Requirements */}
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Special Requirements
                    </h4>

                    <p className="text-sm text-gray-600">
                      {booking.specialRequirements ||
                        "No special requirements."}
                    </p>
                  </div>
                </div>

                {/* Additional Event Location Details */}
                {booking.eventLocation.additionalDetails && (
                  <div className="border-t border-gray-100 px-6 py-4">
                    <p className="text-sm text-gray-600">
                      <strong>Additional Location Details:</strong>{" "}
                      {booking.eventLocation.additionalDetails}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}