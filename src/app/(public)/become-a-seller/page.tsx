"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Loader2,
  LogIn,
  Phone,
  RefreshCcw,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wallet,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Reveal from "@/components/shared/Reveal";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { api, getErrorMessage } from "@/lib/axios";
import type { SellerApplication } from "@/lib/types";
import { formatDate, formatDateTime } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Wallet,
    title: "Keep 90% of every sale",
    text: "A flat 10% platform fee — no listing fees, no hidden charges, no pay-to-rank ads.",
  },
  {
    icon: BarChart3,
    title: "Real analytics, not guesswork",
    text: "Track gross revenue, fees, net earnings, monthly sales and best-selling assets in your dashboard.",
  },
  {
    icon: Globe,
    title: "Reach buyers worldwide",
    text: "Your work appears in the curated catalog, category pages and AI-powered discovery.",
  },
  {
    icon: ShieldCheck,
    title: "Verified creator badge",
    text: "Build trust with a verified badge and verified-purchase reviews from real buyers.",
  },
];

const STEPS = [
  { step: "01", title: "Submit your application", text: "Tell us about your craft, experience and a link to your portfolio." },
  { step: "02", title: "We review it by hand", text: "Our team checks your work and responds as quickly as we can." },
  { step: "03", title: "Upload & get approved", text: "Once promoted to seller, publish assets — each listing is reviewed before going live." },
  { step: "04", title: "Earn on every sale", text: "Buyers pay via Stripe; 90% of every order lands in your earnings dashboard." },
];

interface FormState {
  fullName: string;
  phone: string;
  portfolioUrl: string;
  experience: string;
  skills: string;
  motivation: string;
}

const EMPTY_FORM: FormState = {
  fullName: "",
  phone: "",
  portfolioUrl: "",
  experience: "",
  skills: "",
  motivation: "",
};

function formFromApplication(app: SellerApplication): FormState {
  return {
    fullName: app.fullName ?? "",
    phone: app.phone ?? "",
    portfolioUrl: app.portfolioUrl ?? "",
    experience: app.experience ?? "",
    skills: (app.skills ?? []).join(", "),
    motivation: app.motivation ?? "",
  };
}

