"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, Mail, ShieldAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import { DASHBOARD_SECTION, navItemForPath, requiredRoleForPath } from "@/components/dashboard/nav";
import { FullScreenLoader } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { roleHome } from "@/lib/utils";

/**
 * Role-aware dashboard shell.
 * - Unauthenticated visitors are sent to /login?redirect=<path> (never the other way around).
 * - Authenticated users hitting another role's workspace land on /unauthorized.
 * - Blocked users see a dedicated notice with a sign-out action.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const rawPathname = usePathname();
  const pathname = rawPathname || "/dashboard";
  const router = useRouter();
  const { user, isPending, signOutUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const requiredRole = requiredRoleForPath(pathname);
  const isRoot = pathname === "/dashboard" || pathname === "/dashboard/";

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.status === "blocked") return;
    if (isRoot) {
      router.replace(roleHome(user.role));
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, isRoot, requiredRole, pathname, router]);

  // While the session resolves, or when the guard is about to redirect, show a neutral loader.
  if (isPending || !user || isRoot || (requiredRole !== null && user.role !== requiredRole)) {
    return <FullScreenLoader label={isPending || !user ? "Checking your session…" : "Opening your workspace…"} />;
  }

  const handleBlockedSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutUser();
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  };

  if (user.status === "blocked") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink bg-dots-light px-5 py-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg rounded-3xl border border-paper/12 bg-ink-soft p-7 text-paper shadow-soft sm:p-9"
        >
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose text-white">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <p className="eyebrow mt-6 text-lime">Account restricted</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-cream">
            Your account has been blocked
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-paper/65">
            An administrator has restricted access to your PixelMart workspace. Your orders, listings and reviews are safe,
            but dashboard tools and checkout are unavailable until the restriction is lifted.
          </p>
          <div className="mt-6 rounded-2xl border border-paper/10 bg-paper/5 px-4 py-3.5">
            <p className="text-sm font-semibold text-cream">{user.name}</p>
            <p className="text-xs text-paper/55">{user.email}</p>
          </div>
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/contact" className="btn-light flex-1">
              <Mail className="h-4 w-4" />
              Contact support
            </Link>
            <button
              type="button"
              onClick={() => void handleBlockedSignOut()}
              disabled={signingOut}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-paper/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:bg-accent hover:text-white disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {signingOut ? "Signing out…" : "Sign out & switch account"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const role = user.role;
  const section = DASHBOARD_SECTION[role];
  const item = navItemForPath(pathname, role);
  const title = item?.label ?? section.label;
  const subtitle = item?.hint ?? section.tagline;

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-72">
        <Topbar onMenuClick={() => setSidebarOpen(true)} title={title} subtitle={subtitle} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>

        <footer className="mx-auto w-full max-w-[1440px] px-4 pb-6 sm:px-6 lg:px-8">
          <p className="border-t border-ink/8 pt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
            PixelMart · {section.label} · every number computed live from your MongoDB data
          </p>
        </footer>
      </div>
    </div>
  );
}
