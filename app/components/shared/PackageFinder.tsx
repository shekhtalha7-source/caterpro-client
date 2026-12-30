"use client";

// The values the customer chooses
export interface Filters {
  search: string;
  maxPrice: string;
  sort: string;
  favoritesOnly: boolean;
}

export const emptyFilters: Filters = {
  search: "",
  maxPrice: "",
  sort: "",
  favoritesOnly: false,
};

interface Package {
  _id: string;
  name: string;
  description: string;
  pricePerPerson: number;
  menuItems?: { name: string }[];
}

// Returns only the packages that match
export function filterPackages<T extends Package>(
  packages: T[],
  filters: Filters,
  favoriteIds: string[]
) {
  const search = filters.search.trim().toLowerCase();

  const result = packages.filter((item) => {
    const foods = item.menuItems?.map((menu) => menu.name).join(" ") ?? "";
    const text = `${item.name} ${item.description} ${foods}`.toLowerCase();

    if (!text.includes(search)) return false;
    if (filters.maxPrice && item.pricePerPerson > Number(filters.maxPrice)) return false;
    if (filters.favoritesOnly && !favoriteIds.includes(item._id)) return false;
    return true;
  });

  if (filters.sort === "low") result.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
  if (filters.sort === "high") result.sort((a, b) => b.pricePerPerson - a.pricePerPerson);

  return result;
}

interface Props {
  filters: Filters;
  setFilters: (filters: Filters) => void;
  isCustomer: boolean;
}

const inputStyle =
  "w-full rounded-lg border border-white/15 bg-[#071C16] px-4 py-3 text-white focus:border-[#D9B76E] focus:outline-none";

// The search bar
export default function PackageFinder({ filters, setFilters, isCustomer }: Props) {
  return (
    <div className="mb-8">
      <div className="grid gap-3 md:grid-cols-3">
        <input
          type="search"
          placeholder="Search package or food"
          aria-label="Search package or food"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className={inputStyle}
        />

        <input
          type="number"
          min="0"
          placeholder="Max price per person (৳)"
          aria-label="Max price per person"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          className={inputStyle}
        />

        <select
          aria-label="Sort by price"
          value={filters.sort}
          onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
          className={inputStyle}
        >
          <option value="">Sort by</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      <div className="mt-4 flex gap-6 text-sm text-gray-400">
        {isCustomer && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.favoritesOnly}
              onChange={(e) => setFilters({ ...filters, favoritesOnly: e.target.checked })}
            />
            My favorites only
          </label>
        )}

        <button
          type="button"
          onClick={() => setFilters(emptyFilters)}
          className="text-[#D9B76E] underline"
        >
          Clear
        </button>
      </div>
    </div>
  );
}