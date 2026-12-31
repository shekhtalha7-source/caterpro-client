"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function EditProfile() {
  const { user, refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const openForm = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setPassword("");
    setSaving(false);
    setError("");
    setEditing(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newName = name.trim();

    if (newName.length < 2) {
      setError("Name must have at least 2 characters.");
      return;
    }

    const newEmail = email.trim().toLowerCase();
    const emailChanged = newEmail !== (user?.email || "").toLowerCase();

    if (emailChanged && !password) {
      setError("Enter your current password to change your email.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      // Email goes first: if the password is wrong, nothing is changed
      if (emailChanged) {
        await apiRequest("/auth/change-email", {
          method: "POST",
          body: JSON.stringify({ newEmail, currentPassword: password }),
        });
      }

      if (newName !== user?.name) {
        await apiRequest("/auth/me", {
          method: "PATCH",
          body: JSON.stringify({ name: newName }),
        });
      }

      if (emailChanged) {
        window.alert("Check your new email and click the link within 15 minutes.");
      }

      setEditing(false);
      await refreshUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your profile.");
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={openForm}
        className="rounded-lg border border-green-600 px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
      >
        Edit Profile
      </button>
    );
  }

  return (
    <form onSubmit={handleSave} className="w-full max-w-md space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        Full Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-green-600 focus:outline-none"
        />
      </label>

      <label className="block text-sm font-semibold text-gray-700">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-green-600 focus:outline-none"
        />
      </label>

      {email.trim().toLowerCase() !== (user?.email || "").toLowerCase() && (
        <label className="block text-sm font-semibold text-gray-700">
          Current Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-green-600 focus:outline-none"
          />
        </label>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => setEditing(false)}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}