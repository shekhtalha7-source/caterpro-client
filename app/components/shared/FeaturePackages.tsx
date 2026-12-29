
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL;

type CateringPackage = {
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
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("loading");

  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Load packages and categories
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
        const list: CateringPackage[] = json.data ?? [];

        // Show ALL available packages
        setPackages(list);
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

  // Update arrow states
  useEffect(() => {
    const element = carouselRef.current;

    if (!element) return;

    const updateArrows = () => {
      setCanScrollLeft(element.scrollLeft > 5);

      setCanScrollRight(
        element.scrollLeft + element.clientWidth <
          element.scrollWidth - 5
      );
    };

    updateArrows();

    element.addEventListener("scroll", updateArrows);
    window.addEventListener("resize", updateArrows);

    return () => {
      element.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [packages]);

  // Previous packages
  const scrollPrevious = () => {
    carouselRef.current?.scrollBy({
      left: -carouselRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  // Next packages
  const scrollNext = () => {
    carouselRef.current?.scrollBy({
      left: carouselRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  const box =
    "rounded-2xl border border-[#284537] bg-[#10291f] p-10 text-center text-[#b9c7c0]";

  return (
    <section
      aria-labelledby="packages-heading"
      className="bg-[#081c15] py-20 text-[#f5f1e6]"
    >
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#e2bd74]">
              Discover Our Services
            </p>

            <h2
              id="packages-heading"
              className="font-serif text-3xl font-bold sm:text-4xl"
            >
              Featured Catering Packages
            </h2>
          </div>

          {/* Navigation Arrows */}
          {status === "ready" && packages.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={scrollPrevious}
                disabled={!canScrollLeft}
                aria-label="Previous packages"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e2bd74] text-xl text-[#e2bd74] transition hover:bg-[#e2bd74] hover:text-[#102018] disabled:cursor-not-allowed disabled:opacity-30"
              >
                ←
              </button>

              <button
                type="button"
                onClick={scrollNext}
                disabled={!canScrollRight}
                aria-label="Next packages"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e2bd74] text-xl text-[#e2bd74] transition hover:bg-[#e2bd74] hover:text-[#102018] disabled:cursor-not-allowed disabled:opacity-30"
              >
                →
              </button>
            </div>
          )}
        </div>

        {/* Loading */}
        {status === "loading" && (
          <p role="status" className={box}>
            Loading packages...
          </p>
        )}

        {/* Error */}
        {status === "error" && (
          <p role="alert" className={box}>
            Could not load packages. Please refresh the page.
          </p>
        )}

        {/* Empty */}
        {status === "ready" && packages.length === 0 && (
          <p className={box}>
            No packages available yet.
          </p>
        )}

        {/* Horizontal Package Carousel */}
        {status === "ready" && packages.length > 0 && (
          <div
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {packages.map((pkg) => (
              <article
                key={pkg._id}
                className="flex w-full shrink-0 snap-start flex-col gap-3 rounded-2xl border border-[#284537] bg-[#10291f] p-6 transition duration-300 hover:border-[#e2bd74] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
              >
                {/* Package Image */}
                {pkg.image ? (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    loading="lazy"
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-[#173a2c] text-[#b9c7c0]">
                    No image
                  </div>
                )}

                {/* Category */}
                <p className="text-sm font-medium text-[#e2bd74]">
                  {pkg.categoryId
                    ? categories[pkg.categoryId] ?? "Catering"
                    : "Catering"}
                </p>

                {/* Package Name */}
                <h3 className="font-serif text-xl font-bold">
                  {pkg.name}
                </h3>

                {/* Description */}
                <p className="line-clamp-2 flex-1 text-[#b9c7c0]">
                  {pkg.description}
                </p>

                {/* Price and Guests */}
                <div className="flex flex-wrap justify-between gap-2 border-t border-[#284537] pt-4">
                  <strong className="text-[#f5f1e6]">
                    ৳{pkg.pricePerPerson} / person
                  </strong>

                  {pkg.minGuests && (
                    <span className="text-sm text-[#b9c7c0]">
                      Min. {pkg.minGuests} guests
                    </span>
                  )}
                </div>

                {/* Details */}
                <Link
                  href={`/services/${pkg.slug}`}
                  className="mt-2 rounded-lg border border-[#e2bd74] py-3 text-center font-semibold text-[#e2bd74] transition hover:bg-[#e2bd74] hover:text-[#102018]"
                >
                  View Details →
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* View All Packages */}
        <div className="mt-10 text-center">
          <Link
            href="/services"
            className="inline-block rounded-lg bg-[#e2bd74] px-8 py-3 font-semibold text-[#102018] transition hover:bg-[#f3d99f]"
          >
            View All Catering Packages →
          </Link>
        </div>

      </div>
    </section>
  );
}
