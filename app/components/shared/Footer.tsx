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
      <h3 className="font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="transition-colors hover:text-yellow-500">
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
    <footer className="rounded-xl bg-[#121a2a] px-6 py-10 text-gray-300 shadow-xl sm:px-10 lg:px-14 lg:py-14">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[2fr_1fr_1fr_1.8fr_2fr]">
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-white">
           <Image src="/Logocaterpro.webp"
                  alt="CaterPro Logo"
                  width={100}
                  height={10}
                  priority
                  className="h-full w-full scale-[1.2] object-contain [mask-image:radial-gradient(circle,#000_55%,transparent_80%)]"/>
            <span>Cater<span className="text-yellow-500">Pro</span></span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-gray-400">
            CaterPro — Elevating your events with exceptional culinary experiences,
            handcrafted catering, and seamless hospitality for gatherings of any size.
          </p>
          <div className="mt-6 flex gap-4">
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer"
                className="text-gray-400 transition-colors hover:text-yellow-500">
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <LinkColumn title="Quick Links" links={quickLinks} />
        <LinkColumn title="Company" links={companyLinks} />

        <div>
          <h3 className="font-semibold text-white">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <Mail className="h-4 w-4 shrink-0" />
              <a href="mailto:info@caterpro.com">info@caterpro.com</a>
            </li>
            <li className="flex gap-3">
              <Phone className="h-4 w-4 shrink-0" />
              <a href="tel:+18005550198">+1 (800) 555-0198</a>
            </li>
            <li className="flex gap-3">
              <MapPin className="h-4 w-4 shrink-0" />
              <address className="not-italic">
                124 Culinary Way, Suite 400,<br />New York, NY 10001
              </address>
            </li>
            <li className="flex gap-3">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Mon - Sat: 8:00 AM - 8:00 PM</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white">Stay Updated</h3>
          <p className="mt-4 text-sm leading-relaxed text-gray-400">
            Subscribe to our newsletter for exclusive menus, catering tips, and special offers.
          </p>
          <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
            <input type="email" name="email" required aria-label="Email address"
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-xs text-white focus:border-yellow-500 focus:outline-none" />
            <button type="submit"
              className="rounded-md bg-yellow-500 px-3 py-2 text-xs font-medium text-gray-900 hover:bg-yellow-400">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-4 border-t border-gray-700 pt-7 text-xs text-gray-400 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} CaterPro Catering Services. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex gap-2 text-2xl text-white">
            <FaCcVisa aria-label="Visa" />
            <FaCcMastercard aria-label="Mastercard" />
            <FaCcAmex aria-label="American Express" />
            <FaCcDiscover aria-label="Discover" />
          </div>
          <div className="flex gap-3 divide-x divide-gray-700">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms" className="pl-3">Terms</Link>
            <Link href="/sitemap" className="pl-3">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}