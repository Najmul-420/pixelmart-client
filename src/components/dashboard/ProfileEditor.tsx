"use client";

import { BadgeCheck, Clock3, ImageUp, RefreshCw, Save, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import { Panel, UserAvatar } from "@/components/dashboard/ui";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { api, getErrorMessage } from "@/lib/axios";
import { isImgbbConfigured, uploadImageToImgbb } from "@/lib/imgbb";
import type { ApiEnvelope, User } from "@/lib/types";
import { formatDate, isHttpUrl } from "@/lib/utils";

const PHONE_RE = /^[+()\-.\s\d]{6,30}$/;

interface ProfileFormState {
  name: string;
  image: string;
  phone: string;
  bio: string;
}

function formFromUser(user: User | null): ProfileFormState {
  return {
    name: user?.name ?? "",
    image: user?.image ?? "",
    phone: user?.phone ?? "",
    bio: user?.bio ?? "",
  };
}

/**
 * Shared profile editor for buyers and sellers.
 * Saves name, photo (URL or imgbb upload), phone and bio through PATCH /users/me.
 */
export function ProfileEditor() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState<ProfileFormState>(() => formFromUser(user));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lastUserId = useRef<string | undefined>(user?.id);
  const imgbbReady = isImgbbConfigured();

  useEffect(() => {
    if (user?.id && user.id !== lastUserId.current) {
      lastUserId.current = user.id;
      setForm(formFromUser(user));
    }
  }, [user]);

  const setField = (key: keyof ProfileFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldError) setFieldError(null);
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgbb(file);
      setField("image", url);
      toast.success("Photo uploaded. Remember to save your profile.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Photo upload failed."));
    } finally {
      setUploading(false);
    }
  };

  const validate = (): string | null => {
    const name = form.name.trim();
    if (name.length < 2 || name.length > 80) return "Name must be between 2 and 80 characters.";
    const image = form.image.trim();
    if (image && !isHttpUrl(image)) return "Profile photo must be a valid http(s) URL.";
    const phone = form.phone.trim();
    if (phone && !PHONE_RE.test(phone)) return "Please enter a valid phone number (6–30 digits, may include + ( ) - .).";
    if (form.bio.trim().length > 600) return "Bio must be 600 characters or fewer.";
    return null;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setFieldError(problem);
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch<ApiEnvelope<User>>("/users/me", {
        name: form.name.trim(),
        image: form.image.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
      });
      const updated = res.data.data;
      setForm(formFromUser(updated));
      await refresh();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      {/* Edit form */}
      <Panel
        title="Profile details"
        description="This information appears on your reviews and, for sellers, across your storefront."
      >
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Avatar preview + upload */}
          <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-paper/60 p-4 sm:flex-row sm:items-center">
            <UserAvatar key={form.image} name={form.name || user?.name} image={form.image || null} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">Profile photo</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Paste a hosted image URL, or upload a file{imgbbReady ? " (PNG, JPG, WebP or GIF up to 5 MB)" : ""}.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFile(e)} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading || !imgbbReady}
                  className="btn-outline btn-sm"
                  title={imgbbReady ? "Upload an image" : "Add NEXT_PUBLIC_IMGBB_API_KEY to enable uploads"}
                >
                  <ImageUp className="h-3.5 w-3.5" />
                  {uploading ? "Uploading…" : "Upload image"}
                </button>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => setField("image", "")}
                    className="btn-ghost btn-sm text-muted hover:text-ink"
                  >
                    Remove photo
                  </button>
                )}
              </div>
              {!imgbbReady && (
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                  Uploads are disabled until an imgbb key is configured — paste an image URL below instead.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="label">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                maxLength={80}
                autoComplete="name"
                className="input"
                placeholder="Your display name"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="label">
                Email address
              </label>
              <input id="profile-email" type="email" value={user?.email ?? ""} disabled readOnly className="input" />
              <p className="mt-1 text-[11.5px] text-muted">Email is used for sign-in and receipts and can&apos;t be changed here.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-image" className="label">
                Photo URL
              </label>
              <input
                id="profile-image"
                type="url"
                value={form.image}
                onChange={(e) => setField("image", e.target.value)}
                className="input"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
            <div>
              <label htmlFor="profile-phone" className="label">
                Phone number <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                maxLength={30}
                autoComplete="tel"
                className="input"
                placeholder="+1 (555) 010-2030"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio" className="label">
              Bio <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="profile-bio"
              value={form.bio}
              onChange={(e) => setField("bio", e.target.value)}
              rows={4}
              maxLength={600}
              className="textarea"
              placeholder="A short introduction — what you create, what you're learning, or how you use digital assets."
            />
            <p className="mt-1 text-right font-mono text-[10.5px] text-muted">{form.bio.length}/600</p>
          </div>

          {fieldError && (
            <p role="alert" className="rounded-xl border border-rose/30 bg-rose-soft px-4 py-3 text-[13px] font-medium text-[#a62642]">
              {fieldError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-ink/8 pt-4">
            <button
              type="button"
              onClick={() => {
                setForm(formFromUser(user));
                setFieldError(null);
              }}
              disabled={saving}
              className="btn-outline btn-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button type="submit" disabled={saving || uploading} className="btn-primary btn-sm">
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </Panel>

      {/* Account summary */}
      <Panel title="Account" description="Managed by PixelMart authentication.">
        <div className="flex items-center gap-4">
          <UserAvatar key={user?.image ?? "none"} name={user?.name} image={user?.image} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-ink">{user?.name}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user && <StatusBadge status={user.role} label={user.role} dot={false} />}
              {user && <StatusBadge status={user.status} />}
              {user?.isVerifiedSeller && <StatusBadge status="verified" />}
            </div>
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-ink/8 pt-5 text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Member since</dt>
            <dd className="font-medium text-ink">{formatDate(user?.createdAt)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Account status</dt>
            <dd className="font-medium capitalize text-ink">{user?.status ?? "active"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Wishlist items</dt>
            <dd className="font-medium text-ink">{user?.wishlist?.length ?? 0}</dd>
          </div>
        </dl>

        <p className="mt-6 flex items-start gap-2 rounded-xl border border-ink/10 bg-paper px-3.5 py-3 text-xs leading-relaxed text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
          Your email, role and account status are protected fields. Only administrators can change roles or restrict accounts.
        </p>
      </Panel>
    </div>
  );
}

/**
 * Seller-only verification badge card: shows verified state, pending state, or a one-click
 * request button wired to POST /sellers/verification-request.
 */
export function SellerVerificationCard() {
  const { user, refresh } = useAuth();
  const [requesting, setRequesting] = useState(false);

  const requestVerification = async () => {
    setRequesting(true);
    try {
      await api.post("/sellers/verification-request");
      await refresh();
      toast.success("Verification requested — our team will review your storefront.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not submit your verification request."));
    } finally {
      setRequesting(false);
    }
  };

  const verified = Boolean(user?.isVerifiedSeller);
  const pending = !verified && Boolean(user?.verificationRequested);

  return (
    <section className="overflow-hidden rounded-2xl border border-ink/10 bg-cream">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span
            className={
              verified
                ? "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-moss text-white"
                : pending
                  ? "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-ink"
                  : "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lime"
            }
          >
            {verified ? <BadgeCheck className="h-6 w-6" /> : pending ? <Clock3 className="h-6 w-6" /> : <UserRound className="h-6 w-6" />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-ink sm:text-[17px]">
                {verified ? "Verified creator badge" : pending ? "Verification request under review" : "Get verified on PixelMart"}
              </h3>
              {verified && <StatusBadge status="verified" />}
              {pending && <StatusBadge status="pending" label="Pending review" />}
            </div>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
              {verified
                ? "Your profile displays the Verified creator badge on product pages, creator cards and your storefront — buyers know your studio has been reviewed by the PixelMart team."
                : pending
                  ? "Your request is in the admin review queue. You'll receive the badge automatically as soon as our team approves it — no further action is needed."
                  : "Verified creators are reviewed by our team and stand out with a badge on every listing, the Featured Creators strip and product pages."}
            </p>
          </div>
        </div>

        {!verified && !pending && (
          <button type="button" onClick={() => void requestVerification()} disabled={requesting} className="btn-primary btn-sm shrink-0">
            <BadgeCheck className="h-4 w-4" />
            {requesting ? "Submitting…" : "Request verification"}
          </button>
        )}
      </div>
    </section>
  );
}
