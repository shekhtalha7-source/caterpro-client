"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, LogOut, User } from "lucide-react";

// UPDATED: Better Auth removed. Using custom AuthContext.
import { useAuth } from "@/app/context/AuthContext";

export default function ProfilePage() {
  const router = useRouter();

  // UPDATED: Get authenticated user from custom AuthContext.
  const { user, loading, logout } = useAuth();

  // UPDATED: Logout through custom backend API.
  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center text-sm text-gray-500">
        Loading your profile…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <User size={40} className="text-gray-400" />

        <p className="text-gray-600">
          You need to be signed in to view your profile.
        </p>

        <Link
          href="/login"
          className="rounded-full bg-[#0b3d28] px-6 py-3 text-sm font-bold text-white"
        >
          Login
        </Link>
      </main>
    );
  }

  const userId = user._id || user.id || "Not available";

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <div className="rounded-3xl border border-[#d4af37]/30 bg-white p-8 shadow-xl">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#e8c45a] text-[#0b3d28]">
            <User size={28} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold text-[#0b3d28]">
              {user.name}
            </h1>

            <p className="truncate text-sm text-gray-500">{user.email}</p>

            <span className="mt-1 inline-block rounded-full bg-[#0b3d28]/10 px-3 py-0.5 text-xs font-semibold text-[#0b3d28]">
              {user.role}
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2">
          <div className="rounded-2xl bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              User ID
            </dt>

            <dd className="mt-1 truncate text-sm font-medium text-gray-700">
              {userId}
            </dd>
          </div>

          <div className="rounded-2xl bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Account Status
            </dt>

            <dd className="mt-1 text-sm font-medium text-gray-700">
              {user.isActive === false ? "Inactive" : "Active"}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between border-t border-gray-100 pt-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-[#0b3d28]"
          >
            <ChefHat size={18} />
            Back to home
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </main>
  );
}