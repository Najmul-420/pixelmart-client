"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  BadgePercent,
  CalendarClock,
  Infinity as InfinityIcon,
  Loader2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Save,
  ShieldCheck,
  Ticket,
  Trash2,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import StatusBadge from "@/components/shared/StatusBadge";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { Coupon, DiscountType } from "@/lib/types";
import { cn, formatCurrency, formatDateTime, formatNumber, toDatetimeLocal } from "@/lib/utils";

type CouponState = "active" | "inactive" | "expired" | "exhausted";

/** Mirrors server-side coupon validation so admins can see at a glance which codes still work. */
function couponState(coupon: Coupon): CouponState {
  if (!coupon.active) return "inactive";
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) return "expired";
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) return "exhausted";
  return "active";
}

function discountLabel(coupon: Pick<Coupon, "discountType" | "value">): string {
  return coupon.discountType === "percentage" ? `${formatNumber(coupon.value)}% off` : `${formatCurrency(coupon.value)} off`;
}

function discountDetail(coupon: Coupon): string {
  if (coupon.discountType === "percentage") {
    return coupon.maxDiscount != null && coupon.maxDiscount > 0
      ? `Up to ${formatCurrency(coupon.maxDiscount)} off the subtotal`
      : "Percentage off the subtotal — no cap";
  }
  return "Flat amount off the subtotal";
}

/* ---------------------------------- Form ---------------------------------- */

interface CouponFormState {
  code: string;
  description: string;
  discountType: DiscountType;
  value: string;
  minPurchase: string;
  maxDiscount: string;
  expiresAt: string;
  usageLimit: string;
  active: boolean;
}

const EMPTY_FORM: CouponFormState = {
  code: "",
  description: "",
  discountType: "percentage",
  value: "10",
  minPurchase: "0",
  maxDiscount: "",
  expiresAt: "",
  usageLimit: "",
  active: true,
};

function toForm(coupon: Coupon): CouponFormState {
  return {
    code: coupon.code,
    description: coupon.description ?? "",
    discountType: coupon.discountType,
    value: String(coupon.value),
    minPurchase: String(coupon.minPurchase ?? 0),
    maxDiscount: coupon.maxDiscount != null ? String(coupon.maxDiscount) : "",
    expiresAt: toDatetimeLocal(coupon.expiresAt),
    usageLimit: coupon.usageLimit != null ? String(coupon.usageLimit) : "",
    active: coupon.active,
  };
}

function validateForm(form: CouponFormState): string | null {
  const code = form.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
    return "Coupon code must be 3–24 characters using letters, numbers, dashes or underscores.";
  }
  if (form.description.trim().length > 160) return "Description must be 160 characters or fewer.";
  const value = Number(form.value);
  if (form.value.trim() === "" || !Number.isFinite(value) || value <= 0) return "Discount value must be a number greater than 0.";
  if (form.discountType === "percentage" && value > 90) return "Percentage discount cannot exceed 90%.";
  if (form.discountType === "fixed" && value > 50000) return "Fixed discount is too large.";
  if (form.minPurchase.trim() !== "") {
    const minPurchase = Number(form.minPurchase);
    if (!Number.isFinite(minPurchase) || minPurchase < 0) return "Minimum purchase must be 0 or more.";
  }
  if (form.discountType === "percentage" && form.maxDiscount.trim() !== "") {
    const maxDiscount = Number(form.maxDiscount);
    if (!Number.isFinite(maxDiscount) || maxDiscount < 0) return "Maximum discount must be 0 or more (or leave it blank for no cap).";
  }
  if (form.usageLimit.trim() !== "") {
    const usageLimit = Number(form.usageLimit);
    if (!Number.isFinite(usageLimit) || !Number.isInteger(usageLimit) || usageLimit < 1) {
      return "Usage limit must be a whole number of at least 1 (or leave it blank for unlimited).";
    }
  }
  if (form.expiresAt) {
    const date = new Date(form.expiresAt);
    if (Number.isNaN(date.getTime())) return "Expiry date is invalid.";
  }
  return null;
}

/* ---------------------------------- Page ---------------------------------- */

