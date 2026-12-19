"use client";

import { CheckCircle2, ImagePlus, Info, RotateCcw, Save, Trash2, UploadCloud } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { Panel, SafeImage } from "@/components/dashboard/ui";
import { api, getErrorMessage } from "@/lib/axios";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { ApiEnvelope, Category, Product, ProductInput } from "@/lib/types";
import { cn, isHttpUrl } from "@/lib/utils";

const FILE_TYPE_SUGGESTIONS = ["Figma", "ZIP", "AI", "PSD", "OTF", "TTF", "PPTX", "HTML", "SKETCH", "MP4", "WAV", "PDF"];
const MAX_GALLERY = 8;
const MAX_INCLUDED = 15;
const MAX_TAGS = 12;

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initial?: Product | null;
  onSaved: (product: Product) => void;
  onCancel?: () => void;
}

interface FormState {
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  price: string;
  fileType: string;
  fileSize: string;
  thumbnail: string;
  gallery: string[];
  demoUrl: string;
  whatsIncluded: string;
  tags: string;
}

function stateFromProduct(product?: Product | null): FormState {
  return {
    name: product?.name ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    price: product ? String(product.price) : "",
    fileType: product?.fileType ?? "",
    fileSize: product?.fileSize ?? "",
    thumbnail: product?.thumbnail ?? "",
    gallery: product && product.gallery.length > 0 ? [...product.gallery] : [""],
    demoUrl: product?.demoUrl ?? "",
    whatsIncluded: (product?.whatsIncluded ?? []).join("\n"),
    tags: (product?.tags ?? []).join(", "),
  };
}

