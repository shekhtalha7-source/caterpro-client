"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/app/context/AuthContext";
import PackageFinder, {
  emptyFilters,
  filterPackages,
} from "../components/shared/PackageFinder";

interface MenuItem {
  name: string;
  description?: string;
}

interface CateringPackage {
  _id: string;
  name: string;
  slug: string;
  description: string;
  pricePerPerson: number;
  menuItems: MenuItem[];
  isAvailable: boolean;
}

// NEW: Favorite response type
interface FavoritePackage {
  package: {
    _id: string;
  };
}

export default function ServicesPage() {
  const { user, loading: authLoading } = useAuth();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // NEW: Favorite states
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  // NEW: Search and filter
  const [filters, setFilters] = useState(emptyFilters);
  const visiblePackages = filterPackages(packages, filters, favoriteIds);

  // Load Packages
  useEffect(() => {
    let isMounted = true;

    const loadPackages = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<CateringPackage[]>(
          "/packages/available"
        );

        if (isMounted) {
          setPackages(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load catering packages."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadPackages();

    return () => {
      isMounted = false;
    };
  }, []);

  // NEW: Load Customer Favorites
  useEffect(() => {
    if (authLoading || user?.role !== "customer") return;

    let isMounted = true;

    const loadFavorites = async () => {
      try {
        setFavoriteLoading(true);

        const data = await apiRequest<FavoritePackage[]>("/favorites");

        if (isMounted) {
          setFavoriteIds(
            Array.isArray(data)
              ? data.map((item) => item.package._id)
              : []
          );
        }
      } catch {
        if (isMounted) {
          setFavoriteError("Could not load your saved favorites.");
        }
      } finally {
        if (isMounted) {
          setFavoriteLoading(false);
        }
      }
    };

    void loadFavorites();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  // NEW: Add or Remove Favorite
  const handleFavorite = async (packageId: string) => {
    if (user?.role !== "customer") return;

    try {
      setProcessingId(packageId);
      setFavoriteError("");

      const alreadyFavorite = favoriteIds.includes(packageId);

      if (alreadyFavorite) {
        await apiRequest(`/favorites/${packageId}`, {
          method: "DELETE",
        });

        setFavoriteIds((previous) =>
          previous.filter((id) => id !== packageId)
        );
      } else {
        await apiRequest(`/favorites/${packageId}`, {
          method: "POST",
        });

        setFavoriteIds((previous) =>
          previous.includes(packageId)
            ? previous
            : [...previous, packageId]
        );
      }
    } catch (err) {
      setFavoriteError(
        err instanceof Error
          ? err.message
          : "Failed to update favorite."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatPrice = (price: number) => {
    return `৳${Number(price).toLocaleString("en-BD")}`;
  };

  return (
    <main className="min-h-screen bg-[#071C16] text-white">

      {/* Page Header */}
      <section className="border-b border-white/10 bg-[#0D2920] px-6 py-10 text-center">
        <p className="text-sm tracking-[0.25em] text-[#D9B76E]">
          CATERPRO SERVICES
        </p>

        <h1 className="mt-4 text-3xl font-bold sm:text-5xl">
          Explore Our Catering Packages
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-gray-400">
          Discover our catering packages and choose the perfect menu
          for your special occasion.
        </p>
      </section>

      {/* Packages */}
      <section className="mx-auto max-w-7xl px-6 py-12">

        {/* NEW: Favorite Error */}
        {favoriteError && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {favoriteError}
          </div>
        )}

        {/* NEW: Search Segment */}
        {!loading && !error && packages.length > 0 && (
          <>
            <PackageFinder
              filters={filters}
              setFilters={setFilters}
              isCustomer={user?.role === "customer"}
            />

            {visiblePackages.length === 0 && (
              <p className="text-center text-gray-400">
                No package found. Try another word or price.
              </p>
            )}
          </>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-10 text-center text-gray-400">
            Loading catering packages...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-center text-red-300">
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-10 text-center">
            <h2 className="text-2xl font-bold">
              No Packages Available
            </h2>

            <p className="mt-3 text-gray-400">
              Our catering packages are currently unavailable.
              Please check again later.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-[#D9B76E] px-6 py-3 font-semibold text-[#071C16]"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {visiblePackages.map((item) => {
              const isFavorite = favoriteIds.includes(item._id);
              const isProcessing = processingId === item._id;

              return (
                <article
                  key={item._id}
                  className="relative flex flex-col rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-7 transition hover:border-[#D9B76E]/60"
                >

                  {/* NEW: Favorite Button */}
                  {user?.role === "customer" && (
                    <button
                      type="button"
                      onClick={() => void handleFavorite(item._id)}
                      disabled={isProcessing || favoriteLoading}
                      aria-label={
                        isFavorite
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                      title={
                        isFavorite
                          ? "Remove from Favorites"
                          : "Add to Favorites"
                      }
                      className={`absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border text-2xl transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isFavorite
                          ? "border-red-400 bg-red-500/20 text-red-400"
                          : "border-white/20 bg-white/5 text-gray-300 hover:border-red-400 hover:text-red-400"
                      }`}
                    >
                      {isProcessing ? "…" : isFavorite ? "♥" : "♡"}
                    </button>
                  )}

                  <div>
                    <p className="pr-12 text-xs font-semibold tracking-widest text-[#D9B76E]">
                      CATERING PACKAGE
                    </p>

                    <h2 className="mt-3 pr-8 text-2xl font-bold">
                      {item.name}
                    </h2>

                    <p className="mt-4 text-sm leading-7 text-gray-400">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm text-gray-400">
                      Price per person
                    </p>

                    <p className="mt-1 text-3xl font-bold text-[#D9B76E]">
                      {formatPrice(item.pricePerPerson)}
                    </p>
                  </div>

                  {item.menuItems?.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-semibold">
                        Menu Highlights
                      </h3>

                      <ul className="mt-3 space-y-2">
                        {item.menuItems.map((menu, index) => (
                          <li
                            key={`${menu.name}-${index}`}
                            className="text-sm text-gray-400"
                          >
                            <span className="mr-2 text-[#D9B76E]">
                              ✓
                            </span>

                            {menu.name}

                            {menu.description && (
                              <span className="block pl-5 text-xs text-gray-500">
                                {menu.description}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-auto pt-8">
                    <Link
                      href={`/customer/bookings/new?package=${encodeURIComponent(item.slug)}`}
                      className="block rounded-lg bg-[#D9B76E] px-5 py-3 text-center font-semibold text-[#071C16] transition hover:bg-[#E8C985]"
                    >
                      Book This Package
                    </Link>
                  </div>

                </article>
              );
            })}

          </div>
        )}

        {/* NEW: Favorites Page Link */}
        {user?.role === "customer" && (
          <div className="mt-10 text-center">
            <Link
              href="/customer/favorites"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9B76E]/40 px-6 py-3 font-semibold text-[#D9B76E] transition hover:bg-[#D9B76E]/10"
            >
              ♥ View My Favorites
            </Link>
          </div>
        )}

      </section>
    </main>
  );
}