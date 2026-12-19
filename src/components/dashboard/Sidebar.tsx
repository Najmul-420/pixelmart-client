"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  LogOut,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Logo from "@/components/shared/Logo";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { DASHBOARD_NAV, DASHBOARD_SECTION, isNavItemActive } from "./nav";
import type { UserRole } from "@/lib/types";
import { cn, initials, openAiFinder } from "@/lib/utils";

interface SidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ role, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOutUser } = useAuth();
  const items = DASHBOARD_NAV[role];
  const section = DASHBOARD_SECTION[role];

  const handleSignOut = async () => {
    await signOutUser();
    router.replace("/");
  };

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-ink/10 bg-cream transition-transform duration-300 ease-out lg:translate-x-0",
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
        aria-label="Dashboard navigation"
      >
        {/* Brand */}
        <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
          <Logo href={role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/buyer"} />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink transition hover:bg-ink hover:text-paper lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace label */}
        <div className="mx-4 mb-4 rounded-2xl border border-ink/10 bg-paper px-4 py-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{section.label}</p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="text-[13px] font-semibold leading-snug text-ink">{section.tagline}</p>
            <StatusBadge status={role} label={role} dot={false} />
          </div>
        </div>

        {/* Nav */}
        <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {items.map((item) => {
            const active = isNavItemActive(pathname || "", item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-ink text-paper shadow-[0_10px_24px_-14px_rgba(20,20,22,0.7)]"
                    : "text-ink/72 hover:bg-ink/[0.055] hover:text-ink"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition",
                    active ? "bg-lime text-ink" : "bg-ink/[0.05] text-ink/65 group-hover:bg-ink/10 group-hover:text-ink"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate leading-tight", active && "font-semibold")}>{item.label}</span>
                  {item.hint && (
                    <span
                      className={cn(
                        "mt-0.5 block truncate text-[11px] leading-tight",
                        active ? "text-paper/55" : "text-muted/85"
                      )}
                    >
                      {item.hint}
                    </span>
                  )}
                </span>
                {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="space-y-2 border-t border-ink/10 px-4 py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              openAiFinder();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-ink bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:border-accent hover:bg-accent hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-lime" />
            AI Asset Finder
          </button>
          <Link
            href="/"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-ink/12 px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink/5"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            Back to marketplace
          </Link>

          {/* User card */}
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white px-3 py-2.5">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full border border-ink/10 object-cover"
              />
            ) : (
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[11px] font-bold text-lime">
                {initials(user?.name)}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold leading-tight text-ink">{user?.name ?? "PixelMart user"}</p>
              <p className="truncate text-[11px] leading-tight text-muted">{user?.email ?? ""}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-rose-soft hover:text-[#a62642]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          {role === "admin" && (
            <p className="flex items-center justify-center gap-1.5 pt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
              <ShieldCheck className="h-3 w-3 text-moss" />
              Elevated admin access
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
