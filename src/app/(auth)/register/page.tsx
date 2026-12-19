"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  ImageIcon,
  Link2,
  Loader2,
  Lock,
  Mail,
  Upload,
  User as UserIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { signUp } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AuthProvider";
import { isImgbbConfigured, uploadImageToImgbb } from "@/lib/imgbb";
import { cn, initials, isHttpUrl, passwordChecks } from "@/lib/utils";

function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/login") || trimmed.startsWith("/register")) {
    return null;
  }
  return trimmed;
}

function resolveBuyerDestination(redirect: string | null): string {
  const target = safeRedirect(redirect);
  if (!target) return "/dashboard/buyer";
  const clean = target.split("?")[0].split("#")[0];
  if (clean.startsWith("/dashboard/seller") || clean.startsWith("/dashboard/admin")) return "/unauthorized";
  return target;
}

function Requirement({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={cn("flex items-center gap-1.5 text-xs transition-colors", ok ? "text-moss" : "text-muted")}>
      {ok ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3 text-ink/25" />}
      {label}
    </li>
  );
}

function RegisterInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { user, isPending, refresh } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const checks = passwordChecks(password);
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === password;
  const photoValid = isHttpUrl(imageUrl);
  const imgbbReady = isImgbbConfigured();

  // If a session already exists, go straight to the right place.
  useEffect(() => {
    if (isPending || !user) return;
    const clean = (safeRedirect(redirectParam) ?? "").split("?")[0];
    const target = clean.startsWith("/dashboard/seller") || clean.startsWith("/dashboard/admin")
      ? user.role === "admin"
        ? "/dashboard/admin"
        : user.role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/buyer"
      : resolveBuyerDestination(redirectParam);
    router.replace(target);
  }, [user, isPending, redirectParam, router]);

  useEffect(() => {
    setPreviewBroken(false);
  }, [imageUrl]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadImageToImgbb(file);
      setImageUrl(url);
      toast.success("Photo uploaded. Looking sharp!");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please paste an image URL instead.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanImage = imageUrl.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!checks.length || !checks.upper || !checks.lower) {
      setError("Password must be at least 6 characters and include both an uppercase and a lowercase letter.");
      return;
    }
    if (confirmPassword.length > 0 && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (cleanImage && !isHttpUrl(cleanImage)) {
      setError("Profile photo must be a valid http(s) image URL, or leave it blank.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUp.email({
        name: cleanName,
        email: cleanEmail,
        password,
        image: cleanImage || undefined,
      });

      if (result.error) {
        const message = result.error.message || "Could not create your account. Please try again.";
        setError(
          /exist/i.test(message)
            ? "An account with this email already exists. Try signing in instead."
            : message
        );
        return;
      }

      await refresh();
      toast.success("Welcome to PixelMart! Your buyer account is ready.");
      router.replace(resolveBuyerDestination(redirectParam));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create your account right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewSrc = photoValid && !previewBroken ? imageUrl.trim() : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="eyebrow flex items-center gap-2 text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Join the foundry
      </p>
      <h1 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-tight text-ink">Create your account</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        Start as a buyer — collect assets, checkout securely and download instantly. You can apply to become a seller
        anytime.
      </p>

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
        {/* Profile photo */}
        <div>
          <span className="label">
            Profile photo (optional)
          </span>
          <div className="rounded-2xl border border-ink/10 bg-cream p-3.5">
            <div className="flex items-center gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-ink">
                {previewSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewSrc}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-display text-lg font-extrabold text-lime">
                    {initials(name) || "PM"}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="inline-flex rounded-full border border-ink/10 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setPhotoMode("url")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                      photoMode === "url" ? "bg-ink text-paper" : "text-muted hover:text-ink"
                    )}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoMode("upload")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                      photoMode === "upload" ? "bg-ink text-paper" : "text-muted hover:text-ink"
                    )}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                  </button>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
                  {photoMode === "url"
                    ? "Optional — paste a hosted photo link (https://…), or leave blank for an avatar with your initials."
                    : "Optional — upload a PNG/JPG/WebP under 5 MB via imgbb, or leave blank."}
                </p>
              </div>
            </div>

            {photoMode === "url" ? (
              <div className="relative mt-3">
                <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="https://example.com/me.jpg"
                  className="input pl-10"
                  aria-label="Profile photo URL"
                />
              </div>
            ) : (
              <div className="mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => handleFile(event.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="btn-outline btn-sm w-full"
                >
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploading ? "Uploading…" : imageUrl ? "Replace uploaded photo" : "Choose image to upload"}
                </button>
                {!imgbbReady && (
                  <p className="mt-2 text-[11.5px] leading-snug text-gold">
                    Imgbb uploads are not configured in this environment — switch to “Image URL” and paste a hosted
                    link instead.
                  </p>
                )}
                {uploadError && <p className="mt-2 text-[11.5px] leading-snug text-rose">{uploadError}</p>}
                {imageUrl && imgbbReady && (
                  <p className="mt-2 truncate font-mono text-[10.5px] text-moss">Uploaded · {imageUrl}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="register-name" className="label">
            Full name
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Riley Carter"
              className="input pl-10"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="register-email"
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
          <label htmlFor="register-password" className="label">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 6 characters"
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
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Requirement ok={checks.length} label="At least 6 characters" />
            <Requirement ok={checks.upper} label="One uppercase letter" />
            <Requirement ok={checks.lower} label="One lowercase letter" />
          </ul>
        </div>

        <div>
          <label htmlFor="register-confirm" className="label">
            Confirm password (optional)
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your password (optional)"
              className="input pl-10"
            />
          </div>
          {confirmPassword.length > 0 && !passwordsMatch && (
            <p className="mt-1.5 text-xs text-rose">Passwords do not match yet.</p>
          )}
        </div>

        <button type="submit" disabled={submitting || uploading || (isPending && !user)} className="btn-primary btn-lg w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating your account…
            </>
          ) : (
            <>
              Create buyer account
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-[12px] leading-relaxed text-muted">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="font-medium text-ink underline decoration-ink/20 underline-offset-2 hover:decoration-accent">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy-policy" className="font-medium text-ink underline decoration-ink/20 underline-offset-2 hover:decoration-accent">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : "/login"}
          className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent-dark"
        >
          Sign in instead
        </Link>
      </p>
    </motion.div>
  );
}

function RegisterFallback() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-11 w-3/4" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton mt-6 h-28 w-full rounded-2xl" />
      <div className="skeleton h-12 w-full rounded-2xl" />
      <div className="skeleton h-12 w-full rounded-2xl" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterInner />
    </Suspense>
  );
}
