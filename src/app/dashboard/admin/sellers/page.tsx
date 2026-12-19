"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction, promptText } from "@/lib/confirm";
import { apiGet, apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { ApplicationsMeta, SellerApplication, VerificationRequest } from "@/lib/types";
import { cn, formatDate, formatDateTime, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 8;

type Tab = "applications" | "verification";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-ink">
      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
      {value > 0 ? value.toFixed(1) : "New"}
    </span>
  );
}

export default function AdminSellersPage() {
  const [tab, setTab] = useState<Tab>("applications");

  /* ------------------------------ Applications ------------------------------ */
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  const {
    data: appsData,
    loading: appsLoading,
    error: appsError,
    reload: reloadApps,
  } = useApiData<{ data: SellerApplication[]; meta: ApplicationsMeta }>(
    () =>
      apiGetWithMeta<SellerApplication[], ApplicationsMeta>("/sellers/applications", {
        status: status === "all" ? undefined : status,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [status, debouncedSearch, page]
  );

  const applications = useMemo(() => appsData?.data ?? [], [appsData]);
  const appsMeta = appsData?.meta;
  const counts = appsMeta?.counts ?? { pending: 0, approved: 0, rejected: 0, total: 0 };

  /* --------------------------- Verification requests -------------------------- */
  const {
    data: verifications,
    loading: verLoading,
    error: verError,
    reload: reloadVer,
    setData: setVerifications,
  } = useApiData<VerificationRequest[]>(() => apiGet<VerificationRequest[]>("/sellers/verification-requests"), []);

  const verList = useMemo(() => verifications ?? [], [verifications]);

  const approveApplication = async (app: SellerApplication) => {
    const ok = await confirmAction({
      title: "Approve this seller application?",
      text: `${app.fullName} (${app.userEmail}) will be promoted from buyer to seller and can start publishing products right away.`,
      confirmText: "Approve & promote",
      icon: "success",
    });
    if (!ok) return;
    setBusyId(app.id);
    try {
      await api.patch(`/sellers/applications/${app.id}`, { status: "approved" });
      toast.success(`${app.fullName} is now a PixelMart seller.`);
      reloadApps();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not approve this application."));
    } finally {
      setBusyId(null);
    }
  };

  const rejectApplication = async (app: SellerApplication) => {
    const reason = await promptText({
      title: "Reject this application?",
      text: `Tell ${app.fullName} what to improve. They'll see this note and can edit and re-submit their application.`,
      inputLabel: "Rejection reason (required)",
      placeholder: "e.g. Please add a live portfolio link and more detail about your design experience.",
      confirmText: "Reject application",
      minLength: 3,
      danger: true,
    });
    if (reason === null) return;
    setBusyId(app.id);
    try {
      await api.patch(`/sellers/applications/${app.id}`, { status: "rejected", rejectionReason: reason });
      toast.success("Application rejected — the applicant can re-submit with your feedback.");
      reloadApps();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not reject this application."));
    } finally {
      setBusyId(null);
    }
  };

  const decideVerification = async (req: VerificationRequest, approve: boolean) => {
    const ok = await confirmAction({
      title: approve ? "Grant the verified creator badge?" : "Decline this verification request?",
      text: approve
        ? `${req.name} will display the Verified creator badge across PixelMart.`
        : `${req.name}'s request will be declined. They can request verification again later.`,
      confirmText: approve ? "Approve badge" : "Decline request",
      danger: !approve,
      icon: approve ? "success" : "warning",
    });
    if (!ok) return;
    setBusyId(req.id);
    try {
      await api.patch(`/sellers/verification-requests/${req.id}`, { approve });
      setVerifications((prev) => (prev ?? []).filter((item) => item.id !== req.id));
      toast.success(approve ? `${req.name} is now a verified creator.` : `Verification request from ${req.name} declined.`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this verification request."));
    } finally {
      setBusyId(null);
    }
  };

  const statusOptions: FilterOption[] = [
    { value: "pending", label: "Pending", count: counts.pending },
    { value: "approved", label: "Approved", count: counts.approved },
    { value: "rejected", label: "Rejected", count: counts.rejected },
    { value: "all", label: "All", count: counts.total },
  ];

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-ink/10 bg-paper p-1" role="tablist" aria-label="Seller management sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "applications"}
              onClick={() => setTab("applications")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition",
                tab === "applications" ? "bg-ink text-paper shadow-sm" : "text-ink/65 hover:text-ink"
              )}
            >
              <Store className="h-3.5 w-3.5" />
              Seller applications
              {counts.pending > 0 && (
                <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none", tab === "applications" ? "bg-lime text-ink" : "bg-accent text-white")}>
                  {counts.pending}
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "verification"}
              onClick={() => setTab("verification")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition",
                tab === "verification" ? "bg-ink text-paper shadow-sm" : "text-ink/65 hover:text-ink"
              )}
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              Verification requests
              {verList.length > 0 && (
                <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none", tab === "verification" ? "bg-lime text-ink" : "bg-accent text-white")}>
                  {verList.length}
                </span>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => (tab === "applications" ? reloadApps() : reloadVer())}
            disabled={tab === "applications" ? appsLoading : verLoading}
            className="btn-outline btn-sm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${(tab === "applications" ? appsLoading : verLoading) ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {tab === "applications" && (
          <div className="flex flex-col gap-3 border-t border-ink/8 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
            <FilterPills options={statusOptions} value={status} onChange={setStatus} ariaLabel="Filter applications by status" />
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email…"
                aria-label="Search applications"
                className="input pl-10 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/8 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------ Applications tab ------------------------------ */}
      {tab === "applications" && (
        <>
          {appsError ? (
            <DashError message={appsError} onRetry={reloadApps} />
          ) : appsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="skeleton h-11 w-11 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3.5 w-48" />
                      <div className="skeleton h-3 w-64" />
                    </div>
                  </div>
                  <div className="skeleton mt-4 h-16 w-full" />
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={Store}
              title={
                debouncedSearch
                  ? "No applications match your search"
                  : status === "pending"
                    ? "No pending seller applications"
                    : `No ${status === "all" ? "" : status} applications`
              }
              description={
                debouncedSearch
                  ? "Try a different name or email, or clear the search box."
                  : status === "pending"
                    ? "You're all caught up. New applications from buyers who want to sell will land here for review."
                    : "Switch to another status tab to see more applications."
              }
              action={
                status !== "all" || debouncedSearch ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("all");
                      setSearch("");
                    }}
                    className="btn-outline btn-sm"
                  >
                    View all applications
                  </button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="space-y-4">
                {applications.map((app, index) => {
                  const busy = busyId === app.id;
                  const pending = app.status === "pending";
                  return (
                    <motion.article
                      key={app.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                      className="overflow-hidden rounded-2xl border border-ink/10 bg-cream"
                    >
                      <div className="flex flex-col gap-4 p-5 sm:p-6">
                        {/* Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3.5">
                            <UserAvatar name={app.userName} image={app.userAvatar} size="md" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-[15px] font-bold text-ink">{app.fullName}</h3>
                                <StatusBadge status={app.status} />
                              </div>
                              <p className="mt-0.5 text-xs text-muted">
                                {app.userName} · {app.userEmail}
                              </p>
                              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Applied {formatDate(app.createdAt)}
                                {app.reviewedAt ? ` · reviewed ${formatDateTime(app.reviewedAt)}` : ""}
                              </p>
                            </div>
                          </div>
                          {pending && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void approveApplication(app)}
                                disabled={busy}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-moss bg-moss px-4 text-xs font-semibold text-white transition hover:border-ink hover:bg-ink disabled:opacity-60"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {busy ? "Working…" : "Approve"}
                              </button>
                              <button
                                type="button"
                                onClick={() => void rejectApplication(app)}
                                disabled={busy}
                                className="btn-danger h-9"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </div>
                          )}
                        </div>

                        {app.status === "rejected" && app.rejectionReason && (
                          <div className="rounded-xl border border-rose/25 bg-rose-soft px-4 py-3 text-[12.5px] leading-relaxed text-[#7c1d31]">
                            <span className="font-bold">Rejection reason sent to applicant:</span> {app.rejectionReason}
                          </div>
                        )}

                        {/* Details grid */}
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3">
                            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                              <Phone className="h-3 w-3" /> Phone
                            </p>
                            <p className="mt-1 truncate text-[13px] font-semibold text-ink">{app.phone}</p>
                          </div>
                          <div className="rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3">
                            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                              <Briefcase className="h-3 w-3" /> Portfolio
                            </p>
                            {app.portfolioUrl ? (
                              <a
                                href={app.portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 flex items-center gap-1 truncate text-[13px] font-semibold text-accent-dark underline-offset-2 hover:underline"
                              >
                                <span className="truncate">{app.portfolioUrl.replace(/^https?:\/\//, "")}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ) : (
                              <p className="mt-1 text-[13px] font-semibold text-muted">Not provided</p>
                            )}
                          </div>
                          <div className="rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3 sm:col-span-2">
                            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                              <Sparkles className="h-3 w-3" /> Skills
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {app.skills.map((skill) => (
                                <span key={skill} className="chip">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-3 lg:grid-cols-2">
                          <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Experience</p>
                            <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">{app.experience}</p>
                          </div>
                          <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Why PixelMart</p>
                            <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">
                              {app.motivation || <span className="text-muted">No motivation statement provided.</span>}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              {appsMeta && appsMeta.totalPages > 1 && (
                <div className="flex flex-col items-center gap-2 pt-1">
                  <Pagination page={appsMeta.page} totalPages={appsMeta.totalPages} onChange={setPage} />
                  <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                    Page {appsMeta.page} of {appsMeta.totalPages} · {formatNumber(appsMeta.total)} matching applications
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ------------------------------ Verification tab ------------------------------ */}
      {tab === "verification" && (
        <>
          <div className="flex items-start gap-2.5 rounded-2xl border border-violet/20 bg-violet-soft px-4 py-3.5 text-xs leading-relaxed text-violet">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Sellers request a verified badge from their profile page. Approving marks their account as a{" "}
              <span className="font-semibold">Verified creator</span> — the badge then appears on product pages, creator
              cards and listings. Declining simply clears the request so they can try again later.
            </p>
          </div>

          {verError ? (
            <DashError message={verError} onRetry={reloadVer} />
          ) : verLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="skeleton h-11 w-11 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3.5 w-44" />
                      <div className="skeleton h-3 w-56" />
                    </div>
                  </div>
                  <div className="skeleton mt-4 h-12 w-full" />
                </div>
              ))}
            </div>
          ) : verList.length === 0 ? (
            <EmptyState
              icon={BadgeCheck}
              title="No pending verification requests"
              description="When a seller asks for the verified creator badge from their profile, their request will appear here for approval."
            />
          ) : (
            <div className="space-y-4">
              {verList.map((req, index) => {
                const busy = busyId === req.id;
                return (
                  <motion.article
                    key={req.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                    className="rounded-2xl border border-ink/10 bg-cream p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <UserAvatar name={req.name} image={req.image} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[15px] font-bold text-ink">{req.name}</h3>
                            <StatusBadge status="pending-review" />
                          </div>
                          <p className="mt-0.5 text-xs text-muted">{req.email}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                            <Clock3 className="h-3 w-3" />
                            Requested {formatDateTime(req.requestedAt)} · Member since {formatDate(req.memberSince)}
                            {req.phone ? ` · ${req.phone}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void decideVerification(req, true)}
                          disabled={busy}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-moss bg-moss px-4 text-xs font-semibold text-white transition hover:border-ink hover:bg-ink disabled:opacity-60"
                        >
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {busy ? "Working…" : "Approve badge"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void decideVerification(req, false)}
                          disabled={busy}
                          className="btn-danger h-9"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-lime">
                          <Store className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Live products</p>
                          <p className="mt-0.5 text-sm font-bold text-ink">{formatNumber(req.productCount)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Lifetime sales</p>
                          <p className="mt-0.5 text-sm font-bold text-ink">{formatNumber(req.totalSales)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold-soft text-[#8a6208]">
                          <Star className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Average rating</p>
                          <p className="mt-0.5 text-sm">
                            <Stars value={req.avgRating} />
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        <UserRound className="h-3 w-3" /> Seller bio
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">
                        {req.bio || <span className="text-muted">This seller hasn&apos;t written a bio yet.</span>}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
