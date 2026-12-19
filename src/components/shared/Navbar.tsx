"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import AIRecommendationModal from "./AIRecommendationModal";
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import StatusBadge from "./StatusBadge";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { cn, initials, roleHome, roleLabel } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Creators", href: "/creators" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-paper bg-accent px-1 font-mono text-[9.5px] font-bold leading-none text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, signOutUser } = useAuth();
  const { ids: wishlistIds } = useWishlist();
  const { count: cartCount, openDrawer } = useCart();
  const { ids: compareIds, setOpen: setCompareOpen } = useCompare();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState("");
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const isHome = pathname === "/";
  const isBuyer = !user || user.role === "buyer";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOpenAi = () => {
      setMobileOpen(false);
      setAiOpen(true);
    };
    window.addEventListener("pixelmart:open-ai", onOpenAi);
    return () => window.removeEventListener("pixelmart:open-ai", onOpenAi);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await signOutUser();
    toast.success("Signed out. See you soon!");
    router.push("/");
  };

  const submitMobileSearch = (value: string) => {
    setMobileOpen(false);
    const trimmed = value.trim();
    router.push(trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : "/explore");
  };

  const profilePath = user ? (user.role === "admin" ? "/dashboard/admin" : `/dashboard/${user.role}/profile`) : "/login";

  return (
    <>
      <header className="sticky top-0 z-[70]">
        {isHome && (
          <div className="bg-ink text-paper">
            <div className="container-x flex items-center justify-center gap-2 py-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-lime" />
              <span className="truncate">
                Launch offer — 10% off your first asset with code <span className="font-semibold text-lime">WELCOME10</span>
              </span>
            </div>
          </div>
        )}

        <div
          className={cn(
            "border-b transition-all duration-300",
            scrolled || !isHome
              ? "border-ink/10 bg-paper/90 shadow-[0_14px_40px_-32px_rgba(20,20,22,0.6)] backdrop-blur-xl"
              : "border-transparent bg-paper/75 backdrop-blur-md"
          )}
        >
          <div className="container-x flex h-[68px] items-center justify-between gap-3">
            <Logo />

            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                      active ? "text-ink" : "text-ink/65 hover:text-ink"
                    )}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute inset-x-3.5 -bottom-[1px] h-[2px] rounded-full bg-accent"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="group hidden items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-lime sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent transition group-hover:text-lime" />
                <span className="hidden md:inline">AI Finder</span>
              </button>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/80 transition hover:bg-ink/6 hover:text-ink"
                aria-label="Compare assets"
                title="Compare assets"
              >
                <ArrowLeftRight className="h-[18px] w-[18px]" />
                <CountBadge count={compareIds.length} />
              </button>

              {isBuyer && (
                <Link
                  href={user ? "/dashboard/buyer/wishlist" : "/login?redirect=/dashboard/buyer/wishlist"}
                  className="relative hidden h-10 w-10 items-center justify-center rounded-full text-ink/80 transition hover:bg-ink/6 hover:text-ink sm:inline-flex"
                  aria-label="Wishlist"
                  title="Wishlist"
                >
                  <Heart className="h-[18px] w-[18px]" />
                  <CountBadge count={wishlistIds.length} />
                </Link>
              )}

              <button
                type="button"
                onClick={openDrawer}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/80 transition hover:bg-ink/6 hover:text-ink"
                aria-label="Open cart"
                title="Cart"
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                <CountBadge count={cartCount} />
              </button>

              <span className="mx-1 hidden h-6 w-px bg-ink/12 sm:block" />

              {isPending ? (
                <span className="skeleton hidden h-9 w-24 rounded-full sm:block" />
              ) : user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((open) => !open)}
                    className="flex items-center gap-2 rounded-full border border-ink/12 bg-cream py-1 pl-1 pr-2 transition hover:border-ink/30"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                  >
                    {user.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={user.image}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-bold text-lime">
                        {initials(user.name)}
                      </span>
                    )}
                    <span className="hidden max-w-[92px] truncate text-xs font-semibold sm:block">{user.name.split(" ")[0]}</span>
                    <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition", userMenuOpen && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-cream p-2 shadow-2xl"
                      >
                        <div className="mb-1 flex items-center gap-3 rounded-xl bg-white/70 px-3 py-3">
                          {user.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={user.image}
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink font-mono text-xs font-bold text-lime">
                              {initials(user.name)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{user.name}</p>
                            <p className="truncate text-[11px] text-muted">{user.email}</p>
                            <div className="mt-1">
                              <StatusBadge status={user.role} label={roleLabel(user.role)} />
                            </div>
                          </div>
                        </div>

                        <Link
                          href={roleHome(user.role)}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-ink/5"
                          role="menuitem"
                        >
                          <LayoutDashboard className="h-4 w-4 text-muted" />
                          Dashboard
                        </Link>
                        <Link
                          href={profilePath}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-ink/5"
                          role="menuitem"
                        >
                          <UserIcon className="h-4 w-4 text-muted" />
                          Profile
                        </Link>
                        {user.role === "buyer" && (
                          <Link
                            href="/dashboard/buyer/purchases"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-ink/5"
                            role="menuitem"
                          >
                            <ShoppingBag className="h-4 w-4 text-muted" />
                            My purchases
                          </Link>
                        )}
                        <div className="my-1 h-px bg-ink/8" />
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#b42843] transition hover:bg-rose-soft"
                          role="menuitem"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden items-center gap-1.5 sm:flex">
                  <Link href="/login" className="btn-ghost text-[13px]">
                    Sign in
                  </Link>
                  <Link href="/register" className="btn-primary btn-sm">
                    Get started
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/6 lg:hidden"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile panel */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 top-[68px] z-40 bg-ink/40 backdrop-blur-[2px] lg:hidden"
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-3 top-[calc(100%+6px)] z-50 max-h-[calc(100vh-100px)] overflow-y-auto rounded-3xl border border-ink/10 bg-cream p-4 shadow-2xl lg:hidden"
              >
                <SearchBar
                  value={mobileSearch}
                  onChange={setMobileSearch}
                  onSubmit={submitMobileSearch}
                  size="md"
                  placeholder="Search assets…"
                />

                <nav className="mt-4 grid gap-0.5" aria-label="Mobile">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-3.5 py-3 text-[15px] font-semibold text-ink transition hover:bg-ink/5"
                    >
                      {link.label}
                      <span className="font-mono text-[10px] text-muted">↗</span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setAiOpen(true);
                    }}
                    className="flex items-center justify-between rounded-2xl bg-ink px-3.5 py-3 text-left text-[15px] font-semibold text-paper transition hover:bg-accent"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-lime" />
                      AI Asset Finder
                    </span>
                    <span className="font-mono text-[10px] text-paper/60">NEW</span>
                  </button>
                  <Link
                    href="/become-a-seller"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-3.5 py-3 text-[15px] font-semibold text-ink transition hover:bg-ink/5"
                  >
                    Become a seller
                    <span className="rounded-full bg-lime px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-ink">
                      90% payout
                    </span>
                  </Link>
                  <ThemeToggle variant="menu" />
                </nav>

                <div className="mt-3 border-t border-ink/10 pt-3">
                  {user ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2.5">
                        {user.image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={user.image} alt={user.name} referrerPolicy="no-referrer" className="h-9 w-9 rounded-full object-cover" />
                        ) : (
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-bold text-lime">
                            {initials(user.name)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold">{user.name}</p>
                          <p className="truncate text-[11px] text-muted">{user.email}</p>
                        </div>
                        <StatusBadge status={user.role} label={roleLabel(user.role)} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Link href={roleHome(user.role)} onClick={() => setMobileOpen(false)} className="btn-primary btn-sm justify-center">
                          Dashboard
                        </Link>
                        <button type="button" onClick={handleSignOut} className="btn-outline btn-sm justify-center">
                          Sign out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-outline btn-sm justify-center">
                        Sign in
                      </Link>
                      <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-primary btn-sm justify-center">
                        Create account
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <AIRecommendationModal open={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
