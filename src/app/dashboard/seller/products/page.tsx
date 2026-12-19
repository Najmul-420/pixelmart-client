"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowUpRight,
  Eye,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import ProductForm from "@/components/dashboard/ProductForm";
import { DashError, FilterPills, SafeImage, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { PaginationMeta, Product } from "@/lib/types";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 8;

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All" },
  { value: "approved", label: "Live" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

export default function SellerProductsPage() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  const [editing, setEditing] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Reset to the first page whenever filters change.
  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  const { data, loading, error, reload, setData } = useApiData<{ data: Product[]; meta: PaginationMeta }>(
    () =>
      apiGetWithMeta<Product[], PaginationMeta>("/products/seller/mine", {
        status: status === "all" ? undefined : status,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [status, debouncedSearch, page]
  );

  const products = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const options: FilterOption[] = STATUS_FILTERS.map((f) => ({ value: f.value, label: f.label }));

  const replaceProduct = (updated: Product) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            data: prev.data.map((p) => (p.id === updated.id ? updated : p)),
          }
        : prev
    );
  };

  const handleArchive = async (product: Product) => {
    const ok = await confirmAction({
      title: "Archive this listing?",
      text: `“${product.name}” will be hidden from buyers. You can restore it later — restored listings go back to Pending review.`,
      confirmText: "Archive",
      danger: true,
    });
    if (!ok) return;
    setBusyId(product.id);
    try {
      const res = await api.patch<{ data: Product }>(`/products/${product.id}`, { archive: true });
      replaceProduct(res.data.data);
      toast.success("Product archived.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not archive this product."));
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (product: Product) => {
    const ok = await confirmAction({
      title: "Restore this listing?",
      text: `“${product.name}” will be sent back to the admin review queue as Pending.`,
      confirmText: "Restore for review",
      icon: "question",
    });
    if (!ok) return;
    setBusyId(product.id);
    try {
      const res = await api.patch<{ data: Product }>(`/products/${product.id}`, { restore: true });
      replaceProduct(res.data.data);
      toast.success("Product restored and queued for review.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not restore this product."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    const ok = await confirmAction({
      title: "Delete this product permanently?",
      text: `“${product.name}” and its reviews will be removed for good. This cannot be undone.`,
      confirmText: "Delete forever",
      danger: true,
    });
    if (!ok) return;
    setBusyId(product.id);
    try {
      await api.delete(`/products/${product.id}`);
      toast.success("Product deleted.");
      // If this was the last item on the page, step back a page; either way reload the current view.
      const isLastOnPage = products.length === 1 && page > 1;
      setData((prev) =>
        prev
          ? { ...prev, data: prev.data.filter((p) => p.id !== product.id) }
          : prev
      );
      if (isLastOnPage) setPage((p) => Math.max(1, p - 1));
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this product."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold text-ink">
              {loading ? "Loading your listings…" : `${formatNumber(meta?.total ?? products.length)} ${meta?.total === 1 ? "listing" : "listings"}`}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {status === "all" ? "Every product across all statuses." : `Filtered by ${STATUS_FILTERS.find((f) => f.value === status)?.label ?? status}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or category…"
                aria-label="Search your products"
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
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link href="/dashboard/seller/products/add" className="btn-primary btn-sm">
              <PlusCircle className="h-3.5 w-3.5" />
              Add product
            </Link>
          </div>
        </div>
        <FilterPills options={options} value={status} onChange={setStatus} ariaLabel="Filter products by status" />
      </div>

      {/* Content */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="skeleton aspect-[16/10] w-full rounded-xl sm:w-44" />
                <div className="flex-1 space-y-2.5">
                  <div className="skeleton h-4 w-1/2" />
                  <div className="skeleton h-3 w-1/3" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-8 w-40 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={search || status !== "all" ? "No products match these filters" : "You haven't listed any products yet"}
          description={
            search || status !== "all"
              ? "Try clearing the search or switching back to All to see your full catalog."
              : "Publish your first digital asset — it takes just a few minutes. New listings are reviewed by an admin before going live."
          }
          action={
            search || status !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                }}
                className="btn-outline"
              >
                Clear filters
              </button>
            ) : (
              <Link href="/dashboard/seller/products/add" className="btn-primary">
                <PlusCircle className="h-4 w-4" />
                Add your first product
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {products.map((product, index) => {
              const busy = busyId === product.id;
              const canArchive = product.status === "approved" || product.status === "pending" || product.status === "rejected";
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                  className="rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <SafeImage
                      src={product.thumbnail}
                      alt={product.name}
                      seed={product.id}
                      wrapperClassName="aspect-[16/10] w-full rounded-xl border border-ink/10 sm:w-44"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[15px] font-bold leading-snug text-ink">{product.name}</h3>
                            <StatusBadge status={product.status} />
                          </div>
                          <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                            {product.category} · {product.fileType}
                            {product.fileSize ? ` · ${product.fileSize}` : ""} · updated {formatDate(product.updatedAt)}
                          </p>
                        </div>
                        <p className="font-display text-xl font-extrabold tracking-tight text-ink">{formatCurrency(product.price)}</p>
                      </div>

                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">
                        {product.shortDescription || product.description}
                      </p>

                      {/* Stats */}
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {formatNumber(product.totalSales)} sold
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Star className="h-3.5 w-3.5" />
                          {product.rating > 0 ? `${product.rating.toFixed(1)} (${product.reviewCount})` : "No reviews yet"}
                        </span>
                        {product.tags.length > 0 && (
                          <span className="hidden items-center gap-1.5 truncate sm:inline-flex">
                            {product.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="chip">
                                #{tag}
                              </span>
                            ))}
                          </span>
                        )}
                      </div>

                      {/* Rejection reason */}
                      {product.status === "rejected" && (
                        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-[12.5px] leading-relaxed text-[#7c1d31]">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>
                            <span className="font-bold">Reviewer feedback:</span>{" "}
                            {product.rejectionReason || "No reason was recorded. Edit the listing and re-submit it for review."}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setEditing(product)} disabled={busy} className="btn-outline btn-sm">
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {product.status === "approved" && (
                          <Link href={`/products/${product.id}`} className="btn-ghost btn-sm">
                            <Eye className="h-3.5 w-3.5" />
                            View live
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        )}
                        {canArchive && (
                          <button type="button" onClick={() => void handleArchive(product)} disabled={busy} className="btn-ghost btn-sm text-muted hover:text-ink">
                            <Archive className="h-3.5 w-3.5" />
                            Archive
                          </button>
                        )}
                        {product.status === "archived" && (
                          <button type="button" onClick={() => void handleRestore(product)} disabled={busy} className="btn-outline btn-sm">
                            <ArchiveRestore className="h-3.5 w-3.5" />
                            Restore for review
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          disabled={busy}
                          className="btn-danger ml-auto"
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
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(next) => setPage(next)} className="pt-2" />
          )}
        </>
      )}

      {/* Edit modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => {
          if (!busyId) setEditing(null);
        }}
        title={editing ? `Edit “${editing.name}”` : "Edit product"}
        description="Update the listing details below. Submitting sends the product for admin review when key fields change."
        size="xl"
        bodyClassName="bg-paper/50"
      >
        {editing && (
          <ProductForm
            key={editing.id}
            mode="edit"
            productId={editing.id}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
