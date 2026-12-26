"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";

import type {
  Activity,
  ActivityAction,
  ActivityEntityType,
  ActivityListResult,
  ActivityStatistics,
} from "../../types/activity";

const ACTION_OPTIONS: ActivityAction[] = [
  "USER_REGISTERED",
  "USER_APPROVED",
  "USER_REJECTED",
  "USER_SUSPENDED",
  "USER_ACTIVATED",
  "USER_ROLE_CHANGED",
  "CATEGORY_CREATED",
  "CATEGORY_UPDATED",
  "CATEGORY_DELETED",
  "PACKAGE_CREATED",
  "PACKAGE_UPDATED",
  "PACKAGE_DELETED",
  "BOOKING_CREATED",
  "BOOKING_CONFIRMED",
  "BOOKING_CANCELLED",
  "BOOKING_STATUS_CHANGED",
  "PAYMENT_SUCCEEDED",
  "PAYMENT_FAILED",
  "REVIEW_SUBMITTED",
];

const ENTITY_OPTIONS: ActivityEntityType[] = [
  "user",
  "category",
  "package",
  "booking",
  "payment",
  "review",
];

const EMPTY_STATISTICS: ActivityStatistics = {
  totalActivities: 0,
  userActivities: 0,
  bookingActivities: 0,
  packageActivities: 0,
  categoryActivities: 0,
  paymentActivities: 0,
  reviewActivities: 0,
};

const formatAction = (action: string) =>
  action
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function AdminActivitiesPage() {
  const router = useRouter();

  // UPDATED: Custom AuthContext
  const { user, loading: authLoading } = useAuth();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [statistics, setStatistics] =
    useState<ActivityStatistics>(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalActivities, setTotalActivities] = useState(0);

  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");

  // UPDATED: Admin access check using AuthContext
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
    } else if (user.role === "customer") {
      router.replace("/dashboard");
    } else if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [authLoading, user, router]);

  // UPDATED: Load activity statistics
  useEffect(() => {
    if (authLoading || user?.role !== "admin") return;

    let cancelled = false;

    const loadStatistics = async () => {
      try {
        const result = await apiRequest<ActivityStatistics>(
          "/activities/statistics"
        );

        if (!cancelled) {
          setStatistics(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load activity statistics"
          );
        }
      }
    };

    const startLoading = async () => {
      await Promise.resolve();

      if (cancelled) return;

      await loadStatistics();
    };

    void startLoading();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.role]);

  // UPDATED: Load activity list
  useEffect(() => {
    if (authLoading || user?.role !== "admin") return;

    let cancelled = false;

    const loadActivities = async () => {
      try {
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
        });

        if (actionFilter) {
          params.set("action", actionFilter);
        }

        if (entityFilter) {
          params.set("entityType", entityFilter);
        }

        const result = await apiRequest<ActivityListResult>(
          `/activities?${params.toString()}`
        );

        if (cancelled) return;

        setActivities(result.data);
        setTotalPages(Math.max(1, result.pagination.totalPages));
        setTotalActivities(result.pagination.total);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load activities"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // UPDATED: Defer async work
    const startLoading = async () => {
      await Promise.resolve();

      if (cancelled) return;

      setLoading(true);
      await loadActivities();
    };

    void startLoading();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.role, page, actionFilter, entityFilter]);

  // Change action filter
  const handleActionFilter = (value: string) => {
    setActionFilter(value);
    setPage(1);
  };

  // Change entity filter
  const handleEntityFilter = (value: string) => {
    setEntityFilter(value);
    setPage(1);
  };

  // UPDATED: Authentication check
  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      {/* Header */}
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Platform Activities
            </h1>

            <p className="text-sm text-green-100">
              Monitor CaterPro platform activities
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg bg-[#d6a84f] px-4 py-2 font-semibold text-[#173d2b]"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold text-[#173d2b]">
          Activity Overview
        </h2>

        <p className="mt-2 text-gray-600">
          Review important actions and updates across the platform.
        </p>

        {/* Activity Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Activities</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {statistics.totalActivities}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">User Activities</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {statistics.userActivities}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Booking Activities</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {statistics.bookingActivities}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Package Activities</p>
            <p className="mt-2 text-3xl font-bold text-purple-700">
              {statistics.packageActivities}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Category Activities</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600">
              {statistics.categoryActivities}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Payment Activities</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {statistics.paymentActivities}
            </p>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h3 className="text-xl font-bold text-[#173d2b]">
              Recent Activities
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Showing {activities.length} of {totalActivities} activities
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 border-b border-gray-100 px-6 py-5">
            <div>
              <label
                htmlFor="actionFilter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Filter by Action
              </label>

              <select
                id="actionFilter"
                value={actionFilter}
                onChange={(event) =>
                  handleActionFilter(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-green-700"
              >
                <option value="">All Actions</option>

                {ACTION_OPTIONS.map((action) => (
                  <option key={action} value={action}>
                    {formatAction(action)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="entityFilter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Filter by Type
              </label>

              <select
                id="entityFilter"
                value={entityFilter}
                onChange={(event) =>
                  handleEntityFilter(event.target.value)
                }
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-green-700"
              >
                <option value="">All Types</option>

                {ENTITY_OPTIONS.map((entity) => (
                  <option key={entity} value={entity}>
                    {entity.charAt(0).toUpperCase() + entity.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="mx-6 mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Activities Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-6 py-4">Activity</th>
                  <th className="px-6 py-4">Performed By</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Role</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading activities...
                    </td>
                  </tr>
                ) : activities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No activities recorded yet.
                    </td>
                  </tr>
                ) : (
                  activities.map((activity: Activity) => (
                    <tr
                      key={activity._id}
                      className="border-t border-gray-100"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">
                          {formatAction(activity.action)}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {activity.description}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Type: {activity.entityType}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {activity.actorName || "Unknown"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {formatDate(activity.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                          {activity.actorRole || "system"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 px-6 py-5">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPage((previous) => Math.max(1, previous - 1))
                  }
                  disabled={page <= 1}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((previous) =>
                      Math.min(totalPages, previous + 1)
                    )
                  }
                  disabled={page >= totalPages}
                  className="rounded-lg bg-[#173d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}