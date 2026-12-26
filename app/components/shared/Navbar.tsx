"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Playfair_Display } from "next/font/google";

// UPDATED: Better Auth removed. Using custom AuthContext.
import { useAuth } from "@/app/context/AuthContext";

import {
  Menu,
  X,
  ChevronDown,
  Search,
  UserRound,
  UserPlus,
  LayoutDashboard,
  CalendarDays,
  Heart,
  Settings,
  LogOut,
  CreditCard,
  Users,
  UtensilsCrossed,
  ClipboardList,
  Tags,
  Activity,
} from "lucide-react";

// Serif font for the "CaterPro" wordmark
const brandFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800"],
});

// USER ROLE TYPES
type UserRole = "admin" | "cateringManager" | "customer";

type NavbarUser = {
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
};

type NavbarProps = {
  user?: NavbarUser | null;
  onLogout?: () => void;
};

// Small avatar helper (photo or first letter)
function Avatar({
  user,
  className,
}: {
  user: NavbarUser;
  className: string;
}) {
  return user.image ? (
    <Image
      src={user.image}
      alt={user.name}
      width={48}
      height={48}
      unoptimized
      className={`${className} rounded-full object-cover`}
    />
  ) : (
    <div
      className={`${className} flex items-center justify-center rounded-full bg-[#f7c52b] font-bold text-[#0a3a24]`}
    >
      {user.name.charAt(0).toUpperCase()}
    </div>
  );
}

// Normalize role from backend user data.
function normalizeRole(value: unknown): UserRole {
  return value === "cateringManager" || value === "admin"
    ? value
    : "customer";
}

export default function Navbar({
  user: userProp,
  onLogout,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  // UPDATED: Custom authentication context.
  const {
    user: authUser,
    loading: isPending,
    logout,
  } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const servicesRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // UPDATED: Backend user → Navbar user.
  const derivedUser: NavbarUser | null = authUser
    ? {
        name:
          authUser.name?.trim() ||
          authUser.email?.split("@")[0] ||
          "My Account",
        email: authUser.email,
        role: normalizeRole(authUser.role),
        image: null,
      }
    : null;

  // Explicit user prop still overrides AuthContext user.
  const user = userProp !== undefined ? userProp : derivedUser;

  // UPDATED: Wait until AuthContext checks the current session.
  const authLoading = userProp === undefined && isPending;

  // UPDATED: Logout through custom backend API.
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();

      setProfileOpen(false);
      setMobileOpen(false);

      onLogout?.();

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);

      setLogoutError(
        err instanceof Error
          ? err.message
          : "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // Close dropdowns when clicking outside.
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        servicesRef.current &&
        !servicesRef.current.contains(target)
      ) {
        setServicesOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", onMouseDown);

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  // Close everything when the page changes.
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setProfileOpen(false);
    setServicesOpen(false);
  }

  // COMMON NAVIGATION
  const commonLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  // ROLE BASED NAVIGATION
  const roleLinks = {
    customer: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "My Bookings", href: "/customer/bookings", icon: CalendarDays },
    ],

    cateringManager: [
      {
        name: "My Packages",
        href: "/manager/packages",
        icon: UtensilsCrossed,
      },
      {
        name: "Manage Menus",
        href: "/manager/menus",
        icon: ClipboardList,
      },
      {
        name: "Customer Requests",
        href: "/manager/requests",
        icon: Users,
      },
      {
        name: "Confirmed Bookings",
        href: "/manager/bookings",
        icon: CalendarDays,
      },
      {
        name: "Event Management",
        href: "/manager/events",
        icon: Activity,
      },
    ],

    admin: [
      {
        name: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Manage Managers",
        href: "/admin/managers",
        icon: Users,
      },
      {
        name: "Manage Users",
        href: "/admin/users",
        icon: UserRound,
      },
      {
        name: "Service Categories",
        href: "/admin/categories",
        icon: Tags,
      },
      {
        name: "Platform Activities",
        href: "/admin/activities",
        icon: Activity,
      },
    ],
  };

  // PROFILE DROPDOWN
  const dashboardLink = user
    ? roleLinks[user.role].find(
        (link) => link.name === "Dashboard"
      )
    : undefined;

  const profileLinks = [
    ...(dashboardLink ? [dashboardLink] : []),

    {
      name: "My Profile",
      href: "/profile",
      icon: UserRound,
    },

    ...(user?.role === "customer"
      ? [
          {
            name: "My Bookings",
            href: "/customer/bookings",
            icon: CalendarDays,
          },
          {
            name: "My Favorites",
            href: "/customer/favorites",
            icon: Heart,
          },
          {
            name: "My Payments",
            href: "/customer/payments",
            icon: CreditCard,
          },
        ]
      : []),

    {
      name: "Settings",
      href: "/customer/settings",
      icon: Settings,
    },
  ];

  const roleLabel = {
    admin: "Admin",
    cateringManager: "Catering Manager",
    customer: "Customer",
  };

  // Only show background image on Home page.
  const isHome = pathname === "/";

  const activeLinks = user
    ? [...commonLinks, ...roleLinks[user.role]]
    : commonLinks;

  // Managers/admins have many links.
  const compact = !!user && user.role !== "customer";

  const bp = compact
    ? {
        show: "hidden 2xl:flex",
        hide: "2xl:hidden",
      }
    : {
        show: "hidden xl:flex",
        hide: "xl:hidden",
      };

  // Catering Services dropdown is for guests and customers.
  const showServices = !user || user.role === "customer";

  const isActive = (href: string) => pathname === href;

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full ${
      compact ? "px-3" : "px-5"
    } py-2.5 text-[15px] font-semibold transition ${
      active
        ? "bg-[#f7c52b] text-[#0a3a24]"
        : "text-white hover:bg-white/10 hover:text-[#f7c52b]"
    }`;

  return (
    <header
      className={`relative z-50 w-full px-2 pt-3 sm:px-4 sm:pt-4 ${
        isHome
          ? "aspect-[4/3] bg-cover bg-top sm:aspect-[16/9]"
          : "pb-3 sm:pb-4"
      }`}
      style={
        isHome
          ? { backgroundImage: "url('/navback.webp')" }
          : undefined
      }
    >
      <div className="relative mx-auto max-w-[1500px]">

        {/* FLOATING GREEN BAR */}
        <nav className="relative flex h-[64px] items-center justify-between gap-2 rounded-2xl border border-[#d5b45b]/40 bg-[#0a3a24]/95 px-3 shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur sm:h-[84px] sm:px-6">

          {/* LEFT: LOGO + DIVIDER + LINKS */}
          <div className="flex min-w-0 items-center gap-4 xl:gap-6">

            {/* LOGO */}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-1"
            >
              <div className="relative h-12 w-12 shrink-0 sm:h-[68px] sm:w-[68px]">
                <Image
                  src="/Logocaterpro.webp"
                  alt="CaterPro Logo"
                  width={100}
                  height={10}
                  priority
                  className="h-full w-full scale-[1.2] object-contain [mask-image:radial-gradient(circle,#000_55%,transparent_80%)]"
                />
              </div>

              <div className="leading-none">
                <h1
                  className={`${brandFont.className} text-[26px] font-bold tracking-tight text-white sm:text-[34px]`}
                >
                  Cater<span className="text-[#f7c52b]">Pro</span>
                </h1>

                <p className="mt-1 text-[9px] font-medium text-white sm:text-xs">
                  Delicious Moments, Together
                </p>
              </div>
            </Link>

            {/* DIVIDER */}
            <span className={`${bp.show} h-12 w-px bg-white/60`} />

            {/* DESKTOP LINKS */}
            <div className={`${bp.show} items-center gap-1`}>
              {activeLinks.map((link, index) => (
                <Fragment key={link.href}>
                  <Link
                    href={link.href}
                    className={linkClass(isActive(link.href))}
                  >
                    {link.name}
                  </Link>

                  {/* CATERING SERVICES */}
                  {index === 0 && showServices && (
                    <div
                      className="relative"
                      ref={servicesRef}
                    >
                      <button
                        onClick={() =>
                          setServicesOpen(!servicesOpen)
                        }
                        aria-expanded={servicesOpen}
                        className="flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-white/10 hover:text-[#f7c52b]"
                      >
                        Catering Services

                        <ChevronDown
                          size={16}
                          className={`transition ${
                            servicesOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {servicesOpen && (
                        <div className="absolute left-0 top-full mt-3 w-60 rounded-2xl bg-white p-2 text-gray-800 shadow-2xl">
                          <span className="absolute -top-1.5 left-10 h-3 w-3 rotate-45 bg-white" />

                          <Link
                            href="/services"
                            onClick={() =>
                              setServicesOpen(false)
                            }
                            className="relative block rounded-xl px-4 py-3 text-sm font-medium hover:bg-green-50"
                          >
                            All Catering Services
                          </Link>

                          <Link
                            href="/services"
                            onClick={() =>
                              setServicesOpen(false)
                            }
                            className="relative block rounded-xl px-4 py-3 text-sm font-medium hover:bg-green-50"
                          >
                            Explore Packages
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          </div>

          {/* RIGHT: SEARCH + AUTH */}
          <div className={`${bp.show} shrink-0 items-center gap-3`}>

            {/* SEARCH */}
            <Link
              href="/services"
              aria-label="Search catering services"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0f4a2d] text-white ring-1 ring-white/10 transition hover:bg-[#15603b]"
            >
              <Search size={22} />
            </Link>

            <span className="h-8 w-px bg-white/40" />

            {authLoading ? (
              <div
                className="flex items-center gap-3"
                aria-hidden="true"
              >
                <span className="h-[46px] w-[104px] animate-pulse rounded-full border-2 border-[#f7c52b]/40 bg-white/5" />

                <span className="h-[46px] w-[120px] animate-pulse rounded-full bg-[#f7c52b]/40" />
              </div>
            ) : !user ? (
              <>
                <Link
                  href="/login"
                  className="flex items-center gap-2 rounded-full border-2 border-[#f7c52b]/80 px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#f7c52b] hover:text-[#0a3a24]"
                >
                  <UserRound size={20} />
                  Login
                </Link>

                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full bg-[#f7c52b] px-5 py-2.5 text-[15px] font-semibold text-[#0a3a24] transition hover:bg-[#ffd54f]"
                >
                  <UserPlus size={20} />
                  Register
                </Link>
              </>
            ) : (
              <div
                className="relative"
                ref={profileRef}
              >
                <button
                  onClick={() =>
                    setProfileOpen(!profileOpen)
                  }
                  aria-expanded={profileOpen}
                  className="flex items-center gap-3 rounded-full border border-[#f7c52b]/50 py-1.5 pl-1.5 pr-4 text-white transition hover:bg-white/10"
                >
                  <Avatar
                    user={user}
                    className="h-10 w-10"
                  />

                  <div className="text-left leading-tight">
                    <p className="text-sm font-bold">
                      {user.name}
                    </p>

                    <p className="text-xs text-gray-300">
                      {roleLabel[user.role]}
                    </p>
                  </div>

                  <ChevronDown
                    size={17}
                    className={`transition ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* PROFILE DROPDOWN */}
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-3 w-72 rounded-2xl bg-white p-4 text-gray-900 shadow-2xl">
                    <span className="absolute -top-1.5 right-12 h-3 w-3 rotate-45 bg-white" />

                    <div className="relative flex items-center gap-3 border-b border-gray-200 pb-4">
                      <Avatar
                        user={user}
                        className="h-12 w-12"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">
                          {user.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          {roleLabel[user.role]}
                        </p>
                      </div>

                      <ChevronDown
                        size={18}
                        className="text-gray-800"
                      />
                    </div>

                    <div className="py-2">
                      {profileLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() =>
                              setProfileOpen(false)
                            }
                            className="flex items-center gap-4 rounded-lg px-2 py-2.5 text-[15px] font-medium transition hover:bg-green-50"
                          >
                            <Icon size={20} />
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>

                    {logoutError && (
                      <p className="mt-2 rounded-lg bg-red-500/10 px-2 py-2 text-sm text-red-600">
                        {logoutError}
                      </p>
                    )}

                    <div className="border-t border-gray-200 pt-2">
                      <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-4 rounded-lg px-2 py-2.5 text-[15px] font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <LogOut size={20} />

                        {loggingOut
                          ? "Logging out..."
                          : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`${bp.hide} rounded-lg border border-[#f7c52b]/50 p-2 text-white`}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X size={26} />
            ) : (
              <Menu size={26} />
            )}
          </button>
        </nav>

        {/* MOBILE NAVIGATION */}
        {mobileOpen && (
          <div
            className={`${bp.hide} absolute inset-x-0 top-full mt-2 max-h-[calc(100vh-110px)] overflow-y-auto rounded-2xl border border-[#d5b45b]/40 bg-[#0a3a24] px-4 py-4 shadow-2xl`}
          >
            <div className="flex flex-col gap-1">
              {activeLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive(link.href)
                      ? "bg-[#f7c52b] text-[#0a3a24]"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {showServices && (
                <Link
                  href="/services"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Catering Services
                </Link>
              )}

              {authLoading ? (
                <div
                  className="mt-3 flex gap-3 border-t border-white/10 pt-4"
                  aria-hidden="true"
                >
                  <span className="h-11 flex-1 animate-pulse rounded-full border-2 border-[#f7c52b]/40 bg-white/5" />

                  <span className="h-11 flex-1 animate-pulse rounded-full bg-[#f7c52b]/40" />
                </div>
              ) : !user ? (
                <div className="mt-3 flex gap-3 border-t border-white/10 pt-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#f7c52b]/80 py-3 text-sm font-semibold text-white"
                  >
                    <UserRound size={18} />
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#f7c52b] py-3 text-sm font-semibold text-[#0a3a24]"
                  >
                    <UserPlus size={18} />
                    Register
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-3 border-t border-white/10 px-4 pt-4">
                    <Avatar
                      user={user}
                      className="h-10 w-10"
                    />

                    <div>
                      <p className="text-sm font-bold text-[#f7c52b]">
                        {user.name}
                      </p>

                      <p className="text-xs text-gray-300">
                        {roleLabel[user.role]}
                      </p>
                    </div>
                  </div>

                  {profileLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white hover:bg-white/10"
                      >
                        <Icon size={18} />
                        {item.name}
                      </Link>
                    );
                  })}

                  {logoutError && (
                    <p className="mt-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-400">
                      {logoutError}
                    </p>
                  )}

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-400 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut size={18} />

                    {loggingOut
                      ? "Logging out..."
                      : "Logout"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}