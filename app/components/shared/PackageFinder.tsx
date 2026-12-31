"use client";

import type { Dispatch, SetStateAction } from "react";

export interface PackageFilters {
  search: string;
  maxPrice: string;
  sort: "default" | "low" | "high";
  favoritesOnly: boolean;
}

export const emptyFilters: PackageFilters = {
  search: "",
  maxPrice: "",
  sort: "default",
  favoritesOnly: false,
};

interface SearchablePackage {
  _id: string;
  name: string;
  description?: string;
  pricePerPerson: number;
  menuItems?: { name: string }[];
}

export function filterPackages<T extends SearchablePackage>(
  packages: T[],
  filters: PackageFilters,
  favoriteIds: string[]
): T[] {
  const word = filters.search.trim().toLowerCase();
  const maxPrice = Number(filters.maxPrice);

  const result = packages.filter((item) => {
    const text = [
      item.name,
      item.description ?? "",
      ...(item.menuItems ?? []).map((menu) => menu.name),
    ]
      .join(" ")
      .toLowerCase();

    if (word && !text.includes(word)) return false;
    if (maxPrice > 0 && item.pricePerPerson > maxPrice) return false;
    if (filters.favoritesOnly && !favoriteIds.includes(item._id)) return false;
    return true;
  });

  if (filters.sort === "low") {
    result.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
  }
  if (filters.sort === "high") {
    result.sort((a, b) => b.pricePerPerson - a.pricePerPerson);
  }

  return result;
}

interface PackageFinderProps {
  filters: PackageFilters;
  setFilters: Dispatch<SetStateAction<PackageFilters>>;
  isCustomer: boolean;
}

const inputClass =
  "w-full rounded-lg border border-white/15 bg-[#071C16] px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-[#D9B76E] focus:outline-none";

export default function PackageFinder({
  filters,
  setFilters,
  isCustomer,
}: PackageFinderProps) {
  const update = (changes: Partial<PackageFilters>) =>
    setFilters((previous) => ({ ...previous, ...changes }));

  return (
    <div className="mb-8 rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-5">
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_auto]">
        <input
          type="search"
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          placeholder="Search package or menu"
          aria-label="Search package or menu"
          className={inputClass}
        />

        <input
          type="number"
          min="0"
          value={filters.maxPrice}
          onChange={(e) => update({ maxPrice: e.target.value })}
          placeholder="Max price (৳)"
          aria-label="Maximum price per person"
          className={inputClass}
        />

        <select
          value={filters.sort}
          onChange={(e) =>
            update({ sort: e.target.value as PackageFilters["sort"] })
          }
          aria-label="Sort packages"
          className={inputClass}
        >
          <option value="default">Default order</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>

        <button
          type="button"
          onClick={() => setFilters(emptyFilters)}
          className="rounded-lg border border-[#D9B76E]/40 px-5 py-3 text-sm font-semibold text-[#D9B76E] hover:bg-[#D9B76E]/10"
        >
          Clear
        </button>
      </div>

      {isCustomer && (
        <label className="mt-4 flex w-fit items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={filters.favoritesOnly}
            onChange={(e) => update({ favoritesOnly: e.target.checked })}
            className="accent-[#D9B76E]"
          />
          Show only my favorites
        </label>
      )}
    </div>
  );
}