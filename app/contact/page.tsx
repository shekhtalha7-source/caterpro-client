"use client";

import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#071C16] text-white">
      <section className="bg-[#0D2920] px-6 py-20 text-center">
        <p className="text-sm tracking-[0.25em] text-[#D9B76E]">
          GET IN TOUCH
        </p>

        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
          Contact Us
        </h1>

        <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-400">
          Have questions about our catering services?
          We would love to hear from you.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-8">
            <h2 className="text-2xl font-bold text-[#D9B76E]">
              Contact Information
            </h2>

            <div className="mt-8 space-y-6">
              <div>
                <h3 className="font-semibold">Our Platform</h3>
                <p className="mt-2 text-sm text-gray-400">
                  CaterPro Catering Services
                </p>
              </div>

              <div>
                <h3 className="font-semibold">Email</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Contact email coming soon.
                </p>
              </div>

              <div>
                <h3 className="font-semibold">Location</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Bangladesh
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-8">
            <h2 className="text-2xl font-bold text-[#D9B76E]">
              Need Catering Services?
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              Explore our available catering packages and
              choose the perfect menu for your special event.
            </p>

            <Link
              href="/services"
              className="mt-7 inline-block rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985]"
            >
              View Catering Packages
            </Link>

            <p className="mt-8 text-sm text-gray-400">
              Already have an account?
            </p>

            <Link
              href="/login"
              className="mt-2 inline-block font-semibold text-[#D9B76E] hover:underline"
            >
              Login to CaterPro →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}