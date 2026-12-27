"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Package menu item type
interface MenuItem {
  name: string;
  description?: string;
}

// Package type
interface CateringPackage {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  managerId: string;
  pricePerPerson: number;
  menuItems: MenuItem[];
  isAvailable: boolean;
}

// Category type
interface Category {
  _id: string;
  name: string;
  isActive: boolean;
}

interface PackageForm {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  pricePerPerson: string;
  menuItems: MenuItem[];
  isAvailable: boolean;
}

const initialForm: PackageForm = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  pricePerPerson: "",
  menuItems: [{ name: "", description: "" }],
  isAvailable: true,
};

export default function ManagerPackagesPage() {
  const router = useRouter();

  const { user, loading: authLoading } = useAuth();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingPackage, setEditingPackage] =
    useState<CateringPackage | null>(null);

  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [packageToDelete, setPackageToDelete] =
    useState<CateringPackage | null>(null);

  const [form, setForm] = useState<PackageForm>(initialForm);

  // Generate slug from package name
  const generateSlug = (value: string) => {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  // UPDATED: Load manager packages and categories
  const loadData = useCallback(async () => {
    try {
      setError("");

      const [packageData, categoryData] = await Promise.all([
        apiRequest<CateringPackage[]>("/packages/manager"),
        apiRequest<Category[]>("/categories"),
      ]);

      setPackages(packageData);
      setCategories(categoryData.filter((category) => category.isActive));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load packages"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // UPDATED: Authentication and data loading
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
      return;
    }

    if (user.role === "customer") {
      router.replace("/dashboard");
      return;
    }

    if (user.role !== "cateringManager") return;

    let isCancelled = false;

    const startLoading = async () => {
      await Promise.resolve();

      if (isCancelled) return;

      await loadData();
    };

    void startLoading();

    return () => {
      isCancelled = true;
    };
  }, [authLoading, user, router, loadData]);

  // Open create form
  const handleCreate = () => {
    setEditingPackage(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open edit dialog
  const handleEdit = (item: CateringPackage) => {
    setShowForm(false);
    setEditingPackage(item);

    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description,
      categoryId: item.categoryId,
      pricePerPerson: String(item.pricePerPerson),
      menuItems:
        item.menuItems.length > 0
          ? item.menuItems.map((menu) => ({
              name: menu.name,
              description: menu.description || "",
            }))
          : [{ name: "", description: "" }],
      isAvailable: item.isAvailable,
    });

    setError("");
    setSuccess("");
  };

  // Close edit dialog without saving
  const handleCloseEditDialog = () => {
    if (saving) return;

    setEditingPackage(null);
    setForm(initialForm);
    setError("");
  };

  // Update form fields
  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: editingPackage
        ? previous.slug
        : generateSlug(value),
    }));
  };

  // Update menu item
  const handleMenuChange = (
    index: number,
    field: "name" | "description",
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  // Add menu item
  const addMenuItem = () => {
    setForm((previous) => ({
      ...previous,
      menuItems: [
        ...previous.menuItems,
        { name: "", description: "" },
      ],
    }));
  };

  // Remove menu item
  const removeMenuItem = (index: number) => {
    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // UPDATED: Create or update package
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    const price = Number(form.pricePerPerson);

    if (!form.name.trim()) {
      setError("Package name is required.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Package slug is required.");
      return;
    }

    if (!form.description.trim()) {
      setError("Package description is required.");
      return;
    }

    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Price per person must be greater than zero.");
      return;
    }

    const validMenuItems = form.menuItems
      .filter((item) => item.name.trim())
      .map((item) => ({
        name: item.name.trim(),
        ...(item.description?.trim()
          ? { description: item.description.trim() }
          : {}),
      }));

    if (validMenuItems.length === 0) {
      setError("Add at least one menu item.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: generateSlug(form.slug),
      description: form.description.trim(),
      categoryId: form.categoryId,
      pricePerPerson: price,
      menuItems: validMenuItems,
      isAvailable: form.isAvailable,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingPackage) {
        // UPDATED: Update package using slug
        await apiRequest<CateringPackage>(
          `/packages/${encodeURIComponent(editingPackage.slug)}`,
          {
            method: "PATCH",
            body: payload,
          }
        );

        setSuccess("Package updated successfully!");
      } else {
        // NEW: Create package
        await apiRequest<CateringPackage>("/packages", {
          method: "POST",
          body: payload,
        });

        setSuccess("Package created successfully!");
      }

      setShowForm(false);
      setEditingPackage(null);
      setForm(initialForm);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save package"
      );
    } finally {
      setSaving(false);
    }
  };

  // UPDATED: Open delete confirmation dialog
  const handleDelete = (item: CateringPackage) => {
    if (actionLoading) return;

    setPackageToDelete(item);
  };

  // UPDATED: Confirm and execute package soft delete in backend
  const confirmDelete = async () => {
    if (!packageToDelete || actionLoading) return;

    const targetPackage = packageToDelete;

    try {
      setActionLoading(targetPackage.slug);
      setError("");
      setSuccess("");

      await apiRequest(
        `/packages/${encodeURIComponent(targetPackage.slug)}`,
        { method: "DELETE" }
      );

      setPackageToDelete(null);
      setSuccess("Package marked as unavailable successfully.");

      await loadData();
    } catch (err) {
      setPackageToDelete(null);
      setError(
        err instanceof Error ? err.message : "Failed to delete package"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // NEW: Toggle package availability
  const handleAvailability = async (item: CateringPackage) => {
    if (actionLoading) return;

    try {
      setActionLoading(item.slug);
      setError("");
      setSuccess("");

      await apiRequest(
        `/packages/${encodeURIComponent(item.slug)}`,
        {
          method: "PATCH",
          body: {
            isAvailable: !item.isAvailable,
          },
        }
      );

      setSuccess("Package availability updated successfully.");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update availability"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Authentication loading
  if (authLoading || !user || user.role !== "cateringManager") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading packages...
      </main>
    );
  }

  const availablePackages = packages.filter(
    (item) => item.isAvailable
  );

  const unavailablePackages = packages.filter(
    (item) => !item.isAvailable
  );

  const isDeleting =
    packageToDelete !== null && actionLoading === packageToDelete.slug;

  return (
    <main className="min-h-screen bg-[#071C16] text-white">

      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D2920] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <Link href="/manager/dashboard">
              <span className="text-2xl font-bold text-[#D9B76E]">
                CaterPro.
              </span>
            </Link>
            <p className="mt-1 text-sm text-gray-400">
              Package Management
            </p>
          </div>

          <Link
            href="/manager/dashboard"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:border-[#D9B76E] hover:text-[#D9B76E]"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">

        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm tracking-widest text-[#D9B76E]">
              CATERING BUSINESS
            </p>

            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Manage Packages
            </h1>

            <p className="mt-3 text-gray-400">
              Create and manage your catering packages.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16] transition hover:bg-[#c7a45e]"
          >
            + Create New Package
          </button>
        </div>

        {/* Messages */}
        {error && !editingPackage && (
          <div className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Total Packages</p>
            <h2 className="mt-3 text-3xl font-bold text-[#D9B76E]">
              {loading ? "..." : packages.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Available Packages</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {loading ? "..." : availablePackages.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Unavailable Packages</p>
            <h2 className="mt-3 text-3xl font-bold text-red-400">
              {loading ? "..." : unavailablePackages.length}
            </h2>
          </div>

        </div>

        {/* Create Form */}
        {showForm && !editingPackage && (
          <section className="mt-10 rounded-2xl border border-[#D9B76E]/30 bg-[#0D2920] p-6 sm:p-8">

            <div className="mb-7 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-[#D9B76E]">
                {editingPackage ? "Edit Package" : "Create Package"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingPackage(null);
                  setForm(initialForm);
                  setError("");
                }}
                className="text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid gap-6 sm:grid-cols-2">

                {/* Package Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Package Name
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      handleNameChange(event.target.value)
                    }
                    placeholder="Wedding Premium Package"
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                  />
                </div>

                {/* Package Slug */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Package Slug
                  </label>

                  <input
                    type="text"
                    value={form.slug}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        slug: generateSlug(event.target.value),
                      }))
                    }
                    placeholder="wedding-premium-package"
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category
                  </label>

                  <select
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        categoryId: event.target.value,
                      }))
                    }
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Price Per Person
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.pricePerPerson}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        pricePerPerson: event.target.value,
                      }))
                    }
                    placeholder="500"
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                  />
                </div>

              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Package Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe your catering package..."
                  rows={4}
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                />
              </div>

              {/* Menu Items */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#D9B76E]">
                    Menu Items
                  </h3>

                  <button
                    type="button"
                    onClick={addMenuItem}
                    className="rounded-lg border border-[#D9B76E]/50 px-4 py-2 text-sm text-[#D9B76E] hover:bg-[#D9B76E]/10"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-4">
                  {form.menuItems.map((item, index) => (
                    <div
                      key={index}
                      className="grid gap-3 rounded-xl border border-white/10 bg-[#071C16] p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <input
                        type="text"
                        value={item.name}
                        onChange={(event) =>
                          handleMenuChange(
                            index,
                            "name",
                            event.target.value
                          )
                        }
                        placeholder="Menu item name"
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-3 text-white outline-none focus:border-[#D9B76E]"
                      />

                      <input
                        type="text"
                        value={item.description || ""}
                        onChange={(event) =>
                          handleMenuChange(
                            index,
                            "description",
                            event.target.value
                          )
                        }
                        placeholder="Short description (optional)"
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-3 text-white outline-none focus:border-[#D9B76E]"
                      />

                      <button
                        type="button"
                        onClick={() => removeMenuItem(index)}
                        disabled={form.menuItems.length === 1}
                        className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/20 disabled:opacity-30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      isAvailable: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#D9B76E]"
                />

                <span className="text-sm text-gray-300">
                  Make this package available to customers
                </span>
              </label>

              {/* Submit */}
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] hover:bg-[#c7a45e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingPackage
                      ? "Update Package"
                      : "Create Package"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPackage(null);
                    setForm(initialForm);
                  }}
                  className="rounded-lg border border-white/20 px-7 py-3 text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>

              </div>

            </form>
          </section>
        )}

        {/* Package List */}
        <section className="mt-10">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Your Catering Packages
            </h2>

            <span className="text-sm text-gray-400">
              {packages.length} Packages
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-12 text-center text-gray-400">
              Loading your packages...
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-12 text-center">
              <h3 className="text-xl font-semibold">
                No Packages Yet
              </h3>

              <p className="mt-3 text-gray-400">
                Start by creating your first catering package.
              </p>

              <button
                type="button"
                onClick={handleCreate}
                className="mt-6 rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16]"
              >
                Create Your First Package
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {packages.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl border border-white/10 bg-[#0D2920] p-6 transition hover:border-[#D9B76E]/40"
                >
                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <h3 className="text-xl font-bold">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.slug}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        item.isAvailable
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>

                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-400">
                    {item.description}
                  </p>

                  <div className="mt-5 border-t border-white/10 pt-5">

                    <p className="text-sm text-gray-400">
                      Price Per Person
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#D9B76E]">
                      ৳{item.pricePerPerson.toLocaleString("en-BD")}
                    </p>

                  </div>

                  <div className="mt-5">
                    <p className="text-sm font-semibold text-gray-300">
                      Menu Items ({item.menuItems.length})
                    </p>

                    <ul className="mt-3 space-y-2">
                      {item.menuItems.slice(0, 4).map((menu, index) => (
                        <li
                          key={`${item._id}-${index}`}
                          className="flex items-center gap-2 text-sm text-gray-400"
                        >
                          <span className="text-[#D9B76E]">•</span>
                          {menu.name}
                        </li>
                      ))}
                    </ul>

                    {item.menuItems.length > 4 && (
                      <p className="mt-2 text-xs text-gray-500">
                        +{item.menuItems.length - 4} more items
                      </p>
                    )}
                  </div>

                  {/* Package Actions */}
                  <div className="mt-6 grid grid-cols-2 gap-3">

                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      disabled={actionLoading !== null}
                      className="rounded-lg border border-[#D9B76E]/40 px-3 py-2 text-sm font-medium text-[#D9B76E] hover:bg-[#D9B76E]/10 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAvailability(item)}
                      disabled={actionLoading !== null}
                      className="rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 disabled:opacity-50"
                    >
                      {actionLoading === item.slug
                        ? "Please wait..."
                        : item.isAvailable
                          ? "Make Unavailable"
                          : "Make Available"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={actionLoading !== null || !item.isAvailable}
                      className="col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {actionLoading === item.slug
                        ? "Please wait..."
                        : "Delete Package"}
                    </button>

                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

      </section>

      {/* Edit Package Dialog */}
      <Dialog
        open={editingPackage !== null}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseEditDialog();
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[90vh] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-2xl border border-[#D9B76E]/30 bg-[#0D2920] p-0 text-white shadow-2xl ring-0 sm:max-w-2xl"
        >
          <DialogHeader className="shrink-0 flex-row items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6 sm:py-5">
            <div className="space-y-1">
              <DialogTitle className="text-xl font-bold text-[#D9B76E] sm:text-2xl">
                Edit Package
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-400">
                Update package details for{" "}
                <span className="font-medium text-white">
                  {editingPackage?.name}
                </span>
                .
              </DialogDescription>
            </div>

            <DialogClose
              disabled={saving}
              aria-label="Close edit package dialog"
              className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9B76E]/40 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </DialogClose>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Package Name */}
                <div>
                  <label
                    htmlFor="edit-package-name"
                    className="mb-2 block text-sm font-medium text-gray-200"
                  >
                    Package Name
                  </label>

                  <input
                    id="edit-package-name"
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      handleNameChange(event.target.value)
                    }
                    placeholder="Wedding Premium Package"
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                {/* Package Slug */}
                <div>
                  <label
                    htmlFor="edit-package-slug"
                    className="mb-2 block text-sm font-medium text-gray-200"
                  >
                    Package Slug
                  </label>

                  <input
                    id="edit-package-slug"
                    type="text"
                    value={form.slug}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        slug: generateSlug(event.target.value),
                      }))
                    }
                    placeholder="wedding-premium-package"
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                {/* Category */}
                <div>
                  <label
                    htmlFor="edit-package-category"
                    className="mb-2 block text-sm font-medium text-gray-200"
                  >
                    Category
                  </label>

                  <select
                    id="edit-package-category"
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        categoryId: event.target.value,
                      }))
                    }
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label
                    htmlFor="edit-package-price"
                    className="mb-2 block text-sm font-medium text-gray-200"
                  >
                    Price Per Person
                  </label>

                  <input
                    id="edit-package-price"
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.pricePerPerson}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        pricePerPerson: event.target.value,
                      }))
                    }
                    placeholder="500"
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="edit-package-description"
                  className="mb-2 block text-sm font-medium text-gray-200"
                >
                  Package Description
                </label>

                <textarea
                  id="edit-package-description"
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe your catering package..."
                  rows={4}
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {/* Menu Items */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#D9B76E] sm:text-lg">
                    Menu Items
                  </h3>

                  <button
                    type="button"
                    onClick={addMenuItem}
                    disabled={saving}
                    className="rounded-lg border border-[#D9B76E]/50 px-4 py-2 text-sm text-[#D9B76E] transition hover:bg-[#D9B76E]/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-3">
                  {form.menuItems.map((item, index) => (
                    <div
                      key={index}
                      className="grid gap-3 rounded-xl border border-white/10 bg-[#071C16] p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <input
                        type="text"
                        aria-label={`Menu item ${index + 1} name`}
                        value={item.name}
                        onChange={(event) =>
                          handleMenuChange(
                            index,
                            "name",
                            event.target.value
                          )
                        }
                        placeholder="Menu item name"
                        disabled={saving}
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <input
                        type="text"
                        aria-label={`Menu item ${index + 1} description`}
                        value={item.description || ""}
                        onChange={(event) =>
                          handleMenuChange(
                            index,
                            "description",
                            event.target.value
                          )
                        }
                        placeholder="Short description (optional)"
                        disabled={saving}
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <button
                        type="button"
                        onClick={() => removeMenuItem(index)}
                        disabled={saving || form.menuItems.length === 1}
                        className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <label
                htmlFor="edit-package-available"
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#071C16] px-4 py-3"
              >
                <input
                  id="edit-package-available"
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      isAvailable: event.target.checked,
                    }))
                  }
                  disabled={saving}
                  className="h-4 w-4 accent-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <span className="text-sm text-gray-300">
                  Make this package available to customers
                </span>
              </label>
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 flex-col-reverse gap-3 rounded-b-2xl border-t border-white/10 bg-[#071C16]/80 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={handleCloseEditDialog}
                disabled={saving}
                className="rounded-lg border border-white/20 px-6 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D9B76E] px-6 py-2.5 text-sm font-semibold text-[#071C16] transition hover:bg-[#c7a45e] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? "Updating..." : "Update Package"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={packageToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setPackageToDelete(null);
          }
        }}
      >
        <AlertDialogContent className="border border-[#D9B76E]/30 bg-[#0D2920] text-white ring-0 data-[size=default]:sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-[#D9B76E]">
              Delete Package?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-gray-300">
              Are you sure you want to make{" "}
              <span className="font-semibold text-white">
                &ldquo;{packageToDelete?.name}&rdquo;
              </span>{" "}
              unavailable? Customers will no longer be able to book this
              package, and you can make it available again later.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="border-t border-white/10 bg-[#071C16]/80">
            <AlertDialogCancel
              disabled={isDeleting}
              className="border-white/20 bg-transparent text-gray-300 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="bg-red-500/90 text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}