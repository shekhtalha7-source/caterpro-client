
import Image from "next/image";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import type { LucideIcon } from "lucide-react";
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
} from "lucide-react";

// Serif display font shared with the CaterPro wordmark in the Navbar.
const headingFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800"],
});

// Shared button styles so the hero and the closing CTA stay in sync.
const goldButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#e8c45a] px-8 py-3.5 text-sm font-bold text-[#0b3d28] shadow-lg shadow-black/20 transition duration-300 hover:bg-[#f2d57a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c45a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b3d28] motion-safe:hover:-translate-y-0.5";

const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-8 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b3d28] motion-safe:hover:-translate-y-0.5";

const greenButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#12452f] px-7 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-[#0b3d28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12452f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf7] motion-safe:hover:-translate-y-0.5";

type Service = {
  icon: LucideIcon;
  title: string;
  description: string;
};

type CateringPackage = {
  name: string;
  description: string;
  price: string;
  features: string[];
  popular?: boolean;
};

type Step = {
  number: string;
  title: string;
  description: string;
};

type ValueProp = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const services: Service[] = [
  {
    icon: Heart,
    title: "Wedding Catering",
    description:
      "Make your special day unforgettable with beautifully presented dishes and elegant, attentive service.",
  },
  {
    icon: Building2,
    title: "Corporate Events",
    description:
      "Professional catering for meetings, conferences and office celebrations — delivered on time, every time.",
  },
  {
    icon: PartyPopper,
    title: "Private Parties",
    description:
      "Birthdays, anniversaries and family gatherings with food that guests of every age will love.",
  },
];

const valueProps: ValueProp[] = [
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

const packages: CateringPackage[] = [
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
    features: [
      "5 Food Items",
      "Premium Decoration",
      "Professional Service",
    ],
    popular: true,
  },
  {
    name: "Premium Package",
    description: "A complete luxury catering experience.",
    price: "৳1499",
    features: ["8 Food Items", "Luxury Decoration", "Dedicated Manager"],
  },
];

const steps: Step[] = [
  {
    number: "01",
    title: "Explore Services",
    description:
      "Find the perfect catering service and package for your event.",
  },
  {
    number: "02",
    title: "Book Your Event",
    description:
      "Choose a package and submit your booking request in minutes.",
  },
  {
    number: "03",
    title: "Enjoy Your Event",
    description: "Relax while our team takes care of the food and the details.",
  },
];

