
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL;

type Package = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  pricePerPerson: number;
  minGuests?: number;
  image?: string;
  categoryId?: string;
  isAvailable?: boolean;
};

type Category = {
  _id: string;
  name: string;
};

type Status = "loading" | "error" | "ready";

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadPackages() {
      try {
        if (!API) {
          throw new Error("Backend API URL is missing.");
        }

        const response = await fetch(`${API}/packages/available`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Package request failed: ${response.status}`);
        }

        const json = await response.json();
        const list: Package[] = json.data ?? [];

        setPackages(list.slice(0, 3));
        setStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Failed to load packages:", error);
        setStatus("error");
      }
    }

    async function loadCategories() {
      try {
        if (!API) return;

        const response = await fetch(`${API}/categories`, {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const json = await response.json();
        const list: Category[] = json.data ?? [];

        const categoryMap = Object.fromEntries(
          list.map((category) => [category._id, category.name])
        );

        setCategories(categoryMap);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to load categories:", error);
        }
      }
    }

    loadPackages();
    loadCategories();

    return () => controller.abort();
  }, []);

  const box =
    "rounded-2xl border border-[#284537] bg-[#10291f] p-10 text-center text-[#b9c7c0]";

  return (
    <section
      aria-labelledby="packages-heading"
      className="bg-[#081c15] py-20 text-[#f5f1e6]"
    >
      <div className="mx-auto max-w-7xl px-6">
        <h2
          id="packages-heading"
          className="mb-10 font-serif text-3xl font-bold sm:text-4xl"
        >
          Featured Catering Packages
        </h2>

        {status === "loading" && (
          <p role="status" className={box}>
            Loading packages...
          </p>
        )}

        {status === "error" && (
          <p role="alert" className={box}>
            Could not load packages. Please refresh the page.
          </p>
        )}

        {status === "ready" && packages.length === 0 && (
          <p className={box}>
            No packages available yet.
          </p>
        )}

        {status === "ready" && packages.length > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg._id}
                className="flex flex-col gap-3 rounded-2xl border border-[#284537] bg-[#10291f] p-6 transition hover:border-[#e2bd74] motion-safe:hover:-translate-y-1"
              >
                {pkg.image ? (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-[#173a2c] text-[#b9c7c0]">
                    No image
                  </div>
                )}

                <p className="text-sm text-[#e2bd74]">
                  {pkg.categoryId
                    ? categories[pkg.categoryId] ?? "Catering"
                    : "Catering"}
                </p>

                <h3 className="font-serif text-xl font-bold">
                  {pkg.name}
                </h3>

                <p className="line-clamp-2 flex-1 text-[#b9c7c0]">
                  {pkg.description}
                </p>

                <div className="flex flex-wrap justify-between gap-2">
                  <strong>
                    ৳{pkg.pricePerPerson} / person
                  </strong>

                  {pkg.minGuests && (
                    <span>Min. {pkg.minGuests} guests</span>
                  )}
                </div>

                <Link
                  href={`/services/${pkg.slug}`}
                  className="rounded-lg border border-[#e2bd74] py-3 text-center font-semibold text-[#e2bd74] hover:bg-[#e2bd74] hover:text-[#102018]"
                >
                  View Details
                </Link>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/services"
            className="inline-block rounded-lg bg-[#e2bd74] px-8 py-3 font-semibold text-[#102018] hover:bg-[#f3d99f]"
          >
            View All Catering Packages
          </Link>
        </div>
      </div>
    </section>
  );
}
