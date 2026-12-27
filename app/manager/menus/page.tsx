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

interface MenuItem {
  name: string;
  description?: string;
}

interface Menu {
  _id: string;
  managerId: string;
  name: string;
  description: string;
  items: MenuItem[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MenuForm {
  name: string;
  description: string;
  items: MenuItem[];
  isActive: boolean;
}

const initialForm: MenuForm = {
  name: "",
  description: "",
  items: [{ name: "", description: "" }],
  isActive: true,
};

export default function ManagerMenusPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [menuToDelete, setMenuToDelete] = useState<Menu | null>(null);

  const [form, setForm] = useState<MenuForm>(initialForm);

  // Load logged-in manager's menus
  const loadMenus = useCallback(async () => {
    try {
      setError("");
      const data = await apiRequest<Menu[]>("/menus/my-menus");
      setMenus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menus");
    } finally {
      setLoading(false);
    }
  }, []);

  // Role-based access check and initial data load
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

      await loadMenus();
    };

    void startLoading();

    return () => {
      isCancelled = true;
    };
  }, [authLoading, user, router, loadMenus]);

  // Open create form
  const handleCreate = () => {
    setEditingMenu(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open edit dialog
  const handleEdit = (menu: Menu) => {
    setShowForm(false);
    setEditingMenu(menu);
    setForm({
      name: menu.name,
      description: menu.description,
      items:
        menu.items.length > 0
          ? menu.items.map((item) => ({
              name: item.name,
              description: item.description || "",
            }))
          : [{ name: "", description: "" }],
      isActive: menu.isActive,
    });
    setError("");
    setSuccess("");
  };

  // Close edit dialog without saving
  const handleCloseEditDialog = () => {
    if (saving) return;

    setEditingMenu(null);
    setForm(initialForm);
    setError("");
  };

  // Update a food item field
  const handleItemChange = (
    index: number,
    field: "name" | "description",
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  // Add a food item row
  const addItem = () => {
    setForm((previous) => ({
      ...previous,
      items: [...previous.items, { name: "", description: "" }],
    }));
  };

  // Remove a food item row
  const removeItem = (index: number) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  // Create or update a menu
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    const trimmedName = form.name.trim();
    const trimmedDescription = form.description.trim();

    if (!trimmedName) {
      setError("Menu name is required.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Menu name must be 100 characters or fewer.");
      return;
    }

    if (!trimmedDescription) {
      setError("Menu description is required.");
      return;
    }

    if (trimmedDescription.length > 500) {
      setError("Menu description must be 500 characters or fewer.");
      return;
    }

    const validItems: MenuItem[] = [];

    for (let i = 0; i < form.items.length; i++) {
      const rawName = form.items[i].name.trim();
      const rawDescription = form.items[i].description?.trim() || "";

      if (!rawName && !rawDescription) {
        continue;
      }

      if (!rawName) {
        setError(`Menu item ${i + 1} name is required.`);
        return;
      }

      if (rawName.length > 100) {
        setError(`Menu item ${i + 1} name must be 100 characters or fewer.`);
        return;
      }

      if (rawDescription.length > 250) {
        setError(
          `Menu item ${i + 1} description must be 250 characters or fewer.`
        );
        return;
      }

      validItems.push({
        name: rawName,
        ...(rawDescription ? { description: rawDescription } : {}),
      });
    }

    if (validItems.length === 0) {
      setError("Add at least one menu item.");
      return;
    }

    const payload = {
      name: trimmedName,
      description: trimmedDescription,
      items: validItems,
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingMenu) {
        await apiRequest<Menu>(
          `/menus/${encodeURIComponent(editingMenu._id)}`,
          {
            method: "PATCH",
            body: payload,
          }
        );

        setSuccess("Menu updated successfully!");
      } else {
        await apiRequest<Menu>("/menus", {
          method: "POST",
          body: payload,
        });

        setSuccess("Menu created successfully!");
      }

      setShowForm(false);
      setEditingMenu(null);
      setForm(initialForm);

      await loadMenus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save menu");
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate a menu
  const handleToggleStatus = async (menu: Menu) => {
    if (actionLoading) return;

    try {
      setActionLoading(menu._id);
      setError("");
      setSuccess("");

      await apiRequest<Menu>(
        `/menus/${encodeURIComponent(menu._id)}/status`,
        {
          method: "PATCH",
          body: { isActive: !menu.isActive },
        }
      );

      setSuccess(
        `Menu ${!menu.isActive ? "activated" : "deactivated"} successfully.`
      );

      await loadMenus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update menu status"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Open the delete confirmation dialog (no API request yet)
  const handleDelete = (menu: Menu) => {
    if (actionLoading) return;

    setError("");
    setSuccess("");
    setMenuToDelete(menu);
  };

  // Confirm and delete the menu
  const confirmDelete = async () => {
    if (!menuToDelete || actionLoading) return;

    const targetMenu = menuToDelete;

    try {
      setActionLoading(targetMenu._id);
      setError("");
      setSuccess("");

      await apiRequest<Menu>(
        `/menus/${encodeURIComponent(targetMenu._id)}`,
        { method: "DELETE" }
      );

      setMenuToDelete(null);
      setSuccess("Menu deleted successfully.");

      await loadMenus();
    } catch (err) {
      // Keep the dialog open so the manager can see the failure
      setError(err instanceof Error ? err.message : "Failed to delete menu");
    } finally {
      setActionLoading(null);
    }
  };

  // Guard while authenticating or redirecting
  if (authLoading || !user || user.role !== "cateringManager") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading menus...
      </main>
    );
  }

  const activeMenus = menus.filter((menu) => menu.isActive);
  const inactiveMenus = menus.filter((menu) => !menu.isActive);

  const isDeleting =
    menuToDelete !== null && actionLoading === menuToDelete._id;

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
            <p className="mt-1 text-sm text-gray-400">Menu Management</p>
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
              Manage Menus
            </h1>

            <p className="mt-3 text-gray-400">
              Create, organize, and manage your reusable food menus and items.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16] transition hover:bg-[#c7a45e]"
          >
            + Create New Menu
          </button>
        </div>

        {/* Status Messages */}
        {error && !editingMenu && !menuToDelete && (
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
            <p className="text-sm text-gray-400">Total Menus</p>
            <h2 className="mt-3 text-3xl font-bold text-[#D9B76E]">
              {loading ? "..." : menus.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Active Menus</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {loading ? "..." : activeMenus.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <p className="text-sm text-gray-400">Inactive Menus</p>
            <h2 className="mt-3 text-3xl font-bold text-red-400">
              {loading ? "..." : inactiveMenus.length}
            </h2>
          </div>
        </div>

        {/* Create Form */}
        {showForm && !editingMenu && (
          <section className="mt-10 rounded-2xl border border-[#D9B76E]/30 bg-[#0D2920] p-6 sm:p-8">
            <div className="mb-7 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-[#D9B76E]">
                Create Menu
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingMenu(null);
                  setForm(initialForm);
                  setError("");
                }}
                className="text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Menu Name */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Menu Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  maxLength={100}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Royal Wedding Feast Menu"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                />
              </div>

              {/* Menu Description */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Menu Description
                </label>

                <textarea
                  value={form.description}
                  maxLength={500}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe the dishes, cuisine style, or occasion for this menu..."
                  rows={4}
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-white outline-none focus:border-[#D9B76E]"
                />
              </div>

              {/* Food Items */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#D9B76E]">
                    Menu Items
                  </h3>

                  <button
                    type="button"
                    onClick={addItem}
                    className="rounded-lg border border-[#D9B76E]/50 px-4 py-2 text-sm text-[#D9B76E] hover:bg-[#D9B76E]/10"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-4">
                  {form.items.map((item, index) => (
                    <div
                      key={index}
                      className="grid gap-3 rounded-xl border border-white/10 bg-[#071C16] p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <input
                        type="text"
                        value={item.name}
                        maxLength={100}
                        onChange={(event) =>
                          handleItemChange(index, "name", event.target.value)
                        }
                        placeholder="Food item name"
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-3 text-white outline-none focus:border-[#D9B76E]"
                      />

                      <input
                        type="text"
                        value={item.description || ""}
                        maxLength={250}
                        onChange={(event) =>
                          handleItemChange(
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
                        onClick={() => removeItem(index)}
                        disabled={form.items.length === 1}
                        className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/20 disabled:opacity-30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Status */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      isActive: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#D9B76E]"
                />

                <span className="text-sm text-gray-300">
                  Set this menu as active
                </span>
              </label>

              {/* Form Actions */}
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] hover:bg-[#c7a45e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Create Menu"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingMenu(null);
                    setForm(initialForm);
                    setError("");
                  }}
                  className="rounded-lg border border-white/20 px-7 py-3 text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Menu List */}
        <section className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Your Menus</h2>

            <span className="text-sm text-gray-400">
              {menus.length} {menus.length === 1 ? "Menu" : "Menus"}
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-12 text-center text-gray-400">
              Loading your menus...
            </div>
          ) : menus.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-12 text-center">
              <h3 className="text-xl font-semibold">No Menus Yet</h3>

              <p className="mt-3 text-gray-400">
                Start by creating your first food menu.
              </p>

              <button
                type="button"
                onClick={handleCreate}
                className="mt-6 rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16]"
              >
                Create Your First Menu
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {menus.map((menu) => (
                <div
                  key={menu._id}
                  className="flex flex-col rounded-2xl border border-white/10 bg-[#0D2920] p-6 transition hover:border-[#D9B76E]/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold">{menu.name}</h3>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        menu.isActive
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {menu.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-400">
                    {menu.description}
                  </p>

                  <div className="mt-5 flex-1 border-t border-white/10 pt-5">
                    <p className="text-sm font-semibold text-gray-300">
                      Menu Items ({menu.items.length})
                    </p>

                    <ul className="mt-3 space-y-2">
                      {menu.items.slice(0, 4).map((item, index) => (
                        <li
                          key={`${menu._id}-${index}`}
                          className="text-sm text-gray-400"
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-[#D9B76E]">•</span>
                            <div>
                              <span className="text-gray-200">{item.name}</span>
                              {item.description && (
                                <p className="text-xs text-gray-500">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {menu.items.length > 4 && (
                      <p className="mt-2 text-xs text-gray-500">
                        +{menu.items.length - 4} more items
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(menu)}
                      disabled={actionLoading !== null}
                      className="rounded-lg border border-[#D9B76E]/40 px-3 py-2 text-sm font-medium text-[#D9B76E] hover:bg-[#D9B76E]/10 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(menu)}
                      disabled={actionLoading !== null}
                      className="rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 disabled:opacity-50"
                    >
                      {actionLoading === menu._id
                        ? "Please wait..."
                        : menu.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(menu)}
                      disabled={actionLoading !== null}
                      className="col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {actionLoading === menu._id
                        ? "Please wait..."
                        : "Delete Menu"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>

      {/* Edit Menu Dialog */}
      <Dialog
        open={editingMenu !== null}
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
                Edit Menu
              </DialogTitle>

              <DialogDescription className="text-sm text-gray-400">
                Update the details for{" "}
                <span className="font-medium text-white">
                  {editingMenu?.name}
                </span>
                .
              </DialogDescription>
            </div>

            <DialogClose
              disabled={saving}
              aria-label="Close edit menu dialog"
              className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9B76E]/40 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </DialogClose>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              {/* Menu Name */}
              <div>
                <label
                  htmlFor="edit-menu-name"
                  className="mb-2 block text-sm font-medium text-gray-200"
                >
                  Menu Name
                </label>

                <input
                  id="edit-menu-name"
                  type="text"
                  value={form.name}
                  maxLength={100}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Royal Wedding Feast Menu"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {/* Menu Description */}
              <div>
                <label
                  htmlFor="edit-menu-description"
                  className="mb-2 block text-sm font-medium text-gray-200"
                >
                  Menu Description
                </label>

                <textarea
                  id="edit-menu-description"
                  value={form.description}
                  maxLength={500}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe the dishes, cuisine style, or occasion for this menu..."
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
                    onClick={addItem}
                    disabled={saving}
                    className="rounded-lg border border-[#D9B76E]/50 px-4 py-2 text-sm text-[#D9B76E] transition hover:bg-[#D9B76E]/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-3">
                  {form.items.map((item, index) => (
                    <div
                      key={index}
                      className="grid gap-3 rounded-xl border border-white/10 bg-[#071C16] p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <input
                        type="text"
                        aria-label={`Menu item ${index + 1} name`}
                        value={item.name}
                        maxLength={100}
                        onChange={(event) =>
                          handleItemChange(index, "name", event.target.value)
                        }
                        placeholder="Food item name"
                        disabled={saving}
                        className="rounded-lg border border-white/10 bg-[#0D2920] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <input
                        type="text"
                        aria-label={`Menu item ${index + 1} description`}
                        value={item.description || ""}
                        maxLength={250}
                        onChange={(event) =>
                          handleItemChange(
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
                        onClick={() => removeItem(index)}
                        disabled={saving || form.items.length === 1}
                        className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Status */}
              <label
                htmlFor="edit-menu-active"
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#071C16] px-4 py-3"
              >
                <input
                  id="edit-menu-active"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      isActive: event.target.checked,
                    }))
                  }
                  disabled={saving}
                  className="h-4 w-4 accent-[#D9B76E] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <span className="text-sm text-gray-300">
                  Set this menu as active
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
                {saving ? "Updating..." : "Update Menu"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Menu Confirmation Dialog */}
      <AlertDialog
        open={menuToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setMenuToDelete(null);
          }
        }}
      >
        <AlertDialogContent className="border border-[#D9B76E]/30 bg-[#0D2920] text-white ring-0 data-[size=default]:sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-[#D9B76E]">
              Delete this menu?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6 text-gray-300">
              You are about to delete{" "}
              <span className="font-semibold text-white">
                &ldquo;{menuToDelete?.name}&rdquo;
              </span>
              . This will permanently remove the menu and all of its food
              items. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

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
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Yes, Delete Menu"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