export default function AdminCouponsPage() {
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, loading, error, reload } = useApiData<Coupon[]>(() => apiGet<Coupon[]>("/coupons"), []);

  const coupons = useMemo(() => data ?? [], [data]);

  const counts = useMemo(() => {
    const base: Record<CouponState | "all", number> = { all: coupons.length, active: 0, inactive: 0, expired: 0, exhausted: 0 };
    for (const coupon of coupons) base[couponState(coupon)] += 1;
    return base;
  }, [coupons]);

  const filterOptions: FilterOption[] = useMemo(
    () => [
      { value: "all", label: "All coupons", count: counts.all },
      { value: "active", label: "Active", count: counts.active },
      { value: "inactive", label: "Inactive", count: counts.inactive },
      { value: "expired", label: "Expired", count: counts.expired },
      { value: "exhausted", label: "Limit reached", count: counts.exhausted },
    ],
    [counts]
  );

  const filtered = useMemo(
    () => coupons.filter((coupon) => filter === "all" || couponState(coupon) === filter),
    [coupons, filter]
  );

  const activeCount = counts.active;

  /* --------------------------------- Modal --------------------------------- */

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setForm(toForm(coupon));
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormError(null);
  };

  const patchForm = (patch: Partial<CouponFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateForm(form);
    if (validation) {
      setFormError(validation);
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      discountType: form.discountType,
      value: Number(form.value),
      minPurchase: form.minPurchase.trim() === "" ? 0 : Number(form.minPurchase),
      maxDiscount:
        form.discountType === "percentage" && form.maxDiscount.trim() !== "" ? Number(form.maxDiscount) : null,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
      usageLimit: form.usageLimit.trim() === "" ? null : Number(form.usageLimit),
      active: form.active,
    };

    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await api.patch(`/coupons/${editing.id}`, payload);
        toast.success(`Coupon ${payload.code} updated.`);
      } else {
        await api.post("/coupons", payload);
        toast.success(`Coupon ${payload.code} created.`);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save this coupon. Please review the fields and try again."));
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------- Actions -------------------------------- */

  const toggleActive = async (coupon: Coupon) => {
    setBusyId(coupon.id);
    try {
      await api.patch(`/coupons/${coupon.id}`, { active: !coupon.active });
      toast.success(coupon.active ? `Coupon ${coupon.code} deactivated.` : `Coupon ${coupon.code} activated.`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this coupon."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (coupon: Coupon) => {
    const ok = await confirmAction({
      title: `Delete coupon ${coupon.code}?`,
      text:
        coupon.usedCount > 0
          ? `It has already been redeemed ${formatNumber(coupon.usedCount)} time${coupon.usedCount === 1 ? "" : "s"}. Past orders keep their discount, but the code stops working immediately. This cannot be undone.`
          : "The code will stop working immediately at checkout. This cannot be undone.",
      confirmText: "Delete coupon",
      danger: true,
    });
    if (!ok) return;

    setBusyId(coupon.id);
    try {
      await api.delete(`/coupons/${coupon.id}`);
      toast.success(`Coupon ${coupon.code} deleted.`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this coupon."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <BadgePercent className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading
                  ? "Loading coupons…"
                  : `${formatNumber(coupons.length)} ${coupons.length === 1 ? "coupon" : "coupons"} · ${formatNumber(activeCount)} active`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Create discount codes, cap how much they can save, and control expiry and usage limits.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button type="button" onClick={openCreate} className="btn-primary btn-sm h-[42px]">
              <Plus className="h-4 w-4" />
              New coupon
            </button>
          </div>
        </div>
        <div className="border-t border-ink/8 pt-3.5">
          <FilterPills options={filterOptions} value={filter} onChange={setFilter} ariaLabel="Filter coupons by state" />
        </div>
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-center justify-between">
                <div className="skeleton h-5 w-28" />
                <div className="skeleton h-6 w-16 rounded-full" />
              </div>
              <div className="skeleton mt-3 h-3 w-4/5" />
              <div className="skeleton mt-4 h-16 w-full rounded-xl" />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="skeleton h-9 w-full" />
                <div className="skeleton h-9 w-full" />
                <div className="skeleton h-9 w-full" />
                <div className="skeleton h-9 w-full" />
              </div>
              <div className="skeleton mt-5 h-9 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No coupons yet"
          description="Create your first discount code to run a launch offer, reward loyal buyers or partner with a creator."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Create your first coupon
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No coupons match this filter"
          description={`You have ${formatNumber(coupons.length)} coupon${coupons.length === 1 ? "" : "s"}, but none are currently “${filterOptions.find((o) => o.value === filter)?.label ?? filter}”.`}
          action={
            <button type="button" onClick={() => setFilter("all")} className="btn-outline">
              Show all coupons
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((coupon, index) => {
            const state = couponState(coupon);
            const busy = busyId === coupon.id;
            const usagePercent =
              coupon.usageLimit != null && coupon.usageLimit > 0
                ? Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100))
                : 0;
            return (
              <motion.article
                key={coupon.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream transition-shadow hover:shadow-lift"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-ink/8 px-5 py-4">
                  <div className="min-w-0">
                    <p className="break-all font-mono text-lg font-extrabold leading-tight tracking-wider text-ink">
                      {coupon.code}
                    </p>
                    <p className="mt-1 line-clamp-2 min-h-[2.5em] text-xs leading-relaxed text-muted">
                      {coupon.description || "No description provided."}
                    </p>
                  </div>
                  <StatusBadge status={state} className="shrink-0" />
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col gap-4 px-5 py-4">
                  <div className="flex items-center gap-3 rounded-xl bg-ink px-4 py-3.5 text-paper">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime text-ink">
                      <BadgePercent className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-2xl font-extrabold leading-none tracking-tight text-paper">
                        {discountLabel(coupon)}
                      </p>
                      <p className="mt-1.5 text-[11.5px] leading-snug text-paper/65">{discountDetail(coupon)}</p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Min. purchase</dt>
                      <dd className="mt-1 text-[13px] font-semibold text-ink">
                        {coupon.minPurchase > 0 ? formatCurrency(coupon.minPurchase) : "No minimum"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Max. discount</dt>
                      <dd className="mt-1 text-[13px] font-semibold text-ink">
                        {coupon.discountType === "percentage"
                          ? coupon.maxDiscount != null && coupon.maxDiscount > 0
                            ? formatCurrency(coupon.maxDiscount)
                            : "No cap"
                          : "Not applicable"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Redemptions</dt>
                      <dd className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                        {formatNumber(coupon.usedCount)}
                        <span className="text-muted">/</span>
                        {coupon.usageLimit != null ? (
                          formatNumber(coupon.usageLimit)
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted" title="Unlimited redemptions">
                            <InfinityIcon className="h-4 w-4" />
                            <span className="sr-only">Unlimited</span>
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Expires</dt>
                      <dd
                        className={cn(
                          "mt-1 text-[13px] font-semibold",
                          state === "expired" ? "text-[#a62642]" : "text-ink"
                        )}
                      >
                        {coupon.expiresAt ? formatDateTime(coupon.expiresAt) : "No expiry"}
                      </dd>
                    </div>
                  </dl>

                  {coupon.usageLimit != null && (
                    <div className="mt-auto">
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wide text-muted">
                        <span>Usage</span>
                        <span>{usagePercent}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink/8">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            usagePercent >= 100 ? "bg-rose" : usagePercent >= 75 ? "bg-gold" : "bg-accent"
                          )}
                          style={{ width: `${usagePercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-ink/8 px-4 py-3">
                  <button type="button" onClick={() => openEdit(coupon)} disabled={busy} className="btn-outline btn-sm h-9">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleActive(coupon)}
                    disabled={busy}
                    className="btn-ghost btn-sm h-9 text-muted hover:text-ink"
                  >
                    <Power className="h-3.5 w-3.5" />
                    {coupon.active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(coupon)}
                    disabled={busy}
                    className="btn-ghost btn-sm ml-auto h-9 text-[#a62642] hover:bg-rose-soft"
                    aria-label={`Delete coupon ${coupon.code}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
        <p>
          <span className="font-semibold text-ink">How discounts apply:</span> coupon codes are validated on the server during
          checkout and can never reduce an order below $0.50. Percentage coupons are capped by the maximum discount amount, and
          a code stops working once it is deactivated, expired or has reached its usage limit.
        </p>
      </div>

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit coupon ${editing.code}` : "Create a new coupon"}
        description={
          editing
            ? "Changes apply to future checkouts immediately. Orders that already used this code keep their original discount."
            : "Set the code buyers type at checkout, how much it saves and any limits you want to enforce."
        }
        size="lg"
        footer={
          <>
            <button type="button" onClick={closeModal} disabled={saving} className="btn-outline btn-sm h-10">
              Cancel
            </button>
            <button type="submit" form="coupon-form" disabled={saving} className="btn-primary btn-sm h-10">
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : editing ? (
                <Save className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving…" : editing ? "Save changes" : "Create coupon"}
            </button>
          </>
        }
      >
        <form id="coupon-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-[12.5px] leading-relaxed text-[#7c1d31]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{formError}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="coupon-code" className="label">
                Coupon code <span className="text-accent">*</span>
              </label>
              <input
                id="coupon-code"
                type="text"
                value={form.code}
                onChange={(e) => patchForm({ code: e.target.value.toUpperCase().replace(/\s+/g, "") })}
                placeholder="SPRING25"
                maxLength={24}
                autoComplete="off"
                spellCheck={false}
                required
                className="input font-mono font-bold uppercase tracking-wider"
              />
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">3–24 characters: letters, numbers, dashes or underscores.</p>
            </div>

            <div>
              <label htmlFor="coupon-type" className="label">
                Discount type <span className="text-accent">*</span>
              </label>
              <select
                id="coupon-type"
                value={form.discountType}
                onChange={(e) => patchForm({ discountType: e.target.value as DiscountType })}
                className="input h-[42px]"
              >
                <option value="percentage">Percentage off (%)</option>
                <option value="fixed">Fixed amount off ($)</option>
              </select>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                {form.discountType === "percentage"
                  ? "Calculated on the order subtotal, optionally capped by a maximum discount."
                  : "A flat dollar amount taken off the order subtotal."}
              </p>
            </div>

            <div>
              <label htmlFor="coupon-value" className="label">
                {form.discountType === "percentage" ? "Percentage off" : "Amount off (USD)"} <span className="text-accent">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">
                  {form.discountType === "percentage" ? "%" : "$"}
                </span>
                <input
                  id="coupon-value"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={form.discountType === "percentage" ? 90 : 50000}
                  step="0.01"
                  value={form.value}
                  onChange={(e) => patchForm({ value: e.target.value })}
                  required
                  className="input pl-8"
                />
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                {form.discountType === "percentage" ? "Maximum 90% per order." : "Maximum $50,000 per order."}
              </p>
            </div>

            <div>
              <label htmlFor="coupon-min" className="label">
                Minimum purchase (USD)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">$</span>
                <input
                  id="coupon-min"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={form.minPurchase}
                  onChange={(e) => patchForm({ minPurchase: e.target.value })}
                  placeholder="0"
                  className="input pl-8"
                />
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Set to 0 (or leave blank) for no minimum.</p>
            </div>

            {form.discountType === "percentage" && (
              <div>
                <label htmlFor="coupon-max" className="label">
                  Maximum discount (USD) <span className="font-normal text-muted">optional</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">$</span>
                  <input
                    id="coupon-max"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.maxDiscount}
                    onChange={(e) => patchForm({ maxDiscount: e.target.value })}
                    placeholder="No cap"
                    className="input pl-8"
                  />
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Caps how much a single order can save. Leave blank for no cap.</p>
              </div>
            )}

            <div>
              <label htmlFor="coupon-expires" className="label">
                Expiry date <span className="font-normal text-muted">optional</span>
              </label>
              <input
                id="coupon-expires"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => patchForm({ expiresAt: e.target.value })}
                className="input h-[42px]"
              />
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] leading-relaxed text-muted">
                <CalendarClock className="h-3.5 w-3.5" />
                Leave blank for a coupon that never expires.
              </p>
            </div>

            <div>
              <label htmlFor="coupon-limit" className="label">
                Usage limit <span className="font-normal text-muted">optional</span>
              </label>
              <input
                id="coupon-limit"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={form.usageLimit}
                onChange={(e) => patchForm({ usageLimit: e.target.value })}
                placeholder="Unlimited"
                className="input"
              />
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                Total number of times the code can be redeemed. Leave blank for unlimited.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="coupon-description" className="label">
                Description <span className="font-normal text-muted">optional</span>
              </label>
              <textarea
                id="coupon-description"
                value={form.description}
                onChange={(e) => patchForm({ description: e.target.value })}
                maxLength={160}
                rows={2}
                placeholder="e.g. Welcome offer for new buyers — 10% off your first order."
                className="textarea min-h-[76px]"
              />
              <p className="mt-1 text-right font-mono text-[10.5px] text-muted">{form.description.length}/160</p>
            </div>

            <label
              htmlFor="coupon-active"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-paper/60 px-4 py-3 sm:col-span-2"
            >
              <input
                id="coupon-active"
                type="checkbox"
                checked={form.active}
                onChange={(e) => patchForm({ active: e.target.checked })}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-ink/25 accent-accent"
              />
              <span>
                <span className="block text-[13px] font-semibold text-ink">Coupon is active</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                  Inactive coupons are kept for your records but rejected at checkout.
                </span>
              </span>
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
