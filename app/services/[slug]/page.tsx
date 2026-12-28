
import Link from "next/link";
import { notFound } from "next/navigation";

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
  menuItems?: unknown[];
};

type PackageResponse = {
  success: boolean;
  data: Package;
};

async function getPackage(slug: string): Promise<Package | null> {
  if (!API) {
    throw new Error("Backend API URL is missing.");
  }

  const response = await fetch(
    `${API}/packages/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load package details.");
  }

  const result: PackageResponse = await response.json();

  return result.data ?? null;
}

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let pkg: Package | null;

  try {
    pkg = await getPackage(slug);
  } catch (error) {
    console.error("Package details error:", error);

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#081c15] px-6 text-center text-[#f5f1e6]">
        <div>
          <h1 className="mb-3 font-serif text-3xl font-bold">
            Something went wrong
          </h1>

          <p className="mb-6 text-[#b9c7c0]">
            Could not load package details. Please try again later.
          </p>

          <Link
            href="/services"
            className="rounded-lg bg-[#e2bd74] px-6 py-3 font-semibold text-[#102018]"
          >
            Back to Packages
          </Link>
        </div>
      </main>
    );
  }

  if (!pkg || pkg.isAvailable === false) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#081c15] px-6 py-16 text-[#f5f1e6]">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/services"
          className="mb-8 inline-block text-[#e2bd74] hover:underline"
        >
          ← Back to Packages
        </Link>

        <div className="grid gap-10 md:grid-cols-2">

          {/* Package Image */}
          <div>
            {pkg.image ? (
              <img
                src={pkg.image}
                alt={pkg.name}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[#173a2c] text-[#b9c7c0]">
                No image available
              </div>
            )}
          </div>

          {/* Package Information */}
          <div className="flex flex-col justify-center">

            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#e2bd74]">
              Catering Package
            </p>

            <h1 className="mb-5 font-serif text-3xl font-bold sm:text-5xl">
              {pkg.name}
            </h1>

            <p className="mb-8 leading-8 text-[#b9c7c0]">
              {pkg.description}
            </p>

            <div className="mb-8 rounded-xl border border-[#284537] bg-[#10291f] p-6">

              <p className="mb-2 text-sm text-[#b9c7c0]">
                Price per person
              </p>

              <p className="text-3xl font-bold text-[#e2bd74]">
                ৳{pkg.pricePerPerson}
              </p>

              {pkg.minGuests && (
                <p className="mt-4 text-[#b9c7c0]">
                  Minimum guests: {pkg.minGuests}
                </p>
              )}

            </div>

            <Link
              href="/register"
              className="rounded-lg bg-[#e2bd74] px-8 py-4 text-center font-bold text-[#102018] transition hover:bg-[#f3d99f]"
            >
              Book This Package
            </Link>

          </div>
        </div>
      </div>
    </main>
  );
}
