
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { apiRequest } from "@/lib/api";

// NEW: Import AuthContext
import { useAuth } from "@/app/context/AuthContext";

type UserRole = "admin" | "cateringManager" | "customer";

interface LoginResponse {
  user: {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: UserRole;
  };
}

function LoginForm() {
  const router = useRouter();

  // NEW: Get refreshUser from AuthContext
  const { refreshUser } = useAuth();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI states
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Custom Backend JWT Login
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    try {
      setLoading(true);

      // Login request to CaterPro Backend
      const result = await apiRequest<LoginResponse>(
        "/auth/login",
        {
          method: "POST",
          body: {
            email: email.trim(),
            password,
          },
        }
      );

      const role = result.user.role;

      // NEW: Update global authentication state
      await refreshUser();

      // Role-based dashboard redirect
      if (role === "admin") {
        router.replace("/admin/dashboard");
      } else if (role === "cateringManager") {
        router.replace("/manager/dashboard");
      } else if (role === "customer") {
        router.replace("/customer/dashboard");
      } else {
        setError(
          "Your account has an invalid role. Please contact support."
        );
        return;
      }

      router.refresh();
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#071C16] px-4 py-12 text-white">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#C8A45D]/20 bg-[#0D2920] shadow-2xl lg:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}
        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#183C2C] p-12 lg:flex">
          <Link
            href="/"
            className="relative z-10 text-3xl font-bold text-[#D9B76E]"
          >
            CaterPro.
          </Link>

          <div className="relative z-10">
            <p className="mb-5 text-xs font-semibold tracking-[3px] text-[#D9B76E]">
              WELCOME TO CATERPRO
            </p>

            <h2 className="max-w-md text-5xl font-bold leading-tight">
              Every Event
              <span className="block text-[#D9B76E]">
                Deserves Excellence.
              </span>
            </h2>

            <p className="mt-6 max-w-sm leading-7 text-gray-300">
              Manage your catering services, discover
              amazing packages, and create unforgettable
              experiences with CaterPro.
            </p>
          </div>

          <p className="relative z-10 text-xs text-gray-400">
            Delicious Moments, Together.
          </p>
        </section>

        {/* RIGHT SIDE - LOGIN FORM */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:py-20">
          <Link
            href="/"
            className="mb-10 inline-block text-2xl font-bold text-[#D9B76E] lg:hidden"
          >
            CaterPro.
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#D9B76E]">
              Welcome Back
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Sign In to Your Account
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Enter your account details to continue
              your CaterPro journey.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="space-y-6">

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-white/10 bg-[#071C16] px-4 py-3.5 outline-none transition placeholder:text-gray-500 focus:border-[#D9B76E]"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-white/10 bg-[#071C16] px-4 py-3.5 outline-none transition placeholder:text-gray-500 focus:border-[#D9B76E]"
              />
            </div>

            {/* Remember Me removed: backend cookie expires in 7 days */}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#D9B76E] px-5 py-3.5 font-bold text-[#10251C] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* REGISTER LINK */}
          <p className="mt-8 text-center text-sm text-gray-400">
            Do not have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#D9B76E] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </section>
      </div>

      <p className="mt-6 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </p>
    </main>
  );
}

export default function LoginPage() {
  return <LoginForm />;
}
