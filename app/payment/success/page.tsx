
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, loading: authLoading } = useAuth();

  // Stripe success URL থেকে payment information
  const paymentId = searchParams.get("payment_id");
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Prevent duplicate verification
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (authLoading || verificationStarted.current) return;

    const timer = setTimeout(() => {
      // Check login
      if (!user) {
        router.replace("/login");
        return;
      }

      // Only customer can verify their payment
      if (user.role !== "customer") {
        router.replace("/");
        return;
      }

      // Check required Stripe information
      if (!paymentId || !sessionId) {
        setError("Payment information is missing.");
        setLoading(false);
        return;
      }

      verificationStarted.current = true;

      const verifyPayment = async () => {
        try {
          // UPDATED: Connect with payment backend
          await apiRequest("/payments/verify", {
            method: "POST",
            body: {
              paymentId,
              referenceId: sessionId,
            },
          });

          setLoading(false);
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Payment verification failed.";

          setError(message);
          setLoading(false);
        }
      };

      void verifyPayment();
    }, 0);

    return () => clearTimeout(timer);
  }, [authLoading, user, router, paymentId, sessionId]);

  // Loading screen
  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />

          <h1 className="text-xl font-semibold text-gray-800">
            Verifying your payment...
          </h1>

          <p className="mt-2 text-gray-500">
            Please wait. Do not close this page.
          </p>
        </div>
      </main>
    );
  }

  // Verification failed
  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-md">
          <div className="mb-4 text-5xl text-red-500">✕</div>

          <h1 className="text-2xl font-bold text-gray-800">
            Payment Verification Failed
          </h1>

          <p className="mt-3 text-gray-600">{error}</p>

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

  // Payment verified successfully
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-md">
        <div className="mb-4 text-6xl text-green-600">✓</div>

        <h1 className="text-2xl font-bold text-gray-800">
          Payment Successful!
        </h1>

        <p className="mt-3 text-gray-600">
          Your payment has been successfully verified.
          Thank you for using CaterPro.
        </p>

        <Link
          href="/customer/payments"
          className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
        >
          View My Payments
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading payment information...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
