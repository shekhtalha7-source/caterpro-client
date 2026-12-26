
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

interface CateringPackage {
  _id: string;
  name: string;
  slug: string;
  description: string;
  pricePerPerson: number;
  menuItems: {
    name: string;
    description?: string;
  }[];
  isAvailable: boolean;
}

interface EventLocation {
  address: string;
  city: string;
  additionalDetails?: string;
}

function NewBookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const packageSlug = searchParams.get("package") || "";

  const [selectedPackage, setSelectedPackage] =
    useState<CateringPackage | null>(null);

  const [packageLoading, setPackageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [guestCount, setGuestCount] = useState("50");
  const [eventDate, setEventDate] = useState("");

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");

  // NEW: Minimum event date (tomorrow)
  const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);

const minEventDate = [
  tomorrow.getFullYear(),
  String(tomorrow.getMonth() + 1).padStart(2, "0"),
  String(tomorrow.getDate()).padStart(2, "0"),
].join("-");

  

  // Load selected package
  useEffect(() => {
    let active = true;

    async function loadPackage() {
      if (!packageSlug) {
        setError("Please select a catering package first.");
        setPackageLoading(false);
        return;
      }

      try {
        setPackageLoading(true);
        setError("");

        const result = await apiRequest<CateringPackage>(
          `/packages/${encodeURIComponent(packageSlug)}`
        );

        if (!active) return;

        setSelectedPackage(result);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load package."
        );
      } finally {
        if (active) {
          setPackageLoading(false);
        }
      }
    }

    if (!authLoading && user?.role === "customer") {
      void loadPackage();
    }

    return () => {
      active = false;
    };
  }, [packageSlug, authLoading, user]);

  // Authentication and role check
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "customer") {
      router.replace("/dashboard");
    }
  }, [user, authLoading, router]);

  // Submit booking
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!selectedPackage) {
      setError("Please select a valid package.");
      return;
    }

    if (!guestCount || Number(guestCount) < 1) {
      setError("Guest count must be at least 1.");
      return;
    }

    if (!eventDate || eventDate < minEventDate) {
      setError("Please select a future event date.");
      return;
    }

    if (!address.trim() || !city.trim()) {
      setError("Address and city are required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const eventLocation: EventLocation = {
        address: address.trim(),
        city: city.trim(),
      };

      if (additionalDetails.trim()) {
        eventLocation.additionalDetails =
          additionalDetails.trim();
      }

      await apiRequest("/bookings", {
        method: "POST",
        body: {
          packageSlug: selectedPackage.slug,
          guestCount: Number(guestCount),
          eventDate: new Date(
            `${eventDate}T00:00:00`
          ).toISOString(),
          eventLocation,
          specialRequirements: specialRequirements.trim(),
        },
      });

      router.push("/customer/bookings");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Booking creation failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || packageLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </main>
    );
  }

  if (!user || user.role !== "customer") {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/services"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Services
        </Link>

        <h1 className="mt-5 text-3xl font-bold text-gray-900">
          Create Your Booking
        </h1>

        <p className="mt-2 text-gray-600">
          Fill in your event information to book this package.
        </p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {!selectedPackage ? (
          <div className="mt-6 rounded-lg bg-white p-6 shadow">
            <p className="text-gray-700">
              Package information could not be loaded.
            </p>

            <Link
              href="/services"
              className="mt-3 inline-block text-blue-600 hover:underline"
            >
              Browse Packages
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-6 rounded-xl bg-white p-6 shadow"
          >
            {/* Selected package */}
            <section className="rounded-lg bg-gray-100 p-4">
              <h2 className="text-xl font-semibold">
                {selectedPackage.name}
              </h2>

              <p className="mt-2 text-gray-600">
                {selectedPackage.description}
              </p>

              <p className="mt-3 font-semibold text-gray-900">
                ৳{selectedPackage.pricePerPerson} per person
              </p>
            </section>

            {/* Guest count */}
            <div>
              <label
                htmlFor="guestCount"
                className="mb-2 block font-medium"
              >
                Number of Guests
              </label>

              <input
                id="guestCount"
                type="number"
                min="1"
                value={guestCount}
                onChange={(e) =>
                  setGuestCount(e.target.value)
                }
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* Event date */}
            <div>
              <label
                htmlFor="eventDate"
                className="mb-2 block font-medium"
              >
                Event Date
              </label>

              <input
                id="eventDate"
                type="date"
                value={eventDate}
                min={minEventDate}
                onChange={(e) =>
                  setEventDate(e.target.value)
                }
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="mb-2 block font-medium"
              >
                Event Address
              </label>

              <input
                id="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                maxLength={250}
                placeholder="Enter event address"
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* City */}
            <div>
              <label
                htmlFor="city"
                className="mb-2 block font-medium"
              >
                City
              </label>

              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                placeholder="Enter city"
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* Additional details */}
            <div>
              <label
                htmlFor="additionalDetails"
                className="mb-2 block font-medium"
              >
                Additional Location Details (Optional)
              </label>

              <textarea
                id="additionalDetails"
                value={additionalDetails}
                onChange={(e) =>
                  setAdditionalDetails(e.target.value)
                }
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* Special requirements */}
            <div>
              <label
                htmlFor="specialRequirements"
                className="mb-2 block font-medium"
              >
                Special Requirements (Optional)
              </label>

              <textarea
                id="specialRequirements"
                value={specialRequirements}
                onChange={(e) =>
                  setSpecialRequirements(e.target.value)
                }
                rows={4}
                placeholder="Any food preferences or special arrangements?"
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {/* Estimated total */}
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-gray-700">
                Estimated Total
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-700">
                ৳
                {(
                  selectedPackage.pricePerPerson *
                  (Number(guestCount) || 0)
                ).toLocaleString("en-BD")}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Final amount will be calculated by the server.
              </p>
            </div>

            <button
              type="submit"
              disabled={
                submitting || !selectedPackage.isAvailable
              }
              className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Creating Booking..."
                : "Confirm Booking"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function NewBookingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p>Loading booking form...</p>
        </main>
      }
    >
      <NewBookingForm />
    </Suspense>
  );
}
