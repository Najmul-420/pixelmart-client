"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import { authClient, signIn } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AuthProvider";
import type { UserRole } from "@/lib/types";
import { roleHome } from "@/lib/utils";

const DEMO_ACCOUNTS: Array<{ label: string; email: string; password: string; role: UserRole }> = [
  { label: "Buyer", email: "jordan@pixelmart.com", password: "Buyer@123", role: "buyer" },
  { label: "Seller", email: "aria@pixelmart.com", password: "Seller@123", role: "seller" },
  { label: "Admin", email: "admin@pixelmart.com", password: "Admin@123", role: "admin" },
];

/** Returns the role dashboard a path belongs to, or null when the path is public. */
function dashboardRoleFor(path: string): UserRole | null {
  const clean = path.split("?")[0].split("#")[0];
  if (clean === "/dashboard/admin" || clean.startsWith("/dashboard/admin/")) return "admin";
  if (clean === "/dashboard/seller" || clean.startsWith("/dashboard/seller/")) return "seller";
  if (clean === "/dashboard/buyer" || clean.startsWith("/dashboard/buyer/")) return "buyer";
  return null;
}

function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/login") || trimmed.startsWith("/register")) {
    return null;
  }
  return trimmed;
}

/** Decides where a freshly authenticated user should land, honouring role rules. */
function resolveDestination(role: UserRole, redirect: string | null): string {
  const target = safeRedirect(redirect);
  if (target) {
    const requiredRole = dashboardRoleFor(target);
    if (requiredRole && requiredRole !== role) return "/unauthorized";
    return target;
  }
  return roleHome(role);
}

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const urlError = searchParams.get("error");

  const { user, isPending, refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(urlError ? "Sign in with Google could not be completed. Please try again." : null);

  const registered = searchParams.get("registered") === "1";

  // Already authenticated visitors never see the form again — but we never redirect unauthenticated reloads.
  useEffect(() => {
    if (isPending || !user) return;
    if (user.status === "blocked") return;
    router.replace(resolveDestination(user.role, redirectParam));
  }, [user, isPending, redirectParam, router]);

  const destinationHint = useMemo(() => {
    const target = safeRedirect(redirectParam);
    if (!target) return null;
    return target;
  }, [redirectParam]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn.email({ email: cleanEmail, password, rememberMe: true });
      if (result.error) {
        setError(result.error.message || "Invalid email or password. Please try again.");
        return;
      }

      const rawUser = (result.data as { user?: Record<string, unknown> } | null)?.user;
      const role = (rawUser?.role as UserRole | undefined) ?? "buyer";
      const status = (rawUser?.status as string | undefined) ?? "active";

      await refresh();

      if (status === "blocked") {
        await authClient.signOut().catch(() => undefined);
        await refresh();
        setError("Your account has been blocked. Please contact support for assistance.");
        return;
      }

      toast.success("Welcome back to PixelMart!");
      router.replace(resolveDestination(role, redirectParam));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (googleLoading) return;
    setError(null);
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}/dashboard`;
      await signIn.social({ provider: "google", callbackURL });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in is not available right now. Please use email and password."
      );
      setGoogleLoading(false);
    }
  };

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
  };

  const busy = submitting || googleLoading || (isPending && !user);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="eyebrow flex items-center gap-2 text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Welcome back
      </p>
      <h1 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-tight text-ink">Sign in to PixelMart</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        {destinationHint && destinationHint.startsWith("/dashboard") ? (
          <>
            Sign in to continue to <span className="font-semibold text-ink">{destinationHint}</span>.
          </>
        ) : (
          "Access your library, wishlist, downloads and creator tools."
        )}
      </p>

      {registered && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-moss/25 bg-moss-soft px-4 py-3 text-sm text-moss">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Account created successfully. Sign in below to continue.</p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="mt-5 overflow-hidden"
            role="alert"
          >
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose/25 bg-rose-soft px-4 py-3 text-sm text-[#a62642]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@studio.com"
              className="input pl-10"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="label">
              Password
            </label>
            <span className="mb-1.5 text-[11px] font-medium text-muted">Forgot password is disabled by design</span>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="input pl-10 pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={busy} className="btn-primary btn-lg w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink/10" />
        <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">or continue with</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <button type="button" onClick={handleGoogle} disabled={busy} className="btn-outline w-full">
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.86c2.26-2.08 3.58-5.15 3.58-8.64Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a12 12 0 0 0 0 10.74l3.98-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
            />
          </svg>
        )}
        Continue with Google
      </button>

      {/* Demo accounts (seeded) */}
      <div className="mt-7 rounded-2xl border border-ink/10 bg-cream p-4">
        <p className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">
          <Wand2 className="h-3.5 w-3.5 text-accent" />
          Demo accounts — tap to autofill
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => fillDemo(account)}
              className="rounded-xl border border-ink/10 bg-white px-2 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-ink hover:shadow-sm"
            >
              <span className="block text-xs font-bold text-ink">{account.label}</span>
              <span className="mt-0.5 block truncate font-mono text-[9.5px] text-muted">{account.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        New to PixelMart?{" "}
        <Link
          href={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : "/register"}
          className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent-dark"
        >
          Create a free account
        </Link>
      </p>
    </motion.div>
  );
}

function LoginFallback() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-11 w-3/4" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton mt-6 h-12 w-full rounded-2xl" />
      <div className="skeleton h-12 w-full rounded-2xl" />
      <div className="skeleton h-12 w-full rounded-full" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginInner />
    </Suspense>
  );
}
