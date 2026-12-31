"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { ChefHat, Clock, Mail, MapPin, Phone } from "lucide-react";
import {
  FaCcAmex, FaCcDiscover, FaCcMastercard, FaCcVisa,
  FaFacebook, FaInstagram, FaLinkedin, FaXTwitter, FaYoutube,
} from "react-icons/fa6";
import Image from "next/image";

const quickLinks = [
  ["Home", "/"],
  ["Our Menus", "/services"],
  ["Services", "/services"],
  ["Pricing", "/services"],
  ["Book Catering", "/customer/bookings/new"],
  ["Testimonials", "/about"],
];

const companyLinks = [
  ["About Us", "/about"],
  ["Our Chefs", "/chefs"],
  ["Contact Us", "/contact"],
  ["Careers", "/careers"],
  ["Privacy Policy", "/privacy"],
  ["Terms of Service", "/terms"],
];

const socials = [
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebook },
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: FaLinkedin },
  { label: "X", href: "https://x.com", Icon: FaXTwitter },
  { label: "YouTube", href: "https://youtube.com", Icon: FaYoutube },
];

function LinkColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="transition-colors hover:text-[#e3bd73]">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: send the email to your newsletter API
  };

  return (
    <footer className="border-t border-[#e3bd73]/30 bg-[#0a211b] text-[#b7c6c0]">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.6fr_0.8fr_0.8fr_1.4fr_1.6fr]">
          <div>
            <Link href="/" className="flex w-fit items-center gap-3 text-2xl font-bold text-white">
              <Image
                src="/Logocaterpro.webp"
                alt="CaterPro Logo"
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 object-contain [mask-image:radial-gradient(circle,#000_55%,transparent_75%)]"
              />
              <span>Cater<span className="text-[#e3bd73]">Pro</span></span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              CaterPro — Elevating your events with exceptional culinary experiences,
              handcrafted catering, and seamless hospitality for gatherings of any size.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 transition-colors hover:border-[#e3bd73] hover:bg-[#e3bd73] hover:text-[#0a211b]">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <LinkColumn title="Quick Links" links={quickLinks} />
          <LinkColumn title="Company" links={companyLinks} />

          <div>
            <h3 className="text-base font-semibold text-white">Get in Touch</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#e3bd73]" />
                <a href="mailto:info@caterpro.com" className="hover:text-[#e3bd73]">info@caterpro.com</a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#e3bd73]" />
                <a href="tel:+18005550198" className="hover:text-[#e3bd73]">+1 (800) 555-0198</a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e3bd73]" />
                <address className="not-italic">
                  124 Culinary Way, Suite 400,<br />New York, NY 10001
                </address>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#e3bd73]" />
                <span>Mon - Sat: 8:00 AM - 8:00 PM</span>
              </li>
            </ul>
          </div>

          <div className="h-fit rounded-xl border border-white/10 bg-[#0f2a21] p-5">
            <h3 className="text-base font-semibold text-white">Stay Updated</h3>
            <p className="mt-3 text-sm leading-relaxed">
              Subscribe to our newsletter for exclusive menus, catering tips, and special offers.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2">
              <input type="email" name="email" required aria-label="Email address"
                placeholder="Enter your email address"
                className="w-full rounded-md border border-white/15 bg-[#071a15] px-3 py-2.5 text-sm text-white placeholder:text-[#7f958d] focus:border-[#e3bd73] focus:outline-none" />
              <button type="submit"
                className="rounded-md bg-[#e3bd73] px-4 py-2.5 text-sm font-semibold text-[#0a211b] transition-colors hover:bg-[#f0d095] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} CaterPro Catering Services. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex gap-2 text-2xl text-white/80">
              <FaCcVisa aria-label="Visa" />
              <FaCcMastercard aria-label="Mastercard" />
              <FaCcAmex aria-label="American Express" />
              <FaCcDiscover aria-label="Discover" />
            </div>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-[#e3bd73]">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-[#e3bd73]">Terms</Link>
              <Link href="/sitemap" className="hover:text-[#e3bd73]">Sitemap</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}