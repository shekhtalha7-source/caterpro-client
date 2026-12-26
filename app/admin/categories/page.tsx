"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// UPDATED: Better Auth removed
import { useAuth } from "@/app/context/AuthContext";

import { apiRequest } from "@/lib/api";
import type { Category } from "../../types/category";

export default function AdminCategoriesPage() {
  const router = useRouter();

  // UPDATED: Custom AuthContext
  const { user, loading: authLoading } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  // UPDATED: Admin access check using AuthContext
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
    } else if (user.role === "customer") {
      router.replace("/dashboard");
    } else if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [authLoading, user, router]);

  // UPDATED: Load categories from backend
  useEffect(() => {
    if (authLoading || user?.role !== "admin") return;

    let isMounted = true;

    const loadCategories = async () => {
      try {
        setError("");

        const data = await apiRequest<Category[]>("/categories");

        if (isMounted) {
          setCategories(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load categories"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // UPDATED: Defer async work to avoid effect state update warning
    const startLoading = async () => {
      await Promise.resolve();

      if (!isMounted) return;

      setLoading(true);
      await loadCategories();
    };

    void startLoading();

    return () => {
      isMounted = false;
    };
  }, [authLoading, user?.role]);

  // Generate slug from category name
  const generateSlug = (value: string) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // Reset form
  const resetForm = () => {
    setName("");
    setSlug("");
    setDescription("");
    setIsActive(true);
    setEditingSlug(null);
    setShowForm(false);
  };

  // Add or update category
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!name.trim() || !slug.trim() || !description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      const categoryData = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim(),
        isActive,
      };

      if (editingSlug) {
        const updatedCategory = await apiRequest<Category>(
          `/categories/${encodeURIComponent(editingSlug)}`,
          {
            method: "PATCH",
            body: categoryData,
          }
        );

        setCategories((previousCategories) =>
          previousCategories.map((category) =>
            category.slug === editingSlug
              ? updatedCategory
              : category
          )
        );
      } else {
        const newCategory = await apiRequest<Category>(
          "/categories",
          {
            method: "POST",
            body: categoryData,
          }
        );

        setCategories((previousCategories) => [
          newCategory,
          ...previousCategories,
        ]);
      }

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Category operation failed"
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Edit category
  const handleEdit = (category: Category) => {
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description);
    setIsActive(category.isActive);
    setEditingSlug(category.slug);
    setShowForm(true);
    setError("");
  };

  // Delete category
  const handleDelete = async (categorySlug: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await apiRequest<unknown>(
        `/categories/${encodeURIComponent(categorySlug)}`,
        { method: "DELETE" }
      );

      setCategories((previousCategories) =>
        previousCategories.filter(
          (category) => category.slug !== categorySlug
        )
      );

      if (editingSlug === categorySlug) {
        resetForm();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete category"
      );
    } finally {
      setActionLoading(false);
    }
  };

  // UPDATED: Authentication check
  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        <p className="font-medium text-[#315b42]">
          Loading...
        </p>
      </main>
    );
  }

  const activeCategories = categories.filter(
    (category) => category.isActive
  );

  return (
    <main className="min-h-screen bg-[#f7f8f3]">
      <header className="bg-[#173d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Service Categories
            </h1>
            <p className="text-sm text-green-100">
              Manage CaterPro service categories
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg bg-[#d6a84f] px-4 py-2 font-semibold text-[#173d2b]"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold text-[#173d2b]">
          Category Management
        </h2>

        <p className="mt-2 text-gray-600">
          Organize and manage the catering services available on the platform.
        </p>

        {/* Category Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Categories
            </p>
            <p className="mt-2 text-3xl font-bold text-[#173d2b]">
              {loading ? "..." : categories.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Active Categories
            </p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {loading ? "..." : activeCategories.length}
            </p>
          </div>
        </div>

        {/* Category Form */}
        {showForm && (
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="mb-5 text-xl font-bold text-[#173d2b]">
              {editingSlug ? "Edit Category" : "Add New Category"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => {
                    const value = event.target.value;
                    setName(value);

                    if (!editingSlug) {
                      setSlug(generateSlug(value));
                    }
                  }}
                  required
                  maxLength={100}
                  placeholder="Example: Wedding Catering"
                  disabled={actionLoading}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Slug
                </label>

                <input
                  type="text"
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  required
                  maxLength={120}
                  placeholder="wedding-catering"
                  disabled={actionLoading}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  required
                  rows={3}
                  maxLength={1000}
                  placeholder="Describe this category..."
                  disabled={actionLoading}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) =>
                    setIsActive(event.target.checked)
                  }
                  disabled={actionLoading}
                  className="h-4 w-4"
                />
                Active Category
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-lg bg-[#173d2b] px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                >
                  {actionLoading
                    ? "Please wait..."
                    : editingSlug
                      ? "Update Category"
                      : "Create Category"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={actionLoading}
                  className="rounded-lg bg-gray-200 px-5 py-3 font-semibold text-gray-700 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Categories Table */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-5">
            <h3 className="text-xl font-bold text-[#173d2b]">
              All Categories
            </h3>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(true);
                setError("");
              }}
              disabled={actionLoading}
              className="rounded-lg bg-[#173d2b] px-5 py-2 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
            >
              + Add Category
            </button>
          </div>

          {error && (
            <p className="mx-6 mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-6 py-4">Category Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading categories...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No categories available yet.
                    </td>
                  </tr>
                ) : (
                  categories.map((category) => (
                    <tr
                      key={category._id}
                      className="border-t border-gray-100"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">
                          {category.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {category.slug}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {category.description}
                      </td>

                      <td className="px-6 py-4">
                        {category.isActive ? (
                          <span className="font-medium text-green-700">
                            Active
                          </span>
                        ) : (
                          <span className="font-medium text-red-600">
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(category)}
                            disabled={actionLoading}
                            className="rounded-lg bg-yellow-500 px-3 py-2 text-sm font-medium text-white hover:bg-yellow-600 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(category.slug)}
                            disabled={actionLoading}
                            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            {actionLoading ? "Please wait..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}