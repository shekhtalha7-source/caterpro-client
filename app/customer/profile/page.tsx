"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

// Profile interface
interface ProfileUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: "admin" | "cateringManager" | "customer";
  phone?: string;
  address?: string;
  isApproved?: boolean;
  isActive?: boolean;
}

export default function CustomerProfilePage() {
  const router = useRouter();

  // UPDATED: Custom JWT authentication
  const { user, loading, refreshUser, logout } = useAuth();

  // Profile states
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  // Profile form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Email form states
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [changingEmail, setChangingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");

  // UPDATED: Load profile from backend
  const loadProfile = useCallback(async () => {
    try {
      const data = await apiRequest<ProfileUser>("/auth/me");

      setProfile(data);
      setName(data.name || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setProfileError("");
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Failed to load profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Authentication check
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
      return;
    }

    if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [loading, user, router]);

  // Load profile after authentication
  useEffect(() => {
  if (loading || user?.role !== "customer") return;

  let isCancelled = false;

  const fetchProfile = async () => {
    await Promise.resolve();

    if (isCancelled) return;

    await loadProfile();
  };

  void fetchProfile();

  return () => {
    isCancelled = true;
  };
}, [loading, user?.role, loadProfile]);

  // UPDATED: Update profile
  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSavingProfile(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const updateData: {
        name: string;
        phone?: string;
        address: string;
      } = {
        name: name.trim(),
        address: address.trim(),
      };

      // Backend validates phone if it is provided.
      if (phone.trim()) {
        updateData.phone = phone.trim();
      }

      const updatedUser = await apiRequest<ProfileUser>("/auth/me", {
        method: "PATCH",
        body: updateData,
      });

      setProfile(updatedUser);
      setName(updatedUser.name || "");
      setPhone(updatedUser.phone || "");
      setAddress(updatedUser.address || "");

      await refreshUser();

      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // UPDATED: Change password
  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const result = await apiRequest<{ message: string }>(
        "/auth/change-password",
        {
          method: "PATCH",
          body: {
            currentPassword,
            newPassword,
          },
        }
      );

      setPasswordMessage(
        result.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Failed to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // UPDATED: Request email change
  const handleEmailChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setEmailMessage("");
    setEmailError("");

    if (newEmail.trim().toLowerCase() === profile?.email.toLowerCase()) {
      setEmailError("New email must be different from your current email.");
      return;
    }

    setChangingEmail(true);

    try {
      const result = await apiRequest<{ message: string }>(
        "/auth/change-email",
        {
          method: "POST",
          body: {
            newEmail: newEmail.trim(),
            currentPassword: emailPassword,
          },
        }
      );

      setEmailMessage(
        result.message || "Verification email sent. Please check your inbox."
      );

      setNewEmail("");
      setEmailPassword("");
    } catch (error) {
      setEmailError(
        error instanceof Error
          ? error.message
          : "Failed to request email change."
      );
    } finally {
      setChangingEmail(false);
    }
  };

  // UPDATED: Logout
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Loading screen
  if (loading || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#071C16] text-white">

      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D2920] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link
            href="/"
            className="text-2xl font-bold text-[#D9B76E]"
          >
            CaterPro.
          </Link>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/customer/dashboard"
              className="text-sm text-gray-300 hover:text-[#D9B76E]"
            >
              Dashboard
            </Link>

            <Link
              href="/customer/bookings"
              className="text-sm text-gray-300 hover:text-[#D9B76E]"
            >
              My Bookings
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Logout
            </button>
          </div>

        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">

        {/* Page Heading */}
        <section className="mb-10">
          <p className="text-sm tracking-widest text-[#D9B76E]">
            CUSTOMER PANEL
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-3 text-gray-400">
            Manage your personal information and account security.
          </p>
        </section>

        {/* Profile Loading */}
        {profileLoading ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-10 text-center text-gray-400">
            Loading profile information...
          </div>
        ) : profileError && !profile ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-300">
            {profileError}

            <button
              type="button"
              onClick={() => {
                setProfileLoading(true);
                void loadProfile();
              }}
              className="ml-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="space-y-8">

            {/* Profile Information */}
            <section className="rounded-2xl border border-white/10 bg-[#0D2920] p-6 sm:p-8">

              <div className="mb-7">
                <h2 className="text-xl font-bold">
                  Personal Information
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Update your basic account information.
                </p>
              </div>

              {profileMessage && (
                <div className="mb-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {profileMessage}
                </div>
              )}

              {profileError && (
                <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {profileError}
                </div>
              )}

              <form
                onSubmit={handleProfileUpdate}
                className="space-y-5"
              >

                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={100}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Enter your full name"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={profile?.email || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-white/10 bg-[#071C16]/60 px-4 py-3 text-gray-400 outline-none"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    To change your email, use the email change section below.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    pattern="01[3-9][0-9]{8}"
                    title="Enter a valid Bangladesh mobile number"
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Address
                  </label>

                  <textarea
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    maxLength={250}
                    rows={3}
                    className="w-full resize-none rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Enter your address"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>

              </form>
            </section>

            {/* Change Password */}
            <section className="rounded-2xl border border-white/10 bg-[#0D2920] p-6 sm:p-8">

              <div className="mb-7">
                <h2 className="text-xl font-bold">
                  Change Password
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Use your current password to set a new password.
                </p>
              </div>

              {passwordMessage && (
                <div className="mb-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {passwordMessage}
                </div>
              )}

              {passwordError && (
                <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {passwordError}
                </div>
              )}

              <form
                onSubmit={handlePasswordChange}
                className="space-y-5"
              >

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Current Password
                  </label>

                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Enter current password"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    New Password
                  </label>

                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={8}
                    maxLength={100}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Enter new password"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Confirm New Password
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    minLength={8}
                    maxLength={100}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Confirm new password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {changingPassword ? "Changing..." : "Change Password"}
                </button>

              </form>
            </section>

            {/* Change Email */}
            <section className="rounded-2xl border border-white/10 bg-[#0D2920] p-6 sm:p-8">

              <div className="mb-7">
                <h2 className="text-xl font-bold">
                  Change Email Address
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  A verification link will be sent to your new email address.
                </p>
              </div>

              {emailMessage && (
                <div className="mb-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {emailMessage}
                </div>
              )}

              {emailError && (
                <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {emailError}
                </div>
              )}

              <form
                onSubmit={handleEmailChange}
                className="space-y-5"
              >

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    New Email Address
                  </label>

                  <input
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Enter your new email"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Current Password
                  </label>

                  <input
                    type="password"
                    value={emailPassword}
                    onChange={(event) => setEmailPassword(event.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                    placeholder="Confirm your current password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={changingEmail}
                  className="rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {changingEmail ? "Sending..." : "Request Email Change"}
                </button>

              </form>
            </section>

          </div>
        )}

      </div>
    </main>
  );
}