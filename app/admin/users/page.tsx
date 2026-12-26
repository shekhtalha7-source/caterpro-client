"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";
import type { User } from "../../types/user";

export default function ManageUsersPage() {
  const router = useRouter();

  // UPDATED: Custom AuthContext
  const { user: authUser, loading: authLoading } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // UPDATED: Admin access check using AuthContext
  useEffect(() => {
    if (authLoading) return;

    if (!authUser) {
      router.replace("/login");
      return;
    }

    if (authUser.role === "customer") {
      router.replace("/dashboard");
    } else if (authUser.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [authLoading, authUser, router]);

  // UPDATED: Load users from backend
  useEffect(() => {
    if (authLoading || authUser?.role !== "admin") return;

    let isMounted = true;

    const loadUsers = async () => {
      try {
        setError("");

        const data = await apiRequest<User[]>("/users");

        if (isMounted) {
          setUsers(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load users"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // UPDATED: Defer loading to avoid React effect state warning
    const startLoading = async () => {
      await Promise.resolve();

      if (!isMounted) return;

      setLoading(true);
      await loadUsers();
    };

    void startLoading();

    return () => {
      isMounted = false;
    };
  }, [authLoading, authUser?.role]);

  // UPDATED: Suspend or activate user
  const handleStatusChange = async (
    id: string,
    action: "suspend" | "activate"
  ) => {
    if (actionLoading !== null) return;

    try {
      setActionLoading(id);
      setError("");

      const updatedUser = await apiRequest<User>(
        `/users/${encodeURIComponent(id)}/${action}`,
        { method: "PATCH" }
      );

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === id ? updatedUser : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // UPDATED: Authentication check
  if (authLoading || !authUser || authUser.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">Loading...</p>
      </main>
    );
  }

  const customers = users.filter(
    (item) => item.role === "customer"
  );

  const managers = users.filter(
    (item) => item.role === "cateringManager"
  );

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Manage Users</h1>
            <p className="text-sm text-green-100">
              Manage CaterPro registered accounts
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
          User Management
        </h2>

        <p className="mt-2 text-gray-600">
          View and manage customers and catering managers.
        </p>

        {/* User Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Users</p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : users.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Customers</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {loading ? "..." : customers.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Catering Managers</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {loading ? "..." : managers.length}
            </p>
          </div>
        </div>

        {/* User Table */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h3 className="text-xl font-bold text-[#173d2b]">
              Registered Users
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
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No users available yet.
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr key={item._id} className="border-t border-gray-100">
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {item.name}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {item.email}
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {item.role === "cateringManager"
                          ? "Catering Manager"
                          : item.role === "admin"
                            ? "Admin"
                            : "Customer"}
                      </td>

                      <td className="px-6 py-4">
                        {item.isActive ? (
                          <span className="font-medium text-green-700">
                            Active
                          </span>
                        ) : (
                          <span className="font-medium text-red-600">
                            Suspended
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {item.role !== "admin" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                item._id,
                                item.isActive ? "suspend" : "activate"
                              )
                            }
                            disabled={actionLoading !== null}
                            className={`rounded-lg px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                              item.isActive
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-700 hover:bg-green-800"
                            }`}
                          >
                            {actionLoading === item._id
                              ? "Please wait..."
                              : item.isActive
                                ? "Suspend"
                                : "Activate"}
                          </button>
                        )}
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