
import Image from "next/image";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import {
  ArrowRight,
  Building2,
  Check,
  ChefHat,
  Heart,
  Leaf,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Search,
  ClipboardList,
  FileCheck,
  Cake,
  Trees,
  Users,
  Layers,
  Tag,
  CalendarCheck,
  CreditCard,
} from "lucide-react";

import FeaturedPackages from "./components/shared/FeaturePackages";
import CustomerReviews from "./components/shared/CustomerReviews";

// Shared serif heading font
const headingFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800"],
});

// Button styles
const goldButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#e8c45a] px-8 py-3.5 text-sm font-bold text-[#0b3d28] shadow-lg shadow-black/20 transition duration-300 hover:bg-[#f2d57a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c45a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b3d28] motion-safe:hover:-translate-y-0.5";

const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-8 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b3d28] motion-safe:hover:-translate-y-0.5";

const greenButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#12452f] px-7 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-[#0b3d28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12452f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf7] motion-safe:hover:-translate-y-0.5";

// Introduction section data
const valueProps = [
  {
    icon: Leaf,
    title: "Fresh, Seasonal Ingredients",
    description:
      "We source quality produce and prepare every dish freshly, so your guests enjoy food at its very best.",
  },
  {
    icon: UtensilsCrossed,
    title: "Menus Tailored To You",
    description:
      "From intimate dinners to large celebrations, we shape the menu, portions and presentation around your event.",
  },
  {
    icon: ShieldCheck,
    title: "A Team You Can Rely On",
    description:
      "Experienced chefs and service staff handle planning, setup and serving so you can be present with your guests.",
  },
];

// How CaterPro Works data
const steps = [
  {
    title: "Explore catering packages",
    icon: Search,
  },
  {
    title: "Submit your event requirements",
    icon: ClipboardList,
  },
  {
    title: "Confirm your quotation",
    icon: FileCheck,
  },
  {
    title: "Enjoy your event",
    icon: PartyPopper,
  },
];

// Popular Catering Categories data
const categories = [
  {
    title: "Wedding",
    icon: Heart,
  },
  {
    title: "Corporate",
    icon: Building2,
  },
  {
    title: "Birthday Party",
    icon: Cake,
  },
  {
    title: "Outdoor Event",
    icon: Trees,
  },
  {
    title: "Family Gathering",
    icon: Users,
  },
];

