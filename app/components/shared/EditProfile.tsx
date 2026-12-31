"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function EditProfile({ currentName }: { currentName: string }) {
  const { user, refreshUser } = useAuth();
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const openForm = () => {
    setName(currentName);
    setPhone(user?.phone || "");
    setAddress(user?.address || "");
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

    setSaving(true);
    setError("");

    try {
      await apiRequest("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: newName,
          phone: phone.trim(),
          address: address.trim(),
        }),
      });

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
        Phone
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={20}
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-green-600 focus:outline-none"
        />
      </label>

      <label className="block text-sm font-semibold text-gray-700">
        Address
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={200}
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-green-600 focus:outline-none"
        />
      </label>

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