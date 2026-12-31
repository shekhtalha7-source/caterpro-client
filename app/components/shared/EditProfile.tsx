"use client";

import { useState, type FormEvent } from "react";
// Change this path if your Better Auth client is in another file
import { authClient } from "@/lib/auth-client";

export default function EditProfile({ currentName }: { currentName: string }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const openForm = () => {
    setName(currentName);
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
      const result = await authClient.updateUser({ name: newName });

      if (result.error) {
        setError(result.error.message || "Could not update your profile.");
        setSaving(false);
        return;
      }

      window.location.reload();
    } catch {
      setError("Cannot connect to the server. Please try again.");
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