
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

// NEW: Favorite package data type
interface FavoritePackage {
  favoriteId: string;
  createdAt: string;
  package: {
    _id: string;
    name: string;
    slug: string;
    description: string;
    pricePerPerson: number;
    isAvailable: boolean;
    menuItems?: {
      name: string;
      description?: string;
    }[];
  };
}

export default function FavoritesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  // NEW: Favorites states
  const [favorites, setFavorites] = useState<FavoritePackage[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  // NEW: Load Customer Favorites
  const loadFavorites = useCallback(async () => {
    try {
      setError("");

      const result = await apiRequest<FavoritePackage[]>("/favorites");

      setFavorites(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load favorites."
      );
    } finally {
      setFetching(false);
    }
  }, []);

  // Authentication and initial data loading
  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(() => {
      if (!user) {
        router.replace("/login");
        return;
      }

      if (user.role !== "customer") {
        router.replace("/dashboard");
        return;
      }

      void loadFavorites();
    }, 0);

    return () => clearTimeout(timer);
  }, [user, loading, router, loadFavorites]);

  // NEW: Remove Favorite
  const handleRemoveFavorite = async (packageId: string) => {
    try {
      setRemovingId(packageId);
      setError("");

      await apiRequest(`/favorites/${packageId}`, {
        method: "DELETE",
      });

      setFavorites((previous) =>
        previous.filter(
          (item) => item.package._id !== packageId
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove favorite."
      );
    } finally {
      setRemovingId(null);
    }
  };

  // Authentication loading
  if (loading || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
          <p className="text-sm text-gray-500">
            Loading your favorites...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Your Collection
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            My Favorites
          </h1>

          <p className="mt-2 text-gray-500">
            Keep your favorite catering packages in one place.
          </p>
        </div>

        {/* Favorites Overview */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Saved Packages
                </p>

                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {fetching ? "..." : favorites.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">
                ♥
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Your Account
                </p>

                <p className="mt-2 text-lg font-bold capitalize text-gray-900">
                  {user.role}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl">
                👤
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => void loadFavorites()}
              className="ml-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading Favorites */}
        {fetching ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <p className="text-sm text-gray-500">
              Loading your saved packages...
            </p>
          </div>
        ) : favorites.length === 0 ? (

          /* Empty Favorites State */
          <section className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
              <span className="text-4xl text-red-500">♡</span>
            </div>

            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              Your favorites are waiting!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              You haven not saved any catering packages yet.
              Explore our services and discover packages you love.
            </p>

            <Link
              href="/services"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
            >
              Explore Catering Packages →
            </Link>
          </section>

        ) : (

          /* NEW: Favorite Packages List */
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((favorite) => {
              const packageData = favorite.package;

              return (
                <article
                  key={favorite.favoriteId}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="flex h-36 items-center justify-center bg-green-50">
                    <span className="text-5xl">🍽️</span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-gray-900">
                        {packageData.name}
                      </h2>

                      <span className="text-xl text-red-500">
                        ♥
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                      {packageData.description}
                    </p>

                    <p className="mt-4 text-lg font-bold text-green-700">
                      ৳{packageData.pricePerPerson.toLocaleString("en-BD")}
                      <span className="text-sm font-normal text-gray-500">
                        {" "} / person
                      </span>
                    </p>

                    <div className="mt-5 flex flex-col gap-3">
                      <Link
                        href={`/customer/bookings/new?package=${encodeURIComponent(packageData.slug)}`}
                        className="rounded-lg bg-green-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-green-700"
                      >
                        Book This Package
                      </Link>

                      <button
                        onClick={() =>
                          void handleRemoveFavorite(packageData._id)
                        }
                        disabled={removingId === packageData._id}
                        className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {removingId === packageData._id
                          ? "Removing..."
                          : "Remove Favorite"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Helpful Note */}
        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <span className="text-xl">💡</span>

            <div>
              <h3 className="font-semibold text-blue-900">
                Save Packages You Love
              </h3>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Your saved catering packages are stored in your
                account. You can remove them whenever you want.
              </p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
