"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, LayoutDashboard, Lock, LogIn, LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { roleHome, roleLabel } from "@/lib/utils";

export default function UnauthorizedPage() {
  const router = useRouter();
  const { user, isPending, signOutUser } = useAuth();

  const handleSwitchAccount = async () => {
    await signOutUser();
    router.push("/login");
  };

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-paper px-5 py-16">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-ink/10 bg-ink text-paper shadow-soft"
      >
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div className="relative px-6 py-10 text-center sm:px-12 sm:py-14">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-lime/30 bg-lime/10 text-lime">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <p className="eyebrow mt-6 text-lime">403 · Access restricted</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-extrabold leading-[1.03] text-cream sm:text-5xl">
            This area isn&apos;t open to your role.
          </h1>

          {isPending ? (
            <div className="mx-auto mt-5 h-5 w-64 max-w-full animate-pulse rounded-full bg-paper/10" />
          ) : user ? (
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-paper/65">
              You&apos;re signed in as{" "}
              <span className="font-semibold text-cream">{user.name || user.email}</span> with the{" "}
              <span className="inline-flex items-center gap-1 rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-lime">
                {roleLabel(user.role)}
              </span>{" "}
              role. That role can&apos;t open the page you requested.
            </p>
          ) : (
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-paper/65">
              You need to be signed in with the right role to view this page. Sign in and we&apos;ll take you to the
              dashboard that matches your account.
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <>
                <Link href={roleHome(user.role)} className="btn-accent btn-lg">
                  <LayoutDashboard className="h-4 w-4" />
                  Go to my {roleLabel(user.role).toLowerCase()} dashboard
                </Link>
                <button type="button" onClick={handleSwitchAccount} className="btn-light btn-lg">
                  <LogOut className="h-4 w-4" />
                  Switch account
                </button>
              </>
            ) : (
              <Link href="/login" className="btn-accent btn-lg">
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-paper/10 pt-6 text-xs text-paper/55">
            <Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-lime">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to marketplace
            </Link>
            <Link href="/explore" className="transition hover:text-lime">
              Explore assets
            </Link>
            <Link href="/contact" className="transition hover:text-lime">
              Contact support
            </Link>
          </div>

          <p className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/35">
            <Lock className="h-3 w-3" />
            Role-based access control by PixelMart
          </p>
        </div>
      </motion.div>
    </div>
  );
}
