"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Archive,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Package,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, SafeImage, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction, promptText } from "@/lib/confirm";
import { apiGet, apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { Category, PaginationMeta, Product, ProductStatus } from "@/lib/types";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 8;

const STATUS_FILTERS: FilterOption[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All products" },
];

export default function AdminProductsPage() {
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [status, category, debouncedSearch]);

  const { data: categories } = useApiData<Category[]>(() => apiGet<Category[]>("/categories"), []);

  const { data, loading, error, reload } = useApiData<{ data: Product[]; meta: PaginationMeta }>(
    () =>
      apiGetWithMeta<Product[], PaginationMeta>("/products/admin/all", {
        status: status === "all" ? undefined : status,
        category: category === "all" ? undefined : category,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [status, category, debouncedSearch, page]
  );

  const products = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;
  const filtersActive = category !== "all" || debouncedSearch !== "" || status !== "pending";

  const updateStatus = async (product: Product, nextStatus: ProductStatus, rejectionReason?: string) => {
    setBusyId(product.id);
    try {
      const res = await api.patch<{ data: Product }>(`/products/${product.id}/status`, {
        status: nextStatus,
        ...(rejectionReason ? { rejectionReason } : {}),
      });
      const updated = res.data.data;
      const messages: Record<ProductStatus, string> = {
        approved: `“${product.name}” is live in Explore.`,
        rejected: `“${product.name}” was rejected — the seller will see your feedback.`,
        archived: `“${product.name}” has been archived.`,
        pending: `“${product.name}” was moved back to the review queue.`,
      };
      toast.success(messages[updated.status]);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this product's status."));
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = (product: Product) => void updateStatus(product, "approved");

  const handleReject = async (product: Product) => {
    const reason = await promptText({
      title: "Reject this product?",
      text: `Explain what needs to change in “${product.name}”. The seller sees this note on their dashboard and can edit and re-submit.`,
      inputLabel: "Rejection reason (required)",
      placeholder: "e.g. Thumbnail doesn't match the asset and the description needs more detail about what's included.",
      confirmText: "Reject product",
      minLength: 3,
      danger: true,
    });
    if (reason === null) return;
    await updateStatus(product, "rejected", reason);
  };

  const handleArchive = async (product: Product) => {
    const ok = await confirmAction({
      title: "Archive this product?",
      text: `“${product.name}” will be removed from the public catalog. You can approve or reset it later.`,
      confirmText: "Archive product",
      danger: true,
    });
    if (!ok) return;
    await updateStatus(product, "archived");
  };

  const handleResetPending = async (product: Product) => {
    const ok = await confirmAction({
      title: "Move back to Pending?",
      text: `“${product.name}” will re-enter the review queue and its rejection reason / archive state will be cleared.`,
      confirmText: "Reset to pending",
      icon: "question",
    });
    if (!ok) return;
    await updateStatus(product, "pending");
  };

  const handleDelete = async (product: Product) => {
    const ok = await confirmAction({
      title: "Delete this product permanently?",
      text: `“${product.name}” by ${product.sellerName} and all of its reviews will be permanently removed. This cannot be undone.`,
      confirmText: "Delete forever",
      danger: true,
    });
    if (!ok) return;
    setBusyId(product.id);
    try {
      await api.delete(`/products/${product.id}`);
      toast.success("Product deleted.");
      const isLastOnPage = products.length === 1 && page > 1;
      if (isLastOnPage) setPage((p) => Math.max(1, p - 1));
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this product."));
    } finally {
      setBusyId(null);
    }
  };

  const clearFilters = () => {
    setStatus("pending");
    setCategory("all");
    setSearch("");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <PackageCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading ? "Loading products…" : `${formatNumber(meta?.total ?? products.length)} ${meta?.total === 1 ? "product" : "products"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Approve new listings, reject with clear feedback, archive or remove policy violations.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1 sm:w-60">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product, seller, category…"
                aria-label="Search products"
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
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="input h-[42px] w-[170px]"
            >
              <option value="all">All categories</option>
              {(categories ?? []).map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-3.5">
          <FilterPills options={STATUS_FILTERS} value={status} onChange={setStatus} ariaLabel="Filter products by status" />
          {(category !== "all" || debouncedSearch) && (
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSearch("");
              }}
              className="btn-ghost btn-sm text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
              Clear search &amp; category
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="skeleton aspect-[16/10] w-full rounded-xl sm:w-48" />
                <div className="flex-1 space-y-2.5">
                  <div className="skeleton h-4 w-1/2" />
                  <div className="skeleton h-3 w-1/3" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-9 w-56 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={status === "pending" && !filtersActive ? CheckCircle2 : Package}
          title={
            filtersActive
              ? "No products match these filters"
              : "The review queue is empty"
          }
          description={
            filtersActive
              ? "Try another status, category or search term to find the listing you're looking for."
              : "Every seller submission has been reviewed. New pending listings will appear here automatically."
          }
          action={
            filtersActive ? (
              <button type="button" onClick={clearFilters} className="btn-outline">
                Back to pending queue
              </button>
            ) : (
              <Link href="/dashboard/admin" className="btn-outline">
                Back to overview
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {products.map((product, index) => {
              const busy = busyId === product.id;
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                  className="rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row">
                    <SafeImage
                      src={product.thumbnail}
                      alt={product.name}
                      seed={product.id}
                      wrapperClassName="aspect-[16/10] w-full rounded-xl border border-ink/10 lg:w-52"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[15px] font-bold leading-snug text-ink">{product.name}</h3>
                            <StatusBadge status={product.status} />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                            <span>{product.category}</span>
                            <span>·</span>
                            <span>
                              {product.fileType}
                              {product.fileSize ? ` · ${product.fileSize}` : ""}
                            </span>
                            <span>·</span>
                            <span>Submitted {formatDate(product.createdAt)}</span>
                          </div>
                        </div>
                        <p className="font-display text-xl font-extrabold tracking-tight text-ink">{formatCurrency(product.price)}</p>
                      </div>

                      {/* Seller */}
                      <div className="mt-3 flex items-center gap-2.5">
                        <UserAvatar name={product.sellerName} image={product.sellerAvatar} size="xs" />
                        <p className="min-w-0 truncate text-xs text-muted">
                          <span className="font-semibold text-ink/80">{product.sellerName}</span> · {product.sellerEmail}
                        </p>
                      </div>

                      <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-muted">
                        {product.shortDescription || product.description}
                      </p>

                      {product.status === "approved" && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {product.tags.slice(0, 5).map((tag) => (
                            <span key={tag} className="chip">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Stats */}
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {formatNumber(product.totalSales)} sold
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Star className="h-3.5 w-3.5" />
                          {product.rating > 0 ? `${product.rating.toFixed(1)} (${product.reviewCount} reviews)` : "No reviews yet"}
                        </span>
                        {product.status === "approved" && (
                          <Link href={`/products/${product.id}`} className="inline-flex items-center gap-1 font-semibold text-accent-dark hover:underline">
                            <Eye className="h-3.5 w-3.5" />
                            View live page
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>

                      {product.status === "rejected" && (
                        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-[12.5px] leading-relaxed text-[#7c1d31]">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>
                            <span className="font-bold">Rejection reason:</span>{" "}
                            {product.rejectionReason || "No reason recorded."}
                          </p>
                        </div>
                      )}

                      {/* Moderation actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {product.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => handleApprove(product)}
                            disabled={busy}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-moss bg-moss px-4 text-xs font-semibold text-white transition hover:border-ink hover:bg-ink disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {product.status === "archived" ? "Approve & restore" : "Approve & publish"}
                          </button>
                        )}
                        {(product.status === "pending" || product.status === "approved") && (
                          <button type="button" onClick={() => void handleReject(product)} disabled={busy} className="btn-danger h-9">
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        )}
                        {(product.status === "pending" || product.status === "approved") && (
                          <button type="button" onClick={() => void handleArchive(product)} disabled={busy} className="btn-ghost btn-sm text-muted hover:text-ink">
                            <Archive className="h-3.5 w-3.5" />
                            Archive
                          </button>
                        )}
                        {(product.status === "rejected" || product.status === "archived") && (
                          <button type="button" onClick={() => void handleResetPending(product)} disabled={busy} className="btn-outline btn-sm">
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset to pending
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          disabled={busy}
                          className="btn-ghost btn-sm ml-auto text-[#a62642] hover:bg-rose-soft"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {busy ? "Working…" : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total)} matching products
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
        <p>
          <span className="font-semibold text-ink">Moderation rules:</span> rejecting a product always requires a written
          reason (3+ characters) so sellers know exactly what to fix. Deleting a product also removes its reviews and cannot
          be undone.
        </p>
      </div>
    </div>
  );
}
