
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

type RegistrationRole = "customer" | "cateringManager" | "admin";

type LoginResponse = {
  user: {
    role: RegistrationRole;
  };
};

const dashboardByRole: Record<RegistrationRole, string> = {
  customer: "/customer/dashboard",
  cateringManager: "/manager/dashboard",
  admin: "/admin/dashboard",
};

const inputClass =
  "w-full rounded-lg border border-[#C9A45C]/30 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D6B56D]";

const labelClass = "mb-2 block text-sm font-medium";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("customer");
  const [adminCode, setAdminCode] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8 || password.length > 100) {
      setError("Password must be between 8 and 100 characters.");
      return;
    }

    if (role === "admin" && !adminCode.trim()) {
      setError("Admin Security Code is required.");
      return;
    }

    setLoading(true);

    const account = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    try {
      // Step 1: Create account
      await apiRequest<{
        user: { role: RegistrationRole };
      }>(
        role === "admin"
          ? "/auth/register-admin"
          : "/auth/register",
        {
          method: "POST",
          body:
            role === "admin"
              ? {
                  ...account,
                  adminCode: adminCode.trim(),
                }
              : {
                  ...account,
                  role,
                },
        }
      );

      // Catering Manager must wait for Admin approval
      if (role === "cateringManager") {
        setSuccess(
          "Catering Manager account created successfully. Please wait for Admin approval before signing in."
        );

        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setAdminCode("");
        setRole("customer");
        setLoading(false);
        return;
      }

      // Step 2: Login after successful registration
      // Backend stores JWT in an HttpOnly Cookie.
      // No localStorage token is needed.
      const result = await apiRequest<LoginResponse>(
        "/auth/login",
        {
          method: "POST",
          body: {
            email: account.email,
            password,
          },
        }
      );

      // Step 3: Redirect according to account role
      router.replace(dashboardByRole[result.user.role]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );

      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#071C16] px-4 py-12 text-white">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-[#C9A45C]/30 bg-[#0D2920] shadow-2xl md:grid-cols-2">
        <section className="p-6 sm:p-10">
          <div className="mb-8">
            <Link
              href="/"
              className="text-2xl font-bold tracking-wide text-[#D6B56D]"
            >
              CATERPRO
            </Link>

            <h1 className="mt-8 text-3xl font-bold">
              Create Account
            </h1>

            <p className="mt-2 text-sm text-gray-300">
              Join CaterPro and make your events special.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className={labelClass}>Full Name</label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                maxLength={254}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Register As</label>

              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as RegistrationRole);
                  setAdminCode("");
                  setError("");
                }}
                className={inputClass}
              >
                <option value="customer">Customer</option>
                <option value="cateringManager">
                  Catering Manager
                </option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {role === "admin" && (
              <div>
                <label className={labelClass}>
                  Admin Security Code
                </label>

                <input
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="Enter Admin Security Code"
                  required
                  autoComplete="off"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-gray-400">
                  A valid Security Code is required to create an
                  Admin account.
                </p>
              </div>
            )}

            <div>
              <label className={labelClass}>Password</label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                minLength={8}
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                minLength={8}
                maxLength={100}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            {success && (
              <p className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#C9A45C] px-5 py-3 font-semibold text-[#071C16] transition hover:bg-[#D6B56D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-300">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#D6B56D] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </section>

        <section className="hidden flex-col justify-center bg-[#102F24] p-12 md:flex">
          <p className="text-sm font-semibold tracking-[0.3em] text-[#D6B56D]">
            CATERING MADE SPECIAL
          </p>

          <h2 className="mt-6 text-5xl font-bold leading-tight">
            Delicious Moments,
            <span className="block text-[#D6B56D]">
              Together.
            </span>
          </h2>

          <p className="mt-6 max-w-md leading-7 text-gray-300">
            Discover exceptional catering services and create
            unforgettable experiences for your special events.
          </p>
        </section>
      </div>
    </main>
  );
}
