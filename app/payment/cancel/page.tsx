
"use client";

import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-md">
        <div className="mb-4 text-6xl text-red-500">✕</div>

        <h1 className="text-2xl font-bold text-gray-800">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-gray-600">
          Your payment was cancelled or not completed.
          No successful payment has been confirmed.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          You can return to your payments page and try again.
        </p>

        <Link
          href="/customer/payments"
          className="mt-6 inline-block rounded-lg bg-gray-900 px-6 py-3 font-medium text-white hover:bg-gray-700"
        >
          Back to Payments
        </Link>
      </div>
    </main>
  );
}
