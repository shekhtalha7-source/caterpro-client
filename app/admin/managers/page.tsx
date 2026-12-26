"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";
import type { User } from "../../types/user";

export default function ManageManagersPage() {
  const router = useRouter();

  // UPDATED: Custom AuthContext
  const { user, loading: authLoading } = useAuth();

  const [managers, setManagers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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

  // UPDATED: Load managers from backend
  useEffect(() => {
    if (authLoading || user?.role !== "admin") return;

    let isMounted = true;

    const loadManagers = async () => {
      try {
        setError("");

        const users = await apiRequest<User[]>("/users");

        if (!isMounted) return;

        const managerUsers = users.filter(
          (item) => item.role === "cateringManager"
        );

        setManagers(managerUsers);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load managers"
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // UPDATED: Defer async work to avoid effect state warning
    const startLoading = async () => {
      await Promise.resolve();

      if (!isMounted) return;

      setLoading(true);
      await loadManagers();
    };

    void startLoading();

    return () => {
      isMounted = false;
    };
  }, [authLoading, user?.role]);

  // UPDATED: Approve or reject manager
  const handleManagerAction = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    if (actionLoading) return;

    try {
      setActionLoading(id);
      setError("");

      const updatedUser = await apiRequest<User>(
        `/users/${encodeURIComponent(id)}/${action}`,
        { method: "PATCH" }
      );

      setManagers((previousManagers) =>
        previousManagers.map((manager) =>
          manager._id === id ? updatedUser : manager
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Action failed"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // UPDATED: Authentication check
  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">Loading...</p>
      </main>
    );
  }

  const pendingManagers = managers.filter(
    (manager) => !manager.isApproved
  );

  const approvedManagers = managers.filter(
    (manager) => manager.isApproved
  );

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manage Managers</h1>
            <p className="text-sm text-green-100">
              Review and manage catering managers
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
          Catering Managers
        </h2>

        <p className="mt-2 text-gray-600">
          Review manager registration requests and their approval status.
        </p>

        {/* Manager Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Managers</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : managers.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pending Approval</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600">
              {loading ? "..." : pendingManagers.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Approved Managers</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {loading ? "..." : approvedManagers.length}
            </p>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h3 className="text-xl font-bold text-[#173d2b]">
              Manager Registration Requests
            </h3>
          </div>

          {error && (
            <p className="mx-6 mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading managers...
                    </td>
                  </tr>
                ) : managers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No manager requests available yet.
                    </td>
                  </tr>
                ) : (
                  managers.map((manager) => (
                    <tr
                      key={manager._id}
                      className="border-t border-gray-100"
                    >
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {manager.name}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {manager.email}
                      </td>

                      <td className="px-6 py-4">
                        {!manager.isActive ? (
                          <span className="font-medium text-red-600">
                            Suspended
                          </span>
                        ) : manager.isApproved ? (
                          <span className="font-medium text-green-700">
                            Approved
                          </span>
                        ) : (
                          <span className="font-medium text-yellow-600">
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {!manager.isApproved && (
                            <button
                              type="button"
                              onClick={() =>
                                handleManagerAction(manager._id, "approve")
                              }
                              disabled={actionLoading !== null}
                              className="rounded-lg bg-green-700 px-3 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actionLoading === manager._id
                                ? "Please wait..."
                                : "Approve"}
                            </button>
                          )}

                          {manager.isApproved && (
                            <button
                              type="button"
                              onClick={() =>
                                handleManagerAction(manager._id, "reject")
                              }
                              disabled={actionLoading !== null}
                              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actionLoading === manager._id
                                ? "Please wait..."
                                : "Reject"}
                            </button>
                          )}
                        </div>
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