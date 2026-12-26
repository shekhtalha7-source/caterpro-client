"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#071C16] text-white">
      <section className="bg-[#0D2920] px-6 py-20 text-center">
        <p className="text-sm tracking-[0.25em] text-[#D9B76E]">
          ABOUT CATERPRO
        </p>

        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
          Delicious Moments, Together
        </h1>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-gray-400">
          We make every occasion special with delicious food,
          professional catering services, and unforgettable experiences.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-[#D9B76E]">
              Who We Are
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              CaterPro is a catering service platform designed to
              connect customers with catering professionals.
              We help customers explore catering packages, book
              services, and manage their special events easily.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-[#D9B76E]">
              Our Mission
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              Our mission is to make catering services simple,
              convenient, and reliable. We aim to provide a smooth
              experience for customers and catering managers.
            </p>
          </div>
        </div>

        <div className="mt-16 rounded-2xl border border-[#D9B76E]/30 bg-[#0D2920] p-10 text-center">
          <h2 className="text-3xl font-bold">
            Make Your Events Memorable
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-400">
            Explore our catering packages and find the perfect
            service for your next celebration.
          </p>

          <Link
            href="/services"
            className="mt-7 inline-block rounded-lg bg-[#D9B76E] px-7 py-3 font-semibold text-[#071C16] transition hover:bg-[#E8C985]"
          >
            Explore Services
          </Link>
        </div>
      </section>
    </main>
  );
}