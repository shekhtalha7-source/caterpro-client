"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";

// ---------------------------------------------------------------
// Types (mirror the backend ManagerRevenueReport response)
// ---------------------------------------------------------------

interface RevenueTotals {
  totalBookings: number;
  successfulPayments: number;
  grossPaidRevenue: number;
  refundAmount: number;
  netRevenue: number;
}

interface ManagerRevenueRow extends RevenueTotals {
  managerId: string;
  name: string;
  email: string;
}

interface ManagerRevenueReport {
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
  currency: string;
  summary: RevenueTotals & {
    totalManagers: number;
  };
  managers: ManagerRevenueRow[];
  unattributed: RevenueTotals;
}

interface ManagerPaymentRow {
  bookingId: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  paidAt: string | null;
  recordedAt: string;
}

interface ManagerRevenueDetail {
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
  currency: string;
  manager: {
    managerId: string;
    name: string;
    email: string;
  };
  totals: RevenueTotals;
  payments: ManagerPaymentRow[];
}

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

const formatMoney = (value: number): string =>
  `৳ ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string | null): string => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
};

const hasUnattributedData = (totals: RevenueTotals): boolean =>
  totals.totalBookings > 0 ||
  totals.successfulPayments > 0 ||
  totals.grossPaidRevenue > 0 ||
  totals.refundAmount > 0;

const buildQuery = (startDate: string, endDate: string): string => {
  const params = new URLSearchParams();

  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);

  const query = params.toString();

  return query ? `?${query}` : "";
};

// ---------------------------------------------------------------
// Page
// ---------------------------------------------------------------

export default function ManagerRevenuePage() {
  const router = useRouter();

  const { user, loading: authLoading } = useAuth();

  const [report, setReport] = useState<ManagerRevenueReport | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedManagerId, setSelectedManagerId] = useState<
    string | null
  >(null);
  const [detail, setDetail] = useState<ManagerRevenueDetail | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Admin access check (same pattern as the other admin pages)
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

  // Load the manager revenue report whenever the date range changes
  useEffect(() => {
    if (authLoading || user?.role !== "admin") return;

    let isMounted = true;

    const loadReport = async () => {
      try {
        setError("");

        const data = await apiRequest<ManagerRevenueReport>(
          `/revenue/managers${buildQuery(startDate, endDate)}`
        );

        if (!isMounted) return;

        setReport(data);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load manager revenue"
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    setLoading(true);

    void Promise.resolve().then(loadReport);

    return () => {
      isMounted = false;
    };
  }, [authLoading, user?.role, startDate, endDate]);

  // Load the individual manager detail when one is selected
  useEffect(() => {
    if (
      authLoading ||
      user?.role !== "admin" ||
      !selectedManagerId
    ) {
      setDetail(null);
      return;
    }

    let isMounted = true;

    const loadDetail = async () => {
      try {
        setDetailError("");

        const data = await apiRequest<ManagerRevenueDetail>(
          `/revenue/managers/${encodeURIComponent(
            selectedManagerId
          )}${buildQuery(startDate, endDate)}`
        );

        if (!isMounted) return;

        setDetail(data);
      } catch (err) {
        if (!isMounted) return;

        setDetailError(
          err instanceof Error
            ? err.message
            : "Failed to load manager details"
        );
      } finally {
        if (isMounted) {
          setDetailLoading(false);
        }
      }
    };

    setDetailLoading(true);
    setDetail(null);

    void Promise.resolve().then(loadDetail);

    return () => {
      isMounted = false;
    };
  }, [authLoading, user?.role, selectedManagerId, startDate, endDate]);

  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  // Authentication gate
  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">Loading...</p>
      </main>
    );
  }

  const summary = report?.summary;
  const unattributed = report?.unattributed;

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      {/* Page header */}
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manager Revenue</h1>
            <p className="text-sm text-green-100">
              Revenue generated by every catering manager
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
          Revenue Report
        </h2>

        <p className="mt-2 text-gray-600">
          Successful payments are counted by payment date and bookings
          by creation date. Pending and failed payments are excluded.
        </p>

        {/* Date range filter */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="revenue-start-date"
                className="block text-sm font-medium text-gray-700"
              >
                Start Date
              </label>
              <input
                id="revenue-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-800 focus:border-[#315b42] focus:outline-none"
              />
            </div>

            <div className="flex-1">
              <label
                htmlFor="revenue-end-date"
                className="block text-sm font-medium text-gray-700"
              >
                End Date
              </label>
              <input
                id="revenue-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-800 focus:border-[#315b42] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-gray-200 px-4 py-2 font-medium text-gray-600 hover:bg-gray-50"
            >
              Reset
            </button>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            {report?.dateRange.startDate || report?.dateRange.endDate
              ? `Showing: ${
                  report.dateRange.startDate
                    ? formatDate(report.dateRange.startDate)
                    : "the beginning"
                } — ${
                  report.dateRange.endDate
                    ? formatDate(report.dateRange.endDate)
                    : "now"
                }`
              : "Showing all time"}
          </p>
        </div>

        {/* Error state */}
        {error && (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Summary cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Managers</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : (summary?.totalManagers ?? 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : (summary?.totalBookings ?? 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Successful Payments
            </p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : (summary?.successfulPayments ?? 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Gross Paid Revenue</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : formatMoney(summary?.grossPaidRevenue ?? 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Refunds</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {loading ? "..." : formatMoney(summary?.refundAmount ?? 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Net Revenue</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {loading ? "..." : formatMoney(summary?.netRevenue ?? 0)}
            </p>
          </div>
        </div>

        {/* Unattributed revenue notice */}
        {!loading && unattributed && hasUnattributedData(unattributed) && (
          <div className="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
            <p className="font-semibold">
              Some revenue could not be attributed to a manager
            </p>
            <p className="mt-1">
              {unattributed.totalBookings} booking(s),{" "}
              {unattributed.successfulPayments} payment(s),{" "}
              {formatMoney(unattributed.grossPaidRevenue)} gross (
              {formatMoney(unattributed.refundAmount)} refunded,{" "}
              {formatMoney(unattributed.netRevenue)} net) belong to a
              deleted or missing manager and are included in the totals
              above but not in the table below.
            </p>
          </div>
        )}

        {/* Individual manager detail */}
        {selectedManagerId && (
          <div className="mt-8 rounded-2xl bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h3 className="text-xl font-bold text-[#173d2b]">
                  {detail?.manager.name ?? "Manager Details"}
                </h3>
                {detail?.manager.email && (
                  <p className="text-sm text-gray-500">
                    {detail.manager.email}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedManagerId(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
            </div>

            <div className="px-6 py-5">
              {detailError && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {detailError}
                </p>
              )}

              {detailLoading && (
                <p className="py-6 text-center text-gray-500">
                  Loading manager details...
                </p>
              )}

              {!detailLoading && detail && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Bookings</p>
                      <p className="mt-1 text-xl font-bold text-[#173d2b]">
                        {detail.totals.totalBookings}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Successful Payments
                      </p>
                      <p className="mt-1 text-xl font-bold text-[#173d2b]">
                        {detail.totals.successfulPayments}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Gross Paid</p>
                      <p className="mt-1 text-xl font-bold text-[#173d2b]">
                        {formatMoney(detail.totals.grossPaidRevenue)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Refunds</p>
                      <p className="mt-1 text-xl font-bold text-red-600">
                        {formatMoney(detail.totals.refundAmount)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Net Revenue</p>
                      <p className="mt-1 text-xl font-bold text-green-700">
                        {formatMoney(detail.totals.netRevenue)}
                      </p>
                    </div>
                  </div>

                  <h4 className="mt-6 font-bold text-[#173d2b]">
                    Successful Payments
                  </h4>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left">
                      <thead className="bg-gray-50 text-sm text-gray-600">
                        <tr>
                          <th className="px-4 py-3">Booking</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Paid At</th>
                        </tr>
                      </thead>

                      <tbody>
                        {detail.payments.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              No successful payments in this date range.
                            </td>
                          </tr>
                        ) : (
                          detail.payments.map((payment) => (
                            <tr
                              key={payment.bookingId}
                              className="border-t border-gray-100"
                            >
                              <td className="px-4 py-3 font-mono text-sm text-gray-600">
                                {payment.bookingId.slice(-8)}
                              </td>

                              <td className="px-4 py-3 font-medium text-gray-800">
                                {formatMoney(payment.amount)}
                              </td>

                              <td className="px-4 py-3">
                                {payment.status === "refunded" ? (
                                  <span className="font-medium text-amber-700">
                                    Refunded
                                  </span>
                                ) : (
                                  <span className="font-medium text-green-700">
                                    Paid
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-3 text-gray-600">
                                {formatDate(payment.paidAt)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Manager revenue table */}
        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h3 className="text-xl font-bold text-[#173d2b]">
              Revenue by Manager
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-6 py-4">Manager</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Bookings</th>
                  <th className="px-6 py-4">Payments</th>
                  <th className="px-6 py-4">Gross Paid</th>
                  <th className="px-6 py-4">Refunds</th>
                  <th className="px-6 py-4">Net Revenue</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading revenue report...
                    </td>
                  </tr>
                ) : !report || report.managers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No catering managers found.
                    </td>
                  </tr>
                ) : (
                  report.managers.map((manager) => (
                    <tr
                      key={manager.managerId}
                      className="border-t border-gray-100"
                    >
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {manager.name}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {manager.email}
                      </td>

                      <td className="px-6 py-4 text-gray-800">
                        {manager.totalBookings}
                      </td>

                      <td className="px-6 py-4 text-gray-800">
                        {manager.successfulPayments}
                      </td>

                      <td className="px-6 py-4 font-medium text-gray-800">
                        {formatMoney(manager.grossPaidRevenue)}
                      </td>

                      <td className="px-6 py-4 font-medium text-red-600">
                        {formatMoney(manager.refundAmount)}
                      </td>

                      <td className="px-6 py-4 font-semibold text-green-700">
                        {formatMoney(manager.netRevenue)}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedManagerId(manager.managerId)
                          }
                          disabled={detailLoading}
                          className="rounded-lg bg-[#173d2b] px-3 py-2 text-sm font-medium text-white hover:bg-[#315b42] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