// Repeated section intro (eyebrow + heading + optional description).
function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-12 text-center">
      <p className="text-xs font-semibold tracking-[0.3em] text-[#8f6b12] uppercase">
        {eyebrow}
      </p>

      <h2
        className={`${headingFont.className} mt-4 text-3xl font-bold text-[#12452f] sm:text-4xl`}
      >
        {title}
      </h2>

      {description && (
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
          {description}
        </p>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="bg-[#fffdf7] text-gray-800">
      {/* HERO SECTION */}
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-[#0b3d28]"
      >
        {/* Layered brand gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#e8c45a_0%,_#1d5c40_45%,_#12452f_70%,_#0b3d28_100%)]"
        />

        {/* Subtle dot texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1px)] opacity-15 [background-size:26px_26px]"
        />

        {/* Soft glowing accents */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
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

        {/* Wave divider into the warm white section below */}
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

      {/* INTRODUCTION / TRUST SECTION */}
      <section
        aria-labelledby="intro-heading"
        className="bg-[#fffdf7] py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
          {/* Catering photo with an offset gold frame */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-[#e8c45a]/70"
            />

            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_25px_60px_-25px_rgba(11,61,40,0.45)]">
              <Image
                src="/navback.webp"
                alt="Elegant CaterPro banquet table with polished silver chafing dishes, white roses and freshly baked pastries"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Freshly prepared highlight card */}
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

      {/* SERVICES SECTION */}
      <section
        aria-labelledby="services-heading"
        className="bg-[#fffdf7] pb-20 sm:pb-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#8f6b12] uppercase">
              What We Offer
            </p>

            <h2
              id="services-heading"
              className={`${headingFont.className} mt-4 text-3xl font-bold text-[#12452f] sm:text-4xl`}
            >
              Catering For Every Occasion
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
              From intimate gatherings to grand celebrations, we bring great
              food and exceptional service to your event.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.title}
                  className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-8 shadow-sm transition duration-300 hover:border-[#e8c45a]/60 motion-safe:hover:-translate-y-1.5 motion-safe:hover:shadow-xl"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#12452f] to-[#0b3d28] text-[#e8c45a] shadow-lg shadow-[#12452f]/20">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>

                  <h3
                    className={`${headingFont.className} mt-6 text-xl font-bold text-[#12452f]`}
                  >
                    {service.title}
                  </h3>

                  <p className="mt-3 flex-1 leading-7 text-gray-600">
                    {service.description}
                  </p>

                  <Link
                    href="/services"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#8f6b12] transition hover:text-[#12452f]"
                  >
                    Learn More
                    <ArrowRight
                      className="h-4 w-4 transition motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PACKAGES SECTION */}
      <section
        aria-labelledby="packages-heading"
        className="bg-[#f5f2e9] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Our Packages"
            title="Choose Your Perfect Package"
            description="Flexible catering packages for your special moments — compare what is included and pick the perfect fit."
          />

          <div className="grid gap-8 pt-4 md:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg.name}
                className={`relative flex flex-col rounded-3xl bg-white p-8 transition duration-300 motion-safe:hover:-translate-y-1.5 ${
                  pkg.popular
                    ? "border-2 border-[#e8c45a] shadow-[0_24px_60px_-30px_rgba(11,61,40,0.55)] motion-safe:hover:shadow-[0_30px_70px_-30px_rgba(11,61,40,0.55)]"
                    : "border border-gray-100 shadow-sm motion-safe:hover:shadow-lg"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-[#e8c45a] px-4 py-1.5 text-xs font-bold tracking-wider text-[#0b3d28] uppercase shadow-md">
                    Most Popular
                  </span>
                )}

                <h3
                  className={`${headingFont.className} text-xl font-bold text-[#12452f]`}
                >
                  {pkg.name}
                </h3>

                <p className="mt-3 text-sm text-gray-600">
                  {pkg.description}
                </p>

                <p className="mt-7">
                  <span className="text-4xl font-extrabold text-[#12452f]">
                    {pkg.price}
                  </span>
                  <span className="text-sm font-medium text-gray-500">
                    {" "}
                    / person
                  </span>
                </p>

                <div className="my-7 border-t border-gray-100" />

                <ul className="flex-1 space-y-4">
                  {pkg.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-3 text-sm text-gray-600"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8f6b12]"
                        aria-hidden="true"
                    />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={`mt-8 block rounded-full px-6 py-3 text-center text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                    pkg.popular
                      ? "bg-[#e8c45a] font-bold text-[#0b3d28] hover:bg-[#f2d57a] focus-visible:ring-[#e8c45a] focus-visible:ring-offset-[#fffdf7]"
                      : "bg-[#12452f] font-semibold text-white hover:bg-[#0b3d28] focus-visible:ring-[#12452f] focus-visible:ring-offset-[#fffdf7]"
                  }`}
                >
                  Choose Package
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-[#fffdf7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Simple Process"
            title="How CaterPro Works"
            description="Three simple steps from your first browse to a beautifully catered event."
          />

          <ol className="relative grid gap-12 md:grid-cols-3">
            {/* Dashed connector between the step numbers (desktop only) */}
            <span
              aria-hidden="true"
              className="absolute top-8 left-[16.67%] right-[16.67%] hidden border-t border-dashed border-[#12452f]/30 md:block"
            />

            {steps.map((step) => (
              <li
                key={step.number}
                className="relative z-10 flex flex-col items-center px-2 text-center"
              >
                <span
                  className={`${headingFont.className} flex h-16 w-16 items-center justify-center rounded-full bg-[#12452f] text-xl font-bold text-[#e8c45a] ring-8 ring-[#fffdf7]`}
                >
                  {step.number}
                </span>

                <h3
                  className={`${headingFont.className} mt-5 text-xl font-bold text-[#12452f]`}
                >
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs leading-7 text-gray-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section
        aria-labelledby="cta-heading"
        className="relative isolate overflow-hidden bg-[#0b3d28]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#12452f_0%,_#0b3d28_60%)]"
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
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