function parseList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function parseTags(value: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  value
    .split(/[,\n]/)
    .map((tag) => tag.trim().replace(/^#/, ""))
    .filter(Boolean)
    .forEach((tag) => {
      const key = tag.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(tag);
      }
    });
  return out;
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label} {required ? <span className="text-accent">*</span> : <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-[12px] font-medium text-[#a62642]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Shared seller product form used by "Add Product" and the edit modal on "My Products".
 * Sends a complete ProductInput to POST /products or PATCH /products/:id.
 */
export default function ProductForm({ mode, productId, initial, onSaved, onCancel }: ProductFormProps) {
  const [form, setForm] = useState<FormState>(() => stateFromProduct(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useApiData<Category[]>(() => apiGet<Category[]>("/categories"), []);

  // Reset the form whenever a different product is loaded into edit mode.
  useEffect(() => {
    setForm(stateFromProduct(initial));
    setErrors({});
    setSubmitError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial?.id, mode]);

  // Preselect the first category in create mode once categories arrive.
  useEffect(() => {
    if (mode === "create" && !form.category && categories && categories.length > 0) {
      setForm((prev) => (prev.category ? prev : { ...prev, category: categories[0].name }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, mode]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSubmitError(null);
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  const setGalleryAt = (index: number, value: string) => {
    setForm((prev) => ({ ...prev, gallery: prev.gallery.map((g, i) => (i === index ? value : g)) }));
    setErrors((prev) => {
      if (!prev.gallery && !prev[`gallery-${index}`]) return prev;
      const next = { ...prev };
      delete next.gallery;
      delete next[`gallery-${index}`];
      return next;
    });
  };

  const addGalleryRow = () => {
    setForm((prev) => (prev.gallery.length >= MAX_GALLERY ? prev : { ...prev, gallery: [...prev.gallery, ""] }));
  };

  const removeGalleryRow = (index: number) => {
    setForm((prev) => {
      const next = prev.gallery.filter((_, i) => i !== index);
      return { ...prev, gallery: next.length > 0 ? next : [""] };
    });
  };

  const validate = (): { ok: boolean; payload?: ProductInput } => {
    const next: Record<string, string> = {};

    const name = form.name.trim();
    if (name.length < 3 || name.length > 120) next.name = "Product name must be between 3 and 120 characters.";

    const shortDescription = form.shortDescription.trim();
    if (shortDescription.length > 240) next.shortDescription = "Short description must be 240 characters or fewer.";
    if (shortDescription.length === 0) next.shortDescription = "Add a one-line summary buyers see on cards.";

    const description = form.description.trim();
    if (description.length < 20 || description.length > 5000) {
      next.description = "Description must be between 20 and 5000 characters.";
    }

    if (!form.category.trim()) next.category = "Please choose a category.";

    const price = Number(form.price);
    if (form.price.trim() === "" || !Number.isFinite(price)) next.price = "Enter a price in USD.";
    else if (price < 0.5 || price > 100000) next.price = "Price must be between $0.50 and $100,000.";

    const fileType = form.fileType.trim();
    if (!fileType) next.fileType = "File type is required (e.g. Figma, ZIP, PSD).";
    else if (fileType.length > 30) next.fileType = "File type must be 30 characters or fewer.";

    const fileSize = form.fileSize.trim();
    if (fileSize.length > 40) next.fileSize = "File size must be 40 characters or fewer.";

    const thumbnail = form.thumbnail.trim();
    if (!thumbnail) next.thumbnail = "A thumbnail image is required.";
    else if (!isHttpUrl(thumbnail)) next.thumbnail = "Thumbnail must be a valid http(s) URL.";

    const galleryLines = form.gallery.map((g) => g.trim()).filter(Boolean);
    if (galleryLines.length > MAX_GALLERY) next.gallery = `You can add up to ${MAX_GALLERY} gallery images.`;
    const badGallery = galleryLines.findIndex((g) => !isHttpUrl(g));
    if (badGallery !== -1) next.gallery = "Every gallery image must be a valid http(s) URL.";

    const demoUrl = form.demoUrl.trim();
    if (demoUrl && !isHttpUrl(demoUrl)) next.demoUrl = "Demo link must be a valid http(s) URL.";

    const included = parseList(form.whatsIncluded);
    if (included.length > MAX_INCLUDED) next.whatsIncluded = `List up to ${MAX_INCLUDED} included items.`;
    else if (included.some((item) => item.length > 140)) next.whatsIncluded = "Each included item must be 140 characters or fewer.";

    const tags = parseTags(form.tags);
    if (tags.length > MAX_TAGS) next.tags = `Add up to ${MAX_TAGS} tags.`;
    else if (tags.some((tag) => tag.length > 30)) next.tags = "Each tag must be 30 characters or fewer.";

    setErrors(next);
    if (Object.keys(next).length > 0) return { ok: false };

    return {
      ok: true,
      payload: {
        name,
        shortDescription,
        description,
        category: form.category.trim(),
        price,
        fileType,
        fileSize,
        thumbnail,
        gallery: galleryLines,
        demoUrl,
        whatsIncluded: included,
        tags,
      },
    };
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const result = validate();
    if (!result.ok || !result.payload) {
      setSubmitError("Please fix the highlighted fields and try again.");
      return;
    }

    setSaving(true);
    try {
      const res =
        mode === "edit" && productId
          ? await api.patch<ApiEnvelope<Product>>(`/products/${productId}`, result.payload)
          : await api.post<ApiEnvelope<Product>>("/products", result.payload);
      const saved = res.data.data;
      if (mode === "edit") {
        toast.success(
          saved.status === "pending" && initial?.status !== "pending"
            ? "Product updated — it's back in the review queue as Pending."
            : "Product updated."
        );
      } else {
        toast.success("Product submitted! It's saved as Pending until an admin approves it.");
      }
      onSaved(saved);
    } catch (err) {
      const message = getErrorMessage(err, "Could not save this product.");
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const includedPreview = parseList(form.whatsIncluded);
  const tagPreview = parseTags(form.tags);
  const galleryFilled = form.gallery.filter((g) => g.trim()).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {mode === "edit" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold-soft px-4 py-3.5 text-[13px] leading-relaxed text-[#5c4206]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <span className="font-bold">Review notice:</span> editing the name, description, category, price, file type,
            thumbnail, gallery, demo link or included items on a live or rejected listing sends it back to{" "}
            <span className="font-bold">Pending</span> so an admin can re-approve it.
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-sky/25 bg-sky-soft px-4 py-3.5 text-[13px] leading-relaxed text-sky">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <span className="font-bold">New listings start as Pending.</span> Fill in accurate details — an admin reviews
            every submission before it goes live in Explore.
          </p>
        </div>
      )}

      {/* Basics */}
      <Panel title="Listing basics" description="The story buyers see on cards, search results and the product page.">
        <div className="space-y-4">
          <Field label="Product name" htmlFor="pf-name" required error={errors.name} hint={`${form.name.trim().length}/120 characters`}>
            <input
              id="pf-name"
              type="text"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              maxLength={120}
              className="input"
              placeholder="e.g. Aurora Analytics Dashboard Kit"
            />
          </Field>

          <Field
            label="Short description"
            htmlFor="pf-short"
            required
            error={errors.shortDescription}
            hint={`A single punchy line shown on product cards · ${form.shortDescription.trim().length}/240`}
          >
            <input
              id="pf-short"
              type="text"
              value={form.shortDescription}
              onChange={(e) => setField("shortDescription", e.target.value)}
              maxLength={240}
              className="input"
              placeholder="48 responsive screens, dark mode and a tokenized design system."
            />
          </Field>

          <Field
            label="Full description"
            htmlFor="pf-description"
            required
            error={errors.description}
            hint={`Minimum 20 characters · ${form.description.trim().length}/5000`}
          >
            <textarea
              id="pf-description"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              rows={6}
              maxLength={5000}
              className="textarea"
              placeholder="Explain what's inside, who it's for, how it's organised and what makes it worth buying…"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category" htmlFor="pf-category" required error={errors.category}>
              <select
                id="pf-category"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                disabled={categoriesLoading}
                className="input"
              >
                {categoriesLoading && <option value="">Loading categories…</option>}
                {!categoriesLoading && (!categories || categories.length === 0) && <option value="">No categories found</option>}
                {!categoriesLoading && form.category && !(categories ?? []).some((c) => c.name === form.category) && (
                  <option value={form.category}>{form.category}</option>
                )}
                {(categories ?? []).map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {categoriesError && <p className="mt-1.5 text-[12px] text-[#a62642]">Couldn&apos;t load categories. Refresh to retry.</p>}
            </Field>

            <Field label="Price (USD)" htmlFor="pf-price" required error={errors.price} hint="$0.50 – $100,000 · you keep 90%">
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">$</span>
                <input
                  id="pf-price"
                  type="number"
                  inputMode="decimal"
                  min={0.5}
                  max={100000}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setField("price", e.target.value)}
                  className="input pl-7"
                  placeholder="49"
                />
              </div>
            </Field>

            <Field label="File type" htmlFor="pf-filetype" required error={errors.fileType} hint="Main format, e.g. Figma or ZIP">
              <input
                id="pf-filetype"
                type="text"
                list="pf-filetype-list"
                value={form.fileType}
                onChange={(e) => setField("fileType", e.target.value)}
                maxLength={30}
                className="input"
                placeholder="Figma"
              />
              <datalist id="pf-filetype-list">
                {FILE_TYPE_SUGGESTIONS.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </Field>
          </div>

          <Field label="File size" htmlFor="pf-filesize" error={errors.fileSize} hint="Optional — shown as a spec on the product page." className="sm:max-w-xs">
            <input
              id="pf-filesize"
              type="text"
              value={form.fileSize}
              onChange={(e) => setField("fileSize", e.target.value)}
              maxLength={40}
              className="input"
              placeholder="248 MB"
            />
          </Field>
        </div>
      </Panel>

      {/* Media */}
      <Panel title="Media & previews" description="16:10 thumbnails look best (recommended 1600×1000). All links must be public http(s) URLs.">
        <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
          <div className="space-y-4">
            <Field label="Thumbnail URL" htmlFor="pf-thumb" required error={errors.thumbnail} hint="The main cover image shown on cards and search results.">
              <input
                id="pf-thumb"
                type="url"
                value={form.thumbnail}
                onChange={(e) => setField("thumbnail", e.target.value)}
                className="input"
                placeholder="https://images.unsplash.com/…"
              />
            </Field>
            <Field label="Demo URL" htmlFor="pf-demo" error={errors.demoUrl} hint="Optional live preview or walkthrough link buyers can open before purchasing.">
              <input
                id="pf-demo"
                type="url"
                value={form.demoUrl}
                onChange={(e) => setField("demoUrl", e.target.value)}
                className="input"
                placeholder="https://your-demo.example.com"
              />
            </Field>
          </div>
          <div>
            <span className="label">Thumbnail preview</span>
            <SafeImage
              key={form.thumbnail}
              src={form.thumbnail.trim() && isHttpUrl(form.thumbnail.trim()) ? form.thumbnail.trim() : null}
              alt={form.name || "Thumbnail preview"}
              seed="preview"
              wrapperClassName="aspect-[16/10] w-full rounded-xl border border-ink/10"
            />
            <p className="mt-1.5 text-[11.5px] text-muted">A branded placeholder is shown until a valid image URL is entered.</p>
          </div>
        </div>

        {/* Gallery */}
        <div className="mt-6 border-t border-ink/8 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-ink">Gallery images</p>
              <p className="mt-0.5 text-[11.5px] text-muted">
                {galleryFilled}/{MAX_GALLERY} added · optional extra previews shown on the product page.
              </p>
            </div>
            <button type="button" onClick={addGalleryRow} disabled={form.gallery.length >= MAX_GALLERY} className="btn-outline btn-sm">
              <ImagePlus className="h-3.5 w-3.5" />
              Add image
            </button>
          </div>
          {errors.gallery && <p className="mt-2 text-[12px] font-medium text-[#a62642]">{errors.gallery}</p>}
          <div className="mt-3 space-y-2.5">
            {form.gallery.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 shrink-0 text-center font-mono text-[10.5px] text-muted">{String(index + 1).padStart(2, "0")}</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setGalleryAt(index, e.target.value)}
                  className="input"
                  placeholder={`https://images.unsplash.com/gallery-${index + 1}.jpg`}
                  aria-label={`Gallery image ${index + 1} URL`}
                />
                <button
                  type="button"
                  onClick={() => removeGalleryRow(index)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/12 text-muted transition hover:border-rose hover:bg-rose-soft hover:text-[#a62642]"
                  aria-label={`Remove gallery image ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {/* Details */}
      <Panel title="What's included & tags" description="Help buyers understand the contents and discover your listing in search.">
        <div className="grid gap-5 lg:grid-cols-2">
          <Field
            label="What's included"
            htmlFor="pf-included"
            error={errors.whatsIncluded}
            hint={`One item per line, up to ${MAX_INCLUDED} · ${includedPreview.length}/${MAX_INCLUDED} added`}
          >
            <textarea
              id="pf-included"
              value={form.whatsIncluded}
              onChange={(e) => setField("whatsIncluded", e.target.value)}
              rows={7}
              className="textarea"
              placeholder={"48 desktop & mobile screens\nTokenized colour + type styles\nDark and light themes\nLifetime free updates"}
            />
          </Field>

          <Field
            label="Tags"
            htmlFor="pf-tags"
            error={errors.tags}
            hint={`Comma-separated keywords, up to ${MAX_TAGS} · ${tagPreview.length}/${MAX_TAGS} added`}
          >
            <textarea
              id="pf-tags"
              value={form.tags}
              onChange={(e) => setField("tags", e.target.value)}
              rows={4}
              className="textarea"
              placeholder="dashboard, analytics, figma, ui kit, dark mode"
            />
            {tagPreview.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tagPreview.slice(0, MAX_TAGS + 4).map((tag) => (
                  <span key={tag} className={cn("chip", tag.length > 30 || tagPreview.indexOf(tag) >= MAX_TAGS ? "border-rose/40 bg-rose-soft text-[#a62642]" : "")}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Field>
        </div>
      </Panel>

      {submitError && (
        <p role="alert" className="rounded-2xl border border-rose/30 bg-rose-soft px-4 py-3.5 text-[13px] font-medium leading-relaxed text-[#a62642]">
          {submitError}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse items-stretch gap-2.5 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-muted">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-moss" />
          {mode === "edit" ? "Changes are reviewed before going live." : "You can edit or archive this listing at any time."}
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {onCancel && (
            <button type="button" onClick={onCancel} disabled={saving} className="btn-outline btn-sm">
              <RotateCcw className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
          {mode === "create" && (
            <button
              type="button"
              onClick={() => {
                setForm(stateFromProduct(null));
                setErrors({});
                setSubmitError(null);
              }}
              disabled={saving}
              className="btn-outline btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear form
            </button>
          )}
          <button type="submit" disabled={saving || categoriesLoading} className="btn-primary btn-sm">
            {mode === "edit" ? <Save className="h-3.5 w-3.5" /> : <UploadCloud className="h-3.5 w-3.5" />}
            {saving ? "Saving…" : mode === "edit" ? "Save changes" : "Submit product for review"}
          </button>
        </div>
      </div>
    </form>
  );
}
