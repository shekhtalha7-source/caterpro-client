
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/app/context/AuthContext";

type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled";

type EventFilter = "all" | "upcoming" | "past";

type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

interface BookingPayment {
  status: PaymentStatus;
  amount: number;
  currency: string;
  gateway: string;
  paidAt?: string | null;
  transactionId?: string | null;
}

interface ManagerEvent {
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

  specialRequirements?: string;
  status: BookingStatus;

  customer?: {
    name: string;
    email: string;
    phone?: string;
  } | null;

  // Payment information
  payment?: BookingPayment | null;
  paymentStatus?: PaymentStatus;
  paidAmount?: number;
}

// Allowed next booking status
const nextStep: Partial<
  Record<BookingStatus, { label: string; status: BookingStatus }>
> = {
  pending: { label: "Accept booking", status: "confirmed" },
  confirmed: { label: "Start preparation", status: "preparation" },
  preparation: { label: "Start event", status: "in_progress" },
  in_progress: { label: "Mark as completed", status: "completed" },
};

export default function ManagerEventsPage() {
  const { user, loading: authLoading } = useAuth();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [events, setEvents] = useState<ManagerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<EventFilter>("all");

  // Load manager events
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<ManagerEvent[]>(
        "/bookings/manager-bookings"
      );

      setEvents(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load events."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user || user.role !== "cateringManager") return;

    const timer = setTimeout(() => {
      void loadEvents();
    }, 0);

    return () => clearTimeout(timer);
  }, [user, authLoading, loadEvents]);

  // Exclude rejected and cancelled bookings
  const validEvents = useMemo(() => {
    return events.filter(
      (event) =>
        event.status !== "rejected" &&
        event.status !== "cancelled"
    );
  }, [events]);

  // Filter upcoming and past events
  const filteredEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return validEvents
      .filter((event) => {
        const eventDate = new Date(event.eventDate);

        if (filter === "upcoming") {
          return eventDate >= today;
        }

        if (filter === "past") {
          return eventDate < today;
        }

        return true;
      })
      .sort(
        (a, b) =>
          new Date(a.eventDate).getTime() -
          new Date(b.eventDate).getTime()
      );
  }, [validEvents, filter]);

  // Update booking status
  const updateEventStatus = async (
    bookingId: string,
    newStatus: BookingStatus
  ) => {
    try {
      setUpdatingId(bookingId);
      setError("");

      await apiRequest(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: {
          status: newStatus,
        },
      });

      setEvents((currentEvents) =>
        currentEvents.map((event) =>
          event._id === bookingId
            ? { ...event, status: newStatus }
            : event
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update booking status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Confirm before changing booking status
  const confirmStatusChange = (
    event: ManagerEvent,
    label: string,
    newStatus: BookingStatus
  ) => {
    if (window.confirm(`${label}: "${event.packageName}"?`)) {
      void updateEventStatus(event._id, newStatus);
    }
  };

  // Format date
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  // Format amount
  const formatAmount = (amount: number) =>
    `৳${amount.toLocaleString("en-BD")}`;

  // Booking status styles
  const getStatusStyle = (status: BookingStatus) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "preparation":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-purple-100 text-purple-800";
      case "completed":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Payment status styles
  const getPaymentStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "refunded":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Auth loading
  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        Loading account...
      </div>
    );
  }

  // Authorization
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
              My Events
            </h1>

            <p className="mt-2 text-gray-600">
              View and manage your catering events.
            </p>
          </div>

          <button
            onClick={() => void loadEvents()}
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Events</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {validEvents.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Upcoming Events</p>

            <h2 className="mt-2 text-3xl font-bold text-blue-600">
              {validEvents.filter(
                (event) =>
                  event.status !== "completed" &&
                  new Date(event.eventDate) >=
                    new Date(new Date().setHours(0, 0, 0, 0))
              ).length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Completed Events</p>

            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {validEvents.filter(
                (event) => event.status === "completed"
              ).length}
            </h2>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Event Schedule
          </h2>

          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as EventFilter)
            }
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Events</option>
            <option value="upcoming">Upcoming Events</option>
            <option value="past">Past Events</option>
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center text-gray-500">
            Loading events...
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredEvents.length === 0 && !error && (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No Events Found
            </h2>

            <p className="mt-2 text-gray-500">
              There are no events matching your selected filter.
            </p>
          </div>
        )}

        {/* Event Cards */}
        {!loading && filteredEvents.length > 0 && (
          <div className="space-y-5">
            {filteredEvents.map((event) => {
              const next = nextStep[event.status];
              const isUpdating = updatingId === event._id;

              const paymentStatus =
                event.paymentStatus ??
                event.payment?.status ??
                "unpaid";

              const paidAmount =
                event.paidAmount ??
                (paymentStatus === "paid"
                  ? event.payment?.amount ?? 0
                  : 0);

              return (
                <div
                  key={event._id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {event.packageName}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Booking ID: {event._id}
                      </p>
                    </div>

                    {/* Booking Status */}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        event.status
                      )}`}
                    >
                      {event.status.replace("_", " ")}
                    </span>

                    {/* Manager Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      {event.status === "pending" && (
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() =>
                            confirmStatusChange(
                              event,
                              "Reject booking",
                              "rejected"
                            )
                          }
                          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      )}

                      {next && (
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() =>
                            confirmStatusChange(
                              event,
                              next.label,
                              next.status
                            )
                          }
                          className="rounded-lg bg-green-900 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
                        >
                          {isUpdating
                            ? "Updating..."
                            : `${next.label} →`}
                        </button>
                      )}

                      {event.status === "completed" && (
                        <span className="text-sm text-gray-500">
                          No further action needed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3">

                    {/* Event Details */}
                    <div>
                      <h4 className="mb-3 font-semibold text-gray-800">
                        Event Details
                      </h4>

                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          <strong>Date:</strong>{" "}
                          {formatDate(event.eventDate)}
                        </p>

                        <p>
                          <strong>Guests:</strong>{" "}
                          {event.guestCount}
                        </p>

                        <p>
                          <strong>Location:</strong>{" "}
                          {event.eventLocation.address},{" "}
                          {event.eventLocation.city}
                        </p>

                        {event.eventLocation.additionalDetails && (
                          <p>
                            <strong>Additional Details:</strong>{" "}
                            {event.eventLocation.additionalDetails}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Customer Details */}
                    <div>
                      <h4 className="mb-3 font-semibold text-gray-800">
                        Customer Information
                      </h4>

                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          <strong>Name:</strong>{" "}
                          {event.customer?.name || "Not available"}
                        </p>

                        <p>
                          <strong>Email:</strong>{" "}
                          {event.customer?.email || "Not available"}
                        </p>

                        <p>
                          <strong>Phone:</strong>{" "}
                          {event.customer?.phone || "Not provided"}
                        </p>
                      </div>
                    </div>

                    {/* Payment Details */}
                    <div>
                      <h4 className="mb-3 font-semibold text-gray-800">
                        Payment Details
                      </h4>

                      <div className="space-y-3 text-sm text-gray-600">
                        {/* Total Amount */}
                        <div>
                          <p className="font-medium">Total Amount</p>

                          <p className="mt-1 text-2xl font-bold text-gray-900">
                            {formatAmount(event.totalAmount)}
                          </p>
                        </div>

                        {/* Payment Status */}
                        <div>
                          <p className="font-medium">Payment Status</p>

                          <span
                            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStatusStyle(
                              paymentStatus
                            )}`}
                          >
                            {paymentStatus}
                          </span>
                        </div>

                        {/* Paid Amount */}
                        <div>
                          <p className="font-medium">Paid Amount</p>

                          <p className="mt-1 font-semibold text-green-700">
                            {formatAmount(paidAmount)}
                          </p>
                        </div>

                        {/* Payment Method */}
                        {event.payment?.gateway && (
                          <p>
                            <strong>Payment Method:</strong>{" "}
                            {event.payment.gateway}
                          </p>
                        )}

                        {/* Payment Date */}
                        {event.payment?.paidAt && (
                          <p>
                            <strong>Paid At:</strong>{" "}
                            {formatDate(event.payment.paidAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Special Requirements */}
                  {event.specialRequirements && (
                    <div className="border-t border-gray-100 px-6 py-4">
                      <h4 className="mb-2 font-semibold text-gray-800">
                        Special Requirements
                      </h4>

                      <p className="text-sm text-gray-600">
                        {event.specialRequirements}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
