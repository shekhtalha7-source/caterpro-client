
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

import Navbar from "./components/shared/Navbar";
import Footer from "./components/shared/Footer";

// NEW: Import AuthProvider
import { AuthProvider } from "./context/AuthContext";

export const metadata: Metadata = {
  title: "CaterPro | Catering Services & Event Booking",
  description:
    "Discover catering services, explore packages, and manage your event bookings with CaterPro.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        {/* NEW: Global authentication provider */}
        <AuthProvider>
          <Navbar />

          <main className="flex-1">{children}</main>

          <Footer />

          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
