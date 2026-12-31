
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import EditProfile from "../../components/shared/EditProfile";

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(() => {
      if (!user) {
        router.replace("/login");
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
          <p className="text-sm text-gray-500">Loading account settings...</p>
        </div>
      </main>
    );
  }

  const displayName = user.name || "Customer";
  const displayEmail = user.email || "Email not available";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Page Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Account Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Settings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your account information and preferences.
          </p>
        </div>

        {/* Profile Overview */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-green-700 to-green-500 px-6 py-8 text-white">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-xl font-bold">{displayName}</h2>
                <p className="mt-1 text-sm text-green-50">
                  {displayEmail}
                </p>
                <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold capitalize">
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="mb-5 text-lg font-bold text-gray-900">
              Account Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Full Name
                </p>
                <p className="mt-2 font-semibold text-gray-800">
                  {displayName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Email Address
                </p>
                <p className="mt-2 break-all font-semibold text-gray-800">
                  {displayEmail}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Account Role
                </p>
                <p className="mt-2 font-semibold capitalize text-gray-800">
                  {user.role}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-start gap-3 border-t border-gray-100 pt-5">
               <EditProfile currentName={user.name || ""} />
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                View My Profile →
              </Link>
            </div>
          </div>
        </section>

        {/* Settings Options */}
        <section className="mb-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Account Settings
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            <Link
              href="/profile"
              className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                👤
              </div>

              <h3 className="font-bold text-gray-900 group-hover:text-green-700">
                Profile Information
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                View your personal information and profile details.
              </p>

              <p className="mt-4 text-sm font-semibold text-green-700">
                View Profile →
              </p>
            </Link>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-xl">
                🔒
              </div>

              <h3 className="font-bold text-gray-900">
                Password & Security
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Password management will be available after connecting
                the secure password-change API.
              </p>

              <span className="mt-4 inline-block text-xs font-semibold text-gray-400">
                Backend integration pending
              </span>
            </div>

            <Link
              href="/customer/payments"
              className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl">
                💳
              </div>

              <h3 className="font-bold text-gray-900 group-hover:text-green-700">
                Payment Settings
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                View your payment history and manage booking payments.
              </p>

              <p className="mt-4 text-sm font-semibold text-green-700">
                View Payments →
              </p>
            </Link>

            <Link
              href="/customer/dashboard"
              className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                📊
              </div>

              <h3 className="font-bold text-gray-900 group-hover:text-green-700">
                Customer Dashboard
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Return to your dashboard and manage your activities.
              </p>

              <p className="mt-4 text-sm font-semibold text-green-700">
                Go to Dashboard →
              </p>
            </Link>

          </div>
        </section>

        {/* Security Information */}
        <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <span className="text-xl">🛡️</span>

            <div>
              <h3 className="font-semibold text-blue-900">
                Your Account Security
              </h3>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Keep your account information private. CaterPro uses
                authenticated access to protect your account and
                personal information.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