// Why Choose CaterPro data
const benefits = [
  {
    title: "Verified Catering Partners",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Catering Packages",
    icon: Layers,
  },
  {
    title: "Transparent Pricing",
    icon: Tag,
  },
  {
    title: "Easy Booking Management",
    icon: CalendarCheck,
  },
  {
    title: "Secure Online Payments",
    icon: CreditCard,
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#fffdf7] text-gray-800">

      {/* =========================================
          HERO SECTION
      ========================================= */}

      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-[#0b3d28]"
      >
        {/* Layered brand gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#e8c45a_0%,_#1d5c40_45%,_#12452f_70%,_#0b3d28_100%)]"
        />

        {/* Dot texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1px)] opacity-15 [background-size:26px_26px]"
        />

        {/* Glowing accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <span className="absolute -left-20 top-14 h-64 w-64 rounded-full bg-[#e8c45a]/25 blur-3xl motion-safe:animate-pulse" />

          <span className="absolute -right-16 top-1/3 h-72 w-72 rounded-full bg-white/15 blur-3xl motion-safe:animate-pulse" />

          <span className="absolute bottom-28 left-1/3 h-40 w-40 rounded-full bg-[#e8c45a]/15 blur-2xl motion-safe:animate-pulse" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-6 pt-24 pb-36 text-center sm:pt-28 sm:pb-44">

          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-medium text-[#f8df9a] backdrop-blur">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Making Every Event Special
          </span>

          <h1
            id="hero-heading"
            className={`${headingFont.className} mt-7 text-4xl leading-[1.1] font-extrabold text-white drop-shadow-lg sm:text-5xl md:text-6xl`}
          >
            Delicious Moments,{" "}
            <span className="text-[#e8c45a]">Together</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
            Premium catering for weddings, corporate events and private
            celebrations — crafted with fresh ingredients, elegant presentation
            and a team that cares about every detail.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/customer/bookings" className={goldButtonClass}>
              Book an Event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link href="/services" className={outlineButtonClass}>
              Explore Services
            </Link>
          </div>

          <ul
            aria-label="Event types we cater"
            className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm font-medium text-white/75"
          >
            {["Weddings", "Corporate Events", "Private Parties"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 text-[#e8c45a]"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              )
            )}
          </ul>
        </div>

        {/* Wave divider */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-20 w-full sm:h-28"
        >
          <path
            fill="#fffdf7"
            d="M0,64L48,58.7C96,53,192,43,288,58.7C384,75,480,117,576,117.3C672,117,768,75,864,64C960,53,1056,75,1152,85.3C1248,96,1344,96,1392,96L1440,96L1440,120L0,120Z"
          />
        </svg>
      </section>

      {/* =========================================
          INTRODUCTION / TRUST SECTION
      ========================================= */}

      <section
        aria-labelledby="intro-heading"
        className="bg-[#fffdf7] py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">

          {/* Catering photo */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-[#e8c45a]/70"
            />

            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_25px_60px_-25px_rgba(11,61,40,0.45)]">
              <Image
                src="/navback.webp"
                alt="Elegant CaterPro catering table"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Highlight card */}
            <div className="absolute -bottom-6 left-4 right-4 flex items-center gap-3 rounded-2xl border border-[#e8c45a]/40 bg-white px-5 py-4 shadow-xl sm:left-6 sm:right-auto sm:max-w-xs">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#12452f] text-[#e8c45a]">
                <ChefHat className="h-5 w-5" aria-hidden="true" />
              </span>

              <p className="text-sm leading-snug font-medium text-[#12452f]">
                Every menu is freshly prepared by our chefs on the day of your
                event.
              </p>
            </div>
          </div>

          {/* Introduction copy */}
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] text-[#8f6b12] uppercase">
              Why CaterPro
            </p>

            <h2
              id="intro-heading"
              className={`${headingFont.className} mt-4 text-3xl font-bold text-[#12452f] sm:text-4xl`}
            >
              Food That Brings People Together
            </h2>

            <p className="mt-5 text-base leading-7 text-gray-600">
              CaterPro connects you with professional catering for weddings,
              corporate events and private celebrations. Tell us about your
              occasion and our team takes care of the menu, the setup and the
              service from start to finish.
            </p>

            <ul className="mt-8 space-y-6">
              {valueProps.map((value) => {
                const Icon = value.icon;

                return (
                  <li key={value.title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f5f2e9] text-[#12452f] ring-1 ring-[#e8c45a]/60">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div>
                      <h3
                        className={`${headingFont.className} text-base font-bold text-[#12452f]`}
                      >
                        {value.title}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {value.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Link href="/about" className={`${greenButtonClass} mt-9`}>
              More About Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================
          FEATURED PACKAGES
      ========================================= */}

      <FeaturedPackages />
<CustomerReviews />
      {/* =========================================
          SECTION 1: HOW CATERPRO WORKS
      ========================================= */}

      <section
        aria-labelledby="how-it-works-heading"
        className="bg-[#081c15] py-20 text-[#f5f1e6] sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6">

          <h2
            id="how-it-works-heading"
            className={`${headingFont.className} mb-12 text-3xl font-bold sm:text-4xl`}
          >
            How CaterPro Works
          </h2>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item, index) => (
              <article
                key={item.title}
                className="rounded-2xl border border-[#284537] bg-[#10291f] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#e2bd74]"
              >
                <span
                  className={`${headingFont.className} text-4xl font-bold text-[#e2bd74]`}
                >
                  {index + 1}
                </span>

                <h3
                  className={`${headingFont.className} mt-6 text-xl font-bold leading-8 text-[#f5f1e6]`}
                >
                  {item.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          SECTION 2: POPULAR CATERING CATEGORIES
      ========================================= */}

      <section
        aria-labelledby="categories-heading"
        className="bg-[#081c15] py-16 text-[#f5f1e6] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-6">

          <h2
            id="categories-heading"
            className={`${headingFont.className} mb-12 text-3xl font-bold sm:text-4xl`}
          >
            Popular Catering Categories
          </h2>

          <div className="grid gap-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <article
                key={category.title}
                className={`rounded-2xl border p-7 transition duration-300 hover:-translate-y-1 hover:border-[#e2bd74] ${
                  category.title === "Corporate"
                    ? "border-[#e2bd74] bg-[#10291f] shadow-lg shadow-black/20"
                    : "border-[#284537] bg-[#10291f]"
                }`}
              >
                <h3
                  className={`${headingFont.className} text-xl font-bold text-[#f5f1e6]`}
                >
                  {category.title}
                </h3>

                <p className="mt-3 text-sm text-[#b9c7c0]">
                  Catering
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          SECTION 3: WHY CHOOSE CATERPRO
      ========================================= */}

      <section
        aria-labelledby="why-choose-heading"
        className="bg-[#081c15] py-16 pb-24 text-[#f5f1e6] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-6">

          <h2
            id="why-choose-heading"
            className={`${headingFont.className} mb-12 text-3xl font-bold sm:text-4xl`}
          >
            Why Choose CaterPro?
          </h2>

          <div className="grid gap-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {benefits.map((benefit) => (
              <article
                key={benefit.title}
                className="rounded-2xl border border-[#284537] bg-[#10291f] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#e2bd74]"
              >
                <Check
                  className="h-8 w-8 text-[#e2bd74]"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />

                <h3
                  className={`${headingFont.className} mt-6 text-xl font-bold leading-8 text-[#f5f1e6]`}
                >
                  {benefit.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          CALL TO ACTION
      ========================================= */}

      <section
        aria-labelledby="cta-heading"
        className="relative isolate overflow-hidden bg-[#0b3d28]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#12452f_0%,_#0b3d28_60%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <span className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#e8c45a]/20 blur-3xl motion-safe:animate-pulse" />

          <span className="absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-[#e8c45a]/15 blur-3xl motion-safe:animate-pulse" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 py-20 text-center sm:py-24">

          <p className="text-xs font-semibold tracking-[0.3em] text-[#e8c45a] uppercase">
            Ready When You Are
          </p>

          <h2
            id="cta-heading"
            className={`${headingFont.className} mt-4 text-3xl font-bold text-white sm:text-4xl`}
          >
            Let’s Make Your Event Unforgettable
          </h2>

          <p className="mt-5 max-w-xl leading-7 text-white/80">
            Create your free account, explore our services and book your
            catering in minutes. Great food, excellent service and beautiful
            memories await.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/customer/bookings" className={goldButtonClass}>
              My Booking
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link href="/services" className={outlineButtonClass}>
              Explore Services
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
