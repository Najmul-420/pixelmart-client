"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, PackagePlus, PlusCircle } from "lucide-react";
import { useState } from "react";
import ProductForm from "@/components/dashboard/ProductForm";
import { Panel, SafeImage } from "@/components/dashboard/ui";
import type { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function SellerAddProductPage() {
  const [created, setCreated] = useState<Product | null>(null);
  const [formKey, setFormKey] = useState(0);

  if (created) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-2xl"
      >
        <div className="overflow-hidden rounded-3xl border border-moss/25 bg-cream">
          <div className="flex items-center gap-3 border-b border-moss/15 bg-moss-soft px-6 py-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-moss text-white">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-moss">Submitted for review</p>
              <p className="text-xs text-moss/80">Your listing is saved with status Pending.</p>
            </div>
          </div>
          <div className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <SafeImage
                src={created.thumbnail}
                alt={created.name}
                seed={created.id}
                wrapperClassName="aspect-[16/10] w-full rounded-xl border border-ink/10 sm:w-44"
              />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
                  {created.category} · {created.fileType}
                </p>
                <h2 className="mt-1 text-xl font-bold leading-tight text-ink">{created.name}</h2>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{created.shortDescription}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="font-display text-2xl font-extrabold tracking-tight text-ink">{formatCurrency(created.price)}</span>
                  <span className="chip border-gold/30 bg-gold-soft text-[#8a6208]">Pending admin review</span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-ink/10 bg-paper px-4 py-3.5 text-[13px] leading-relaxed text-muted">
              <span className="font-semibold text-ink">What happens next?</span> An admin reviews your submission — usually
              quickly. If anything needs changes you&apos;ll see the reviewer&apos;s note on the product in{" "}
              <span className="font-medium text-ink">My Products</span>, where you can edit and re-submit it. Approved
              listings go live in Explore immediately.
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/dashboard/seller/products" className="btn-primary btn-sm">
                <PackagePlus className="h-3.5 w-3.5" />
                View my products
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCreated(null);
                  setFormKey((k) => k + 1);
                }}
                className="btn-outline btn-sm"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add another product
              </button>
              <Link href="/explore" className="btn-ghost btn-sm">
                Back to Explore
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Publish a new digital asset"
        description="Complete every section below — listings with rich descriptions, clear thumbnails and accurate tags get approved faster and convert better."
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { step: "01", title: "Describe it", text: "Clear name, short summary and a thorough description." },
            { step: "02", title: "Show it off", text: "A 16:10 thumbnail plus optional gallery and demo link." },
            { step: "03", title: "Submit", text: "Saved as Pending, then reviewed by a PixelMart admin." },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-ink/10 bg-paper/60 px-4 py-3.5">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-accent-dark">{item.step}</span>
              <p className="mt-1 text-sm font-bold text-ink">{item.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </Panel>

      <ProductForm key={formKey} mode="create" onSaved={(product) => setCreated(product)} />
    </div>
  );
}
