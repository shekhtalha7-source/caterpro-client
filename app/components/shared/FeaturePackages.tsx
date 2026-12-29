
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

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

  // Carousel API (provided by shadcn/ui + Embla) used for the navigation dots
  const [carouselApi, setCarouselApi] = useState<CarouselApi>(undefined);
  const [slideCount, setSlideCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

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

  // Keep the navigation dots in sync with the carousel
  useEffect(() => {
    if (!carouselApi) return;

    const updateDots = () => {
      setSlideCount(carouselApi.scrollSnapList().length);
      setActiveIndex(carouselApi.selectedScrollSnap());
    };

    updateDots();

    carouselApi.on("select", updateDots);
    carouselApi.on("reInit", updateDots);

    return () => {
      carouselApi.off("select", updateDots);
      carouselApi.off("reInit", updateDots);
    };
  }, [carouselApi]);

  const box =
    "rounded-2xl border border-[#284537] bg-[#10291f] p-10 text-center text-[#b9c7c0]";

  return (
    <section
      aria-labelledby="packages-heading"
      className="bg-[#081c15] py-20 text-[#f5f1e6]"
    >
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Heading */}
        <div className="mb-10">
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

        {/* Package Carousel */}
        {status === "ready" && packages.length > 0 && (
          <Carousel
            opts={{
              align: "start",
              loop: false,
            }}
            setApi={setCarouselApi}
            aria-label="Featured catering packages"
            className="w-full"
          >
            <CarouselContent className="-ml-6">
              {packages.map((pkg) => (
                <CarouselItem
                  key={pkg._id}
                  className="basis-full pl-6 md:basis-1/2 lg:basis-1/3"
                >
                  <article className="flex h-full flex-col gap-3 rounded-2xl border border-[#284537] bg-[#10291f] p-6 transition duration-300 hover:border-[#e2bd74]">
                    {/* Package Image */}
                    {pkg.image ? (
                      <img
                        src={pkg.image}
                        alt={`${pkg.name} package image`}
                        loading="lazy"
                        decoding="async"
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
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Navigation Controls */}
            <div className="mt-8 flex items-center justify-center gap-4">
              <CarouselPrevious
                className="static size-11 border-[#e2bd74] bg-[#10291f] text-[#e2bd74] shadow-none hover:bg-[#e2bd74] hover:text-[#102018] disabled:border-[#284537] disabled:text-[#b9c7c0] disabled:opacity-40"
                aria-label="Previous packages"
              />

              {/* Navigation Dots */}
              {slideCount > 1 && (
                <div
                  className="flex items-center gap-2"
                  role="group"
                  aria-label="Choose a package slide"
                >
                  {Array.from({ length: slideCount }).map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => carouselApi?.scrollTo(index)}
                      aria-label={`Go to package ${index + 1} of ${slideCount}`}
                      aria-current={index === activeIndex}
                      className={
                        index === activeIndex
                          ? "h-2.5 w-6 rounded-full bg-[#e2bd74] transition"
                          : "h-2.5 w-2.5 rounded-full bg-[#284537] transition hover:bg-[#b9c7c0]"
                      }
                    />
                  ))}
                </div>
              )}

              <CarouselNext
                className="static size-11 border-[#e2bd74] bg-[#10291f] text-[#e2bd74] shadow-none hover:bg-[#e2bd74] hover:text-[#102018] disabled:border-[#284537] disabled:text-[#b9c7c0] disabled:opacity-40"
                aria-label="Next packages"
              />
            </div>
          </Carousel>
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
