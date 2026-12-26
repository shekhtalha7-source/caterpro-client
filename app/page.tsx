
import Link from "next/link";

const services = [
  {
    icon: "💍",
    title: "Wedding Catering",
    description:
      "Make your special day unforgettable with delicious food and elegant service.",
  },
  {
    icon: "🏢",
    title: "Corporate Events",
    description:
      "Professional catering solutions for meetings, conferences and office events.",
  },
  {
    icon: "🎉",
    title: "Private Parties",
    description:
      "Celebrate birthdays and family gatherings with food everyone will love.",
  },
];

const packages = [
  {
    name: "Silver Package",
    description: "Perfect for small family gatherings.",
    price: "৳499",
    features: ["3 Food Items", "Basic Decoration", "Standard Service"],
  },
  {
    name: "Gold Package",
    description: "A great choice for special occasions.",
    price: "৳899",
    features: ["5 Food Items", "Premium Decoration", "Professional Service"],
    popular: true,
  },
  {
    name: "Premium Package",
    description: "A complete luxury catering experience.",
    price: "৳1499",
    features: ["8 Food Items", "Luxury Decoration", "Dedicated Manager"],
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#fffdf7] text-gray-800">
      {/* HERO SECTION */}
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#f3d9a4_0%,_#c9a24b_25%,_#1d5c40_60%,_#0b3d28_100%)]">
        <div className="pointer-events-none absolute left-0 top-0 h-full w-full">
          <span className="absolute left-[12%] top-[22%] h-24 w-24 rounded-full bg-white/30 blur-2xl" />
          <span className="absolute left-[28%] top-[12%] h-16 w-16 rounded-full bg-yellow-100/40 blur-xl" />
          <span className="absolute right-[18%] top-[30%] h-32 w-32 rounded-full bg-white/25 blur-3xl" />
          <span className="absolute right-[35%] top-[15%] h-20 w-20 rounded-full bg-amber-100/40 blur-2xl" />
        </div>

        <div className="pointer-events-none absolute bottom-0 left-[15%] h-56 w-[70%] rounded-t-[100px] bg-gradient-to-b from-white/40 to-white/5 blur-sm" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-32 text-center">
          <span className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-medium text-[#f8df9a] backdrop-blur">
            ✨ Making Every Event Special
          </span>

          <h1 className="text-4xl font-extrabold leading-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl">
            Delicious Moments,{" "}
            <span className="text-[#e8c45a]">Together</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/90 sm:text-lg">
            Premium catering for weddings, corporate events and private
            celebrations — crafted to make every occasion unforgettable.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="rounded-full bg-[#e8c45a] px-8 py-3.5 text-sm font-bold text-[#0b3d28] shadow-lg transition hover:bg-[#f5d77b]"
            >
              Book an Event →
            </Link>

            <Link
              href="/services"
              className="rounded-full border border-white/70 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-semibold uppercase tracking-[3px] text-[#b58b28]">
            What We Offer
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#12452f] sm:text-4xl">
            Catering For Every Occasion
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-gray-500">
            From intimate gatherings to grand celebrations, we bring great
            food and exceptional service to your event.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.title}
              className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8f0d9] text-3xl">
                {service.icon}
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#12452f]">
                {service.title}
              </h3>

              <p className="mt-3 leading-7 text-gray-500">
                {service.description}
              </p>

              <Link
                href="/services"
                className="mt-6 inline-block font-semibold text-[#a77c1d] hover:text-[#12452f]"
              >
                Learn More →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* PACKAGES SECTION */}
      <section className="bg-[#f5f2e9] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="font-semibold uppercase tracking-[3px] text-[#b58b28]">
              Our Packages
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#12452f] sm:text-4xl">
              Choose Your Perfect Package
            </h2>
            <p className="mt-4 text-gray-500">
              Flexible catering packages for your special moments.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`relative rounded-2xl bg-white p-8 shadow-sm ${
                  pkg.popular
                    ? "border-2 border-[#c9a24b] shadow-xl"
                    : "border border-gray-100"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute right-5 top-5 rounded-full bg-[#c9a24b] px-3 py-1 text-xs font-bold text-white">
                    POPULAR
                  </span>
                )}

                <h3 className="text-xl font-bold text-[#12452f]">
                  {pkg.name}
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                  {pkg.description}
                </p>

                <p className="mt-7 text-4xl font-extrabold text-[#b58b28]">
                  {pkg.price}
                  <span className="text-sm font-medium text-gray-400">
                    {" "} / person
                  </span>
                </p>

                <div className="my-7 border-t border-gray-100" />

                <ul className="space-y-4">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-gray-600">
                      <span className="font-bold text-green-700">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="mt-8 block rounded-full bg-[#12452f] px-6 py-3 text-center font-semibold text-white transition hover:bg-[#1b6444]"
                >
                  Choose Package
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-semibold uppercase tracking-[3px] text-[#b58b28]">
            Simple Process
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#12452f] sm:text-4xl">
            How CaterPro Works
          </h2>
        </div>

        <div className="grid gap-10 text-center md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Explore Services",
              description: "Find the perfect catering service for your event.",
            },
            {
              number: "02",
              title: "Book Your Event",
              description: "Choose a package and submit your booking request.",
            },
            {
              number: "03",
              title: "Enjoy Your Event",
              description: "Relax while our team takes care of everything.",
            },
          ].map((step) => (
            <div key={step.number}>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#12452f] text-xl font-bold text-[#e8c45a]">
                {step.number}
              </div>
              <h3 className="mt-5 text-xl font-bold text-[#12452f]">
                {step.title}
              </h3>
              <p className="mx-auto mt-3 max-w-xs leading-7 text-gray-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="bg-[#12452f] px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-white sm:text-4xl">
          Let’s Make Your Event Unforgettable
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-white/75">
          Start planning your next celebration with CaterPro. Great food,
          excellent service and beautiful memories await.
        </p>

        <Link
          href="/register"
          className="mt-8 inline-block rounded-full bg-[#e8c45a] px-9 py-3.5 font-bold text-[#12452f] transition hover:bg-[#f5d77b]"
        >
          Get Started Today →
        </Link>
      </section>
    </main>
  );
}
