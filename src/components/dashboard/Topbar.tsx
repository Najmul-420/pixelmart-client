"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, Menu, PanelLeft, Sparkles, Store } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn, initials, openAiFinder } from "@/lib/utils";

interface TopbarProps {
  onMenuClick: () => void;
  title: string;
  subtitle?: string;
}

export default function Topbar({ onMenuClick, title, subtitle }: TopbarProps) {
  const router = useRouter();
  const { user, signOutUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOutUser();
    router.replace("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/12 bg-cream text-ink transition hover:border-ink hover:bg-ink hover:text-paper lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-cream text-ink lg:inline-flex">
            <PanelLeft className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold leading-tight tracking-tight text-ink sm:text-xl">
              {title}
            </h1>
            {subtitle && <p className="hidden truncate text-xs leading-tight text-muted sm:block">{subtitle}</p>}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openAiFinder}
            className="hidden items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-paper sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            AI Finder
          </button>
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-paper md:inline-flex"
          >
            <Store className="h-3.5 w-3.5" />
            Marketplace
          </Link>

          {/* User menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-full border border-ink/12 bg-cream py-1 pl-1 pr-2.5 transition hover:border-ink"
            >
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border border-ink/10 object-cover"
                />
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-[11px] font-bold text-lime">
                  {initials(user?.name)}
                </span>
              )}
              <span className="hidden max-w-[110px] truncate text-xs font-semibold text-ink sm:block">
                {user?.name?.split(" ")[0] ?? "Account"}
              </span>
              <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition-transform", menuOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-[calc(100%+0.6rem)] w-64 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-lift"
                >
                  <div className="border-b border-ink/8 px-4 py-3.5">
                    <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
                    <p className="truncate text-xs text-muted">{user?.email}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {user && <StatusBadge status={user.role} label={user.role} dot={false} />}
                      {user && <StatusBadge status={user.status} />}
                      {user?.isVerifiedSeller && <StatusBadge status="verified" />}
                    </div>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink/80 transition hover:bg-ink/5 hover:text-ink"
                      role="menuitem"
                    >
                      <Store className="h-4 w-4" />
                      Back to marketplace
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        openAiFinder();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink/80 transition hover:bg-ink/5 hover:text-ink"
                      role="menuitem"
                    >
                      <Sparkles className="h-4 w-4 text-accent" />
                      Open AI Finder
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#a62642] transition hover:bg-rose-soft"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
