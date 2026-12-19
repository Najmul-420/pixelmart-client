"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  FolderTree,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { DashError } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { apiGet } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { Category } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

/** Same slug rule the server applies, used for the live preview inside the form. */
function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/* ---------------------------------- Form ---------------------------------- */

interface CategoryFormState {
  name: string;
  description: string;
  icon: string;
}

const EMPTY_FORM: CategoryFormState = { name: "", description: "", icon: "" };

function validateForm(form: CategoryFormState): string | null {
  const name = form.name.trim();
  if (name.length < 2 || name.length > 50) return "Category name must be between 2 and 50 characters.";
  if (!toSlug(name)) return "Category name must contain letters or numbers.";
  if (form.description.trim().length > 240) return "Description must be 240 characters or fewer.";
  if (form.icon.trim().length > 40) return "Icon must be 40 characters or fewer (an emoji or a short label).";
  return null;
}

/* ---------------------------------- Page ---------------------------------- */

export default function AdminCategoriesPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim().toLowerCase(), 200);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, loading, error, reload } = useApiData<Category[]>(() => apiGet<Category[]>("/categories"), []);

  const categories = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return categories;
    return categories.filter((category) =>
      [category.name, category.slug, category.description ?? ""].some((field) => field.toLowerCase().includes(debouncedSearch))
    );
  }, [categories, debouncedSearch]);

  const totalLiveProducts = useMemo(
    () => categories.reduce((sum, category) => sum + (category.productCount ?? 0), 0),
    [categories]
  );

  const slugPreview = toSlug(form.name) || "category-slug";

  /* --------------------------------- Modal --------------------------------- */

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description ?? "",
      icon: category.icon ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormError(null);
  };

  const patchForm = (patch: Partial<CategoryFormState>) => {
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
      name: form.name.trim(),
      description: form.description.trim(),
      icon: form.icon.trim(),
    };

    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        const renamed = payload.name !== editing.name;
        const res = await api.patch<{ data: Category }>(`/categories/${editing.id}`, payload);
        if (renamed) {
          toast.success(`“${payload.name}” updated — products previously in “${editing.name}” now use the new name.`);
        } else {
          toast.success(`Category “${res.data.data.name}” updated.`);
        }
      } else {
        await api.post("/categories", payload);
        toast.success(`Category “${payload.name}” created.`);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save this category. Please review the fields and try again."));
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------- Actions -------------------------------- */

  const handleDelete = async (category: Category) => {
    const liveCount = category.productCount ?? 0;
    const ok = await confirmAction({
      title: `Delete category “${category.name}”?`,
      text:
        liveCount > 0
          ? `It still has ${formatNumber(liveCount)} live product${liveCount === 1 ? "" : "s"} assigned to it. Move or rename those listings first — the server will not delete a category that is still in use.`
          : "This cannot be undone. If any pending, rejected or archived listing still uses this category name, the server will refuse the delete and tell you.",
      confirmText: "Delete category",
      danger: true,
    });
    if (!ok) return;

    setBusyId(category.id);
    try {
      await api.delete(`/categories/${category.id}`);
      toast.success(`Category “${category.name}” deleted.`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this category."));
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
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading
                  ? "Loading categories…"
                  : `${formatNumber(categories.length)} ${categories.length === 1 ? "category" : "categories"} · ${formatNumber(totalLiveProducts)} live ${totalLiveProducts === 1 ? "product" : "products"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Shape the catalog structure buyers browse in Explore. Renaming a category keeps every assigned product in sync.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories…"
                aria-label="Search categories"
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
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button type="button" onClick={openCreate} className="btn-primary btn-sm h-[42px]">
              <Plus className="h-4 w-4" />
              New category
            </button>
          </div>
        </div>
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-center gap-3">
                <div className="skeleton h-12 w-12 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-2/3" />
                  <div className="skeleton h-3 w-1/3" />
                </div>
              </div>
              <div className="skeleton mt-4 h-3 w-full" />
              <div className="skeleton mt-2 h-3 w-4/5" />
              <div className="skeleton mt-5 h-9 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          description="Categories power the Explore filters and the home page browsing chips. Create your first category to start organising the catalog."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Create your first category
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No categories match your search"
          description={`Nothing matched “${search.trim()}”. Try a different name, slug or keyword from the description.`}
          action={
            <button type="button" onClick={() => setSearch("")} className="btn-outline">
              Clear search
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((category, index) => {
            const busy = busyId === category.id;
            const liveCount = category.productCount ?? 0;
            const iconText = (category.icon ?? "").trim();
            return (
              <motion.article
                key={category.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream transition-shadow hover:shadow-lift"
              >
                <div className="flex flex-1 flex-col gap-3 px-5 pb-4 pt-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={
                        iconText
                          ? "inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-accent-soft px-1 text-xl leading-none text-ink"
                          : "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink text-lime"
                      }
                      aria-hidden="true"
                    >
                      {iconText ? <span className="truncate">{iconText}</span> : <Layers className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-bold leading-snug text-ink">{category.name}</h3>
                      <p className="mt-1 truncate font-mono text-[11px] text-muted">/{category.slug}</p>
                    </div>
                    <span className="chip shrink-0">
                      <Tag className="h-3 w-3" />
                      {formatNumber(liveCount)} live
                    </span>
                  </div>

                  <p className="line-clamp-3 min-h-[3.9em] text-[13px] leading-relaxed text-muted">
                    {category.description || "No description yet — add one so buyers know what belongs in this category."}
                  </p>

                  <p className="mt-auto font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    {formatNumber(category.productCount ?? 0)} approved {liveCount === 1 ? "listing" : "listings"} in Explore
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-ink/8 px-4 py-3">
                  <button type="button" onClick={() => openEdit(category)} disabled={busy} className="btn-outline btn-sm h-9">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(category)}
                    disabled={busy}
                    className="btn-ghost btn-sm ml-auto h-9 text-[#a62642] hover:bg-rose-soft"
                    aria-label={`Delete category ${category.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {busy ? "Deleting…" : "Delete"}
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
          <span className="font-semibold text-ink">Good to know:</span> the live count shows approved products only, but a
          category can only be deleted when <span className="font-semibold text-ink">no products at all</span> (including
          pending, rejected or archived listings) still use its name. Renaming a category automatically updates every product
          assigned to it, and the slug is regenerated from the new name.
        </p>
      </div>

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit “${editing.name}”` : "Create a new category"}
        description={
          editing
            ? "Renaming this category updates every product assigned to it. The URL slug is regenerated from the name."
            : "Categories appear in Explore filters and home page browsing. Keep names short and descriptive."
        }
        size="md"
        footer={
          <>
            <button type="button" onClick={closeModal} disabled={saving} className="btn-outline btn-sm h-10">
              Cancel
            </button>
            <button type="submit" form="category-form" disabled={saving} className="btn-primary btn-sm h-10">
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : editing ? (
                <Save className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-[12.5px] leading-relaxed text-[#7c1d31]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{formError}</p>
            </div>
          )}

          <div>
            <label htmlFor="category-name" className="label">
              Category name <span className="text-accent">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              placeholder="e.g. UI Kits & Templates"
              maxLength={50}
              autoComplete="off"
              required
              className="input"
            />
            <div className="mt-1.5 flex items-center justify-between gap-3 text-[11.5px] text-muted">
              <span className="min-w-0 truncate">
                2–50 characters · slug preview: <span className="font-mono text-ink/75">/{slugPreview}</span>
              </span>
              <span className="shrink-0 font-mono text-[10.5px]">{form.name.trim().length}/50</span>
            </div>
          </div>

          <div>
            <label htmlFor="category-icon" className="label">
              Icon <span className="font-normal text-muted">optional</span>
            </label>
            <div className="flex items-center gap-3">
              <span
                className={
                  form.icon.trim()
                    ? "inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-accent-soft px-1 text-xl leading-none text-ink"
                    : "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-lime"
                }
                aria-hidden="true"
              >
                {form.icon.trim() ? <span className="truncate">{form.icon.trim()}</span> : <Layers className="h-5 w-5" />}
              </span>
              <input
                id="category-icon"
                type="text"
                value={form.icon}
                onChange={(e) => patchForm({ icon: e.target.value })}
                placeholder="🎨  or a short label like “palette”"
                maxLength={40}
                autoComplete="off"
                className="input"
              />
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              An emoji or short text label (up to 40 characters) shown on category cards. Leave blank to use the default layers icon.
            </p>
          </div>

          <div>
            <label htmlFor="category-description" className="label">
              Description <span className="font-normal text-muted">optional</span>
            </label>
            <textarea
              id="category-description"
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value })}
              maxLength={240}
              rows={3}
              placeholder="e.g. Ready-to-customise website templates, dashboards and UI kits for designers and developers."
              className="textarea min-h-[96px]"
            />
            <p className="mt-1 text-right font-mono text-[10.5px] text-muted">{form.description.length}/240</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
