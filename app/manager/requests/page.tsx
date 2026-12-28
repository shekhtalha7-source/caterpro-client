
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/app/context/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled";

interface ManagerBooking {
  _id: string;
  customerId: string;
  managerId: string;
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

export default function ManagerRequestsPage() {
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Confirmation dialog: selected booking + intended action
  const [confirmDialog, setConfirmDialog] = useState<{
    bookingId: string;
    status: "confirmed" | "rejected";
  } | null>(null);
  const [confirmFailed, setConfirmFailed] = useState(false);

  // UPDATED: Load manager bookings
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
        err instanceof Error
          ? err.message
          : "Failed to load booking requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load bookings after authentication
  useEffect(() => {
    if (authLoading) return;

    if (!user || user.role !== "cateringManager") return;

    const timer = setTimeout(() => {
      void loadBookings();
    }, 0);

    return () => clearTimeout(timer);
  }, [user, authLoading, loadBookings]);

  // Accept or Reject booking (called only after the dialog is confirmed)
  const handleStatusUpdate = async (
    bookingId: string,
    status: "confirmed" | "rejected"
  ): Promise<boolean> => {
    try {
      setUpdatingId(bookingId);
      setError("");

      await apiRequest<ManagerBooking>(
        `/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          body: { status },
        }
      );

      await loadBookings();
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update booking."
      );
      return false;
    } finally {
      setUpdatingId(null);
    }
  };

  // Runs when the manager clicks "Confirm Accept" / "Confirm Reject"
  const handleConfirm = async () => {
    if (!confirmDialog || updatingId) return;

    const succeeded = await handleStatusUpdate(
      confirmDialog.bookingId,
      confirmDialog.status
    );

    if (succeeded) {
      // Close only after a successful API response
      setConfirmFailed(false);
      setConfirmDialog(null);
    } else {
      // Keep the dialog open so the manager can retry
      setConfirmFailed(true);
    }
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Format currency
  const formatAmount = (amount: number) => {
    return `৳${amount.toLocaleString("en-BD")}`;
  };

  // Status colors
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

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Booking Requests
            </h1>

            <p className="mt-2 text-gray-600">
              Manage and respond to your customers  booking requests.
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

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Requests</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {bookings.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pending Requests</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-600">
              {bookings.filter((booking) => booking.status === "pending").length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Confirmed Bookings</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {bookings.filter((booking) => booking.status === "confirmed").length}
            </h2>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center text-gray-500">
            Loading booking requests...
          </div>
        )}

        {/* Empty State */}
        {!loading && bookings.length === 0 && !error && (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No Booking Requests
            </h2>

            <p className="mt-2 text-gray-500">
              You don not have any booking requests yet.
            </p>
          </div>
        )}

        {/* Booking List */}
        {!loading && bookings.length > 0 && (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Booking Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {booking.packageName}
                    </h2>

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

                <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">

                  {/* Customer Information */}
                  <div>
                    <h3 className="mb-3 font-semibold text-gray-800">
                      Customer Information
                    </h3>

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

                      <p>
                        <strong>Address:</strong>{" "}
                        {booking.customer?.address || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {/* Event Information */}
                  <div>
                    <h3 className="mb-3 font-semibold text-gray-800">
                      Event Information
                    </h3>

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

                      {booking.eventLocation.additionalDetails && (
                        <p>
                          <strong>Details:</strong>{" "}
                          {booking.eventLocation.additionalDetails}
                        </p>
                      )}

                      <p>
                        <strong>Guests:</strong> {booking.guestCount}
                      </p>
                    </div>
                  </div>

                  {/* Price Information */}
                  <div>
                    <h3 className="mb-3 font-semibold text-gray-800">
                      Price Information
                    </h3>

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
                    <h3 className="mb-3 font-semibold text-gray-800">
                      Special Requirements
                    </h3>

                    <p className="text-sm text-gray-600">
                      {booking.specialRequirements ||
                        "No special requirements."}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {booking.status === "pending" && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <button
                      onClick={() => {
                        setError("");
                        setConfirmFailed(false);
                        setConfirmDialog({
                          bookingId: booking._id,
                          status: "rejected",
                        });
                      }}
                      disabled={updatingId !== null}
                      className="rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingId === booking._id
                        ? "Processing..."
                        : "Reject"}
                    </button>

                    <button
                      onClick={() => {
                        setError("");
                        setConfirmFailed(false);
                        setConfirmDialog({
                          bookingId: booking._id,
                          status: "confirmed",
                        });
                      }}
                      disabled={updatingId !== null}
                      className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingId === booking._id
                        ? "Processing..."
                        : "Accept"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Confirmation Dialog (replaces window.confirm) */}
        <AlertDialog
          open={confirmDialog !== null}
          onOpenChange={(open) => {
            // Cancel / dismiss only closes the dialog; never while processing
            if (!open && !updatingId) {
              setConfirmDialog(null);
              setConfirmFailed(false);
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmDialog?.status === "confirmed"
                  ? "Accept this booking?"
                  : "Reject this booking?"}
              </AlertDialogTitle>

              <AlertDialogDescription>
                {confirmDialog?.status === "confirmed"
                  ? "Are you sure you want to accept this booking request?"
                  : "Are you sure you want to reject this booking request?"}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {/* Failed request: show the error and keep the dialog open for retry */}
            {confirmFailed && error && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={updatingId !== null}>
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                onClick={() => void handleConfirm()}
                disabled={updatingId !== null}
                className={
                  confirmDialog?.status === "confirmed"
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-red-600 text-white hover:bg-red-700"
                }
              >
                {updatingId !== null
                  ? "Processing..."
                  : confirmDialog?.status === "confirmed"
                    ? "Confirm Accept"
                    : "Confirm Reject"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