function ApplicationForm({
  initial,
  mode,
  onSubmitted,
}: {
  initial: FormState;
  mode: "apply" | "reapply";
  onSubmitted: (application: SellerApplication) => void;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const parsedSkills = () =>
    Array.from(
      new Set(
        form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const portfolioUrl = form.portfolioUrl.trim();
    const experience = form.experience.trim();
    const skills = parsedSkills();

    if (fullName.length < 2 || fullName.length > 80) next.fullName = "Full name must be between 2 and 80 characters.";
    if (!/^[+()\-.\s\d]{6,30}$/.test(phone)) next.phone = "Enter a valid phone number (6–30 digits, + and spaces allowed).";
    if (portfolioUrl) {
      try {
        const url = new URL(portfolioUrl);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("bad");
      } catch {
        next.portfolioUrl = "Portfolio URL must start with http:// or https://";
      }
    }
    if (experience.length < 10) next.experience = "Describe your experience in at least 10 characters.";
    if (experience.length > 2000) next.experience = "Keep your experience under 2000 characters.";
    if (skills.length === 0) next.skills = "List at least one skill, separated by commas.";
    if (skills.length > 15) next.skills = "Please list at most 15 skills.";
    if (form.motivation.trim().length > 1000) next.motivation = "Motivation must be 1000 characters or fewer.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await api.post<{ data: SellerApplication }>("/sellers/apply", {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        portfolioUrl: form.portfolioUrl.trim(),
        experience: form.experience.trim(),
        skills: parsedSkills().map((skill) => skill.slice(0, 40)),
        motivation: form.motivation.trim(),
      });
      toast.success(mode === "reapply" ? "Application re-submitted — good luck!" : "Application submitted! We'll review it shortly.");
      onSubmitted(response.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not submit your application."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="app-fullname" className="label">
            Full legal name <span className="text-accent">*</span>
          </label>
          <input
            id="app-fullname"
            type="text"
            value={form.fullName}
            onChange={(event) => update("fullName", event.target.value)}
            placeholder="Aria Bennett"
            className="input"
            autoComplete="name"
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-rose">{errors.fullName}</p>}
        </div>
        <div>
          <label htmlFor="app-phone" className="label">
            Phone number <span className="text-accent">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="app-phone"
              type="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="+1 (415) 555-0134"
              className="input pl-10"
              autoComplete="tel"
            />
          </div>
          {errors.phone && <p className="mt-1.5 text-xs text-rose">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="app-portfolio" className="label">
          Portfolio or store link <span className="font-normal text-muted">(optional)</span>
        </label>
        <div className="relative">
          <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="app-portfolio"
            type="url"
            value={form.portfolioUrl}
            onChange={(event) => update("portfolioUrl", event.target.value)}
            placeholder="https://dribbble.com/your-studio"
            className="input pl-10"
          />
        </div>
        {errors.portfolioUrl && <p className="mt-1.5 text-xs text-rose">{errors.portfolioUrl}</p>}
      </div>

      <div>
        <label htmlFor="app-experience" className="label">
          Tell us about your experience <span className="text-accent">*</span>
        </label>
        <textarea
          id="app-experience"
          value={form.experience}
          onChange={(event) => update("experience", event.target.value)}
          placeholder="What do you make, how long have you been doing it, and what kind of assets would you sell on PixelMart?"
          className="textarea min-h-[130px]"
          maxLength={2000}
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>{errors.experience ? <span className="text-rose">{errors.experience}</span> : "At least 10 characters."}</span>
          <span className="font-mono">{form.experience.length}/2000</span>
        </div>
      </div>

      <div>
        <label htmlFor="app-skills" className="label">
          Skills <span className="text-accent">*</span>
        </label>
        <input
          id="app-skills"
          type="text"
          value={form.skills}
          onChange={(event) => update("skills", event.target.value)}
          placeholder="UI design, Figma, icon systems, 3D illustration"
          className="input"
        />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span>{errors.skills ? <span className="text-rose">{errors.skills}</span> : "Separate skills with commas (max 15)."}</span>
          <span className="font-mono">{parsedSkills().length}/15 skills</span>
        </div>
        {parsedSkills().length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {parsedSkills().map((skill) => (
              <span key={skill} className="chip bg-white">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="app-motivation" className="label">
          Why PixelMart? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="app-motivation"
          value={form.motivation}
          onChange={(event) => update("motivation", event.target.value)}
          placeholder="What would you love to build and sell here?"
          className="textarea min-h-[100px]"
          maxLength={1000}
        />
        <div className="mt-1 text-right font-mono text-[11px] text-muted">{form.motivation.length}/1000</div>
      </div>

      <button type="submit" disabled={submitting} className="btn-accent btn-lg w-full">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {mode === "reapply" ? "Re-submitting application…" : "Submitting application…"}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            {mode === "reapply" ? "Re-submit application" : "Submit application"}
          </>
        )}
      </button>
    </form>
  );
}

export default function BecomeSellerPage() {
  const { user, isPending, refresh } = useAuth();

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [appLoading, setAppLoading] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const isBuyer = user?.role === "buyer";

  const loadApplication = useCallback(async () => {
    setAppLoading(true);
    setAppError(null);
    try {
      const response = await api.get<{ data: SellerApplication | null }>("/sellers/my-application");
      setApplication(response.data.data ?? null);
    } catch (err) {
      setAppError(getErrorMessage(err, "Could not load your application status."));
    } finally {
      setAppLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!isBuyer) {
      setApplication(null);
      setAppLoading(false);
      return;
    }
    void loadApplication();
  }, [isPending, isBuyer, loadApplication]);

  // If the account is approved while viewing (role updated), reflect it.
  useEffect(() => {
    if (application?.status === "approved" && user?.role === "buyer") {
      void refresh();
    }
  }, [application?.status, user?.role, refresh]);

  const status = application?.status ?? null;
  const showForm = isBuyer && !appLoading && !appError && (!application || (status === "rejected" && editing));
  const initialForm: FormState = application
    ? formFromApplication(application)
    : { ...EMPTY_FORM, fullName: user?.name ?? "", phone: user?.phone ?? "" };

  return (
    <div className="bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-10 h-96 w-96 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-lime/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="eyebrow flex items-center gap-2 text-lime">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                Become a PixelMart creator
              </p>
              <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl lg:text-[3.4rem]">
                Turn your craft into a <span className="text-lime">storefront.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-paper/70">
                Join a curated catalog of independent designers, illustrators, type designers and developers. We handle
                checkout, secure delivery and reviews — you keep 90% of every sale.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {user?.role === "seller" ? (
                  <Link href="/dashboard/seller" className="btn-accent btn-lg">
                    Open seller dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <a href="#application" className="btn-accent btn-lg">
                    {status === "pending" ? "View application status" : "Start your application"}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                )}
                <Link
                  href="/explore"
                  className="btn-lg inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-7 py-3.5 text-[15px] font-semibold text-cream transition hover:border-lime hover:bg-lime hover:text-ink"
                >
                  See what sells
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-paper/10 pt-6">
                {[
                  { value: "90%", label: "Creator revenue share" },
                  { value: "10%", label: "Flat platform fee" },
                  { value: "0", label: "Listing fees" },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-display text-3xl font-extrabold text-lime">{item.value}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {BENEFITS.map((benefit, index) => (
                <Reveal key={benefit.title} delay={index * 0.06} className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-paper/12 bg-paper/[0.06] p-5 backdrop-blur">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lime text-ink">
                      <benefit.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold text-cream">{benefit.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-paper/60">{benefit.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Application area */}
      <section id="application" className="container-x scroll-mt-24 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          {/* Auth loading */}
          {isPending ? (
            <div className="rounded-3xl border border-ink/10 bg-cream p-6 sm:p-8">
              <div className="skeleton h-6 w-48" />
              <div className="skeleton mt-3 h-4 w-full" />
              <div className="skeleton mt-6 h-12 w-full rounded-2xl" />
              <div className="skeleton mt-3 h-12 w-full rounded-2xl" />
              <div className="skeleton mt-3 h-28 w-full rounded-2xl" />
              <div className="skeleton mt-5 h-12 w-full rounded-full" />
            </div>
          ) : !user ? (
            /* Guests */
            <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-cream p-8 text-center sm:p-12">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-lime">
                <LogIn className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold text-ink">Sign in as a buyer to apply</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                Seller applications are submitted from a PixelMart account. Sign in — or create a free buyer account in
                under a minute — and your application will be waiting right here.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/login?redirect=%2Fbecome-a-seller" className="btn-primary btn-lg">
                  <LogIn className="h-4 w-4" />
                  Sign in to apply
                </Link>
                <Link href="/register?redirect=%2Fbecome-a-seller" className="btn-outline btn-lg">
                  <UserPlus className="h-4 w-4" />
                  Create account
                </Link>
              </div>
            </div>
          ) : user.role === "seller" ? (
            /* Already a seller */
            <div className="relative overflow-hidden rounded-3xl border border-moss/25 bg-moss-soft p-8 text-center sm:p-12">
              <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-moss text-white">
                <BadgeCheck className="h-8 w-8" />
              </span>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <h2 className="font-display text-3xl font-bold text-ink">You&apos;re an approved creator!</h2>
                {user.isVerifiedSeller && <StatusBadge status="verified" size="md" />}
              </div>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink/70">
                Your seller account is active. Upload new assets, track sales and manage your storefront from the seller
                dashboard.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/dashboard/seller" className="btn-primary btn-lg">
                  <Rocket className="h-4 w-4" />
                  Open seller dashboard
                </Link>
                <Link href="/dashboard/seller/products/add" className="btn-outline btn-lg">
                  <Layers className="h-4 w-4" />
                  Upload an asset
                </Link>
              </div>
            </div>
          ) : user.role === "admin" ? (
            /* Admin */
            <div className="rounded-3xl border border-ink/10 bg-cream p-8 text-center sm:p-12">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-lime">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold text-ink">Admins don&apos;t need to apply</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                Your account already has full platform access. Review seller applications, manage the catalog and audit
                payments from the admin dashboard.
              </p>
              <Link href="/dashboard/admin/sellers" className="btn-primary btn-lg mt-7">
                Review seller applications
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : appLoading ? (
            <div className="rounded-3xl border border-ink/10 bg-cream p-6 sm:p-8">
              <div className="skeleton h-6 w-48" />
              <div className="skeleton mt-3 h-4 w-full" />
              <div className="skeleton mt-6 h-28 w-full rounded-2xl" />
              <div className="skeleton mt-4 h-12 w-48 rounded-full" />
            </div>
          ) : appError ? (
            <div className="rounded-3xl border border-rose/25 bg-rose-soft p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-[#a62642]" />
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">We couldn&apos;t load your application</h2>
              <p className="mt-2 text-sm text-ink/70">{appError}</p>
              <button type="button" onClick={loadApplication} className="btn-primary mt-6">
                <RefreshCcw className="h-4 w-4" />
                Try again
              </button>
            </div>
          ) : showForm ? (
            <div className="rounded-3xl border border-ink/10 bg-cream p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="eyebrow flex items-center gap-2 text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {status === "rejected" ? "Update & re-submit" : "Seller application"}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-ink">
                    {status === "rejected" ? "Give your application another shot" : "Tell us about your craft"}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                    Fields marked with <span className="font-semibold text-accent">*</span> are required. Accurate
                    details help our team review your application faster.
                  </p>
                </div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lime">
                  <Briefcase className="h-5 w-5" />
                </span>
              </div>

              {status === "rejected" && application?.rejectionReason && (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose/25 bg-rose-soft px-4 py-3 text-sm text-[#a62642]">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Previous application feedback</p>
                    <p className="mt-0.5 leading-relaxed">{application.rejectionReason}</p>
                  </div>
                </div>
              )}

              <div className="mt-7">
                <ApplicationForm
                  key={application?.updatedAt ?? "new"}
                  initial={initialForm}
                  mode={status === "rejected" ? "reapply" : "apply"}
                  onSubmitted={(submitted) => {
                    setApplication(submitted);
                    setEditing(false);
                    void refresh();
                  }}
                />
              </div>
            </div>
          ) : application && status === "pending" ? (
            /* Pending status */
            <div className="overflow-hidden rounded-3xl border border-gold/30 bg-cream">
              <div className="flex flex-col gap-4 border-b border-ink/10 bg-gold-soft/60 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gold text-white" style={{ width: 52, height: 52 }}>
                    <Clock className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="eyebrow text-[#8a6208]">Application received</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">Your application is under review</h2>
                  </div>
                </div>
                <StatusBadge status="pending" label="Pending review" size="md" />
              </div>

              <div className="px-6 py-7 sm:px-8">
                <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">What happens next?</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      Our team reviews applications by hand. Once approved, your account is upgraded to a seller and the
                      seller dashboard unlocks automatically.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void loadApplication();
                      void refresh();
                    }}
                    className="btn-outline btn-sm shrink-0"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Refresh status
                  </button>
                </div>

                <dl className="mt-6 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Submitted by</dt>
                    <dd className="mt-1 font-semibold text-ink">{application.fullName}</dd>
                    <dd className="text-muted">{application.userEmail}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Submitted on</dt>
                    <dd className="mt-1 font-semibold text-ink">{formatDateTime(application.createdAt)}</dd>
                    <dd className="text-muted">Updated {formatDate(application.updatedAt)}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Phone</dt>
                    <dd className="mt-1 font-semibold text-ink">{application.phone}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Portfolio</dt>
                    <dd className="mt-1 truncate font-semibold text-ink">
                      {application.portfolioUrl ? (
                        <a href={application.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-accent-dark underline underline-offset-2">
                          {application.portfolioUrl}
                        </a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Skills</dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {(application.skills ?? []).map((skill) => (
                        <span key={skill} className="chip bg-white">
                          {skill}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Experience</dt>
                    <dd className="mt-1.5 whitespace-pre-line leading-relaxed text-ink/80">{application.experience}</dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : application && status === "rejected" && !editing ? (
            /* Rejected status */
            <div className="overflow-hidden rounded-3xl border border-rose/25 bg-cream">
              <div className="flex flex-col gap-4 border-b border-ink/10 bg-rose-soft/60 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-rose text-white" style={{ width: 52, height: 52 }}>
                    <XCircle className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="eyebrow text-[#a62642]">Application update</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">Not accepted this time</h2>
                  </div>
                </div>
                <StatusBadge status="rejected" label="Not approved" size="md" />
              </div>

              <div className="px-6 py-7 sm:px-8">
                <div className="rounded-2xl border border-rose/25 bg-rose-soft px-5 py-4">
                  <p className="text-sm font-semibold text-[#a62642]">Reviewer feedback</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/80">
                    {application.rejectionReason || "Our team felt the application wasn't a fit at this time."}
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  You&apos;re welcome to strengthen your application and try again. Updating your experience, skills or
                  portfolio link and re-submitting sends it back into the review queue.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setEditing(true)} className="btn-primary">
                    <RefreshCcw className="h-4 w-4" />
                    Edit &amp; re-submit application
                  </button>
                  <Link href="/explore" className="btn-outline">
                    Keep exploring
                  </Link>
                </div>
              </div>
            </div>
          ) : application && status === "approved" ? (
            /* Approved but role not yet refreshed */
            <div className="rounded-3xl border border-moss/25 bg-moss-soft p-8 text-center sm:p-12">
              <CheckCircle2 className="mx-auto h-12 w-12 text-moss" />
              <h2 className="mt-4 font-display text-3xl font-bold text-ink">Your application was approved!</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink/70">
                Your account is being upgraded to a seller. Open your seller dashboard — if access is still restricted,
                sign out and back in once.
              </p>
              <Link href="/dashboard/seller" className="btn-primary btn-lg mt-7">
                Open seller dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-ink/10 bg-cream py-16 sm:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow flex items-center justify-center gap-2 text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              From application to first sale
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-[1.08] text-ink sm:text-4xl">
              Four steps to your storefront
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, index) => (
              <Reveal key={item.step} delay={index * 0.07} className="h-full">
                <div className="relative flex h-full flex-col rounded-3xl border border-ink/10 bg-paper p-6">
                  <span className="font-mono text-xs font-semibold text-accent">{item.step}</span>
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                  {index < STEPS.length - 1 && (
                    <ArrowRight className="absolute -right-3.5 top-8 hidden h-5 w-5 text-ink/20 lg:block" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-ink px-6 py-7 text-paper sm:flex-row sm:px-8">
            <div className="flex items-center gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
                <TrendingUp className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-cream">Have questions before applying?</p>
                <p className="mt-0.5 text-sm text-paper/60">Read the creator terms or talk to our partnerships team.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/terms#creators" className="btn-light btn-sm">
                Creator terms
              </Link>
              <Link href="/contact" className="btn-sm inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-xs font-semibold text-cream transition hover:border-lime hover:bg-lime hover:text-ink">
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
