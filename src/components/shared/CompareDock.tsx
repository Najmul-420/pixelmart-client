"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Check, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Modal from "./Modal";
import StarRating from "./StarRating";
import { useCompare } from "@/components/providers/CompareProvider";
import { useCart } from "@/components/providers/CartProvider";
import { api } from "@/lib/axios";
import type { Product } from "@/lib/types";
import { formatCurrency, formatCompactNumber, formatDate, imageFallback } from "@/lib/utils";

/** Floating compare tray + side-by-side comparison modal (max 3 assets). */
export default function CompareDock() {
  const { ids, open, setOpen, removeCompare, clearCompare } = useCompare();
  const { addToCart, isInCart } = useCart();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const productsRef = useRef<Record<string, Product>>({});
  productsRef.current = products;

  const idsKey = ids.join(",");

  useEffect(() => {
    let alive = true;
    const missing = ids.filter((id) => !productsRef.current[id]);
    if (missing.length === 0) return;
    Promise.all(
      missing.map(async (id) => {
        try {
          const response = await api.get<{ data: Product }>(`/products/${id}`);
          return response.data.data;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (!alive) return;
      const valid = results.filter((item): item is Product => Boolean(item));
      if (valid.length === 0) return;
      setProducts((prev) => {
        const next = { ...prev };
        for (const item of valid) next[item.id] = item;
        return next;
      });
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  const selected = useMemo(
    () => ids.map((id) => products[id]).filter((item): item is Product => Boolean(item)),
    [ids, products]
  );

  const rows = useMemo(() => {
    if (selected.length === 0) return [];
    return [
      { label: "Price", render: (p: Product) => <span className="font-display text-xl font-extrabold">{formatCurrency(p.price)}</span> },
      { label: "Rating", render: (p: Product) => <StarRating value={p.rating} showValue count={p.reviewCount} /> },
      { label: "Category", render: (p: Product) => <span>{p.category}</span> },
      { label: "File type", render: (p: Product) => <span className="font-mono text-xs uppercase">{p.fileType}{p.fileSize ? ` · ${p.fileSize}` : ""}</span> },
      { label: "Sales", render: (p: Product) => <span>{formatCompactNumber(p.totalSales)} sold</span> },
      { label: "Seller", render: (p: Product) => <span>{p.sellerName}</span> },
      { label: "Listed", render: (p: Product) => <span>{formatDate(p.createdAt)}</span> },
    ];
  }, [selected]);

  return (
    <>
      <AnimatePresence>
        {ids.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-4 z-[80] flex justify-center px-3 sm:bottom-6"
          >
            <div className="flex max-w-full items-center gap-2.5 rounded-2xl border border-paper/15 bg-ink px-3 py-2.5 text-paper shadow-2xl sm:gap-4 sm:px-4">
              <div className="flex items-center -space-x-2.5">
                {ids.map((id) => {
                  const product = products[id];
                  return (
                    <span
                      key={id}
                      className="relative inline-flex h-10 w-14 items-center justify-center overflow-hidden rounded-lg border-2 border-ink bg-ink-soft"
                      title={product?.name ?? "Loading…"}
                    >
                      {product ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            event.currentTarget.src = imageFallback(product.id, product.name);
                          }}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="skeleton h-full w-full rounded-none bg-paper/15" />
                      )}
                    </span>
                  );
                })}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-bold">Compare assets</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-paper/55">{ids.length} of 3 selected</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-accent hover:text-white"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Compare
              </button>
              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-paper/60 transition hover:bg-paper/10 hover:text-paper"
                aria-label="Clear comparison"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Compare assets side by side"
        description="Specs, pricing and social proof for the assets you shortlisted (up to 3)."
        size="lg"
      >
        {selected.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted">No assets loaded yet. Pick a few from Explore and they will appear here.</p>
            <Link href="/explore" onClick={() => setOpen(false)} className="btn-primary btn-sm mt-5">
              Browse assets
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr>
                  <th className="w-[112px] align-bottom" />
                  {selected.map((product) => {
                    return (
                      <th key={product.id} className="vertical-align-top px-2.5 pb-3 align-top">
                        <div className="relative overflow-hidden rounded-xl border border-ink/10 bg-white">
                          <Link href={`/products/${product.id}`} onClick={() => setOpen(false)} className="block aspect-[16/10] overflow-hidden bg-ink/8">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              onError={(event) => {
                                event.currentTarget.src = imageFallback(product.id, product.name);
                              }}
                              className="h-full w-full object-cover"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCompare(product.id)}
                            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink/10 bg-cream/95 text-ink transition hover:border-rose hover:bg-rose hover:text-white"
                            aria-label={`Remove ${product.name} from compare`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <Link
                          href={`/products/${product.id}`}
                          onClick={() => setOpen(false)}
                          className="mt-2.5 line-clamp-2 block text-sm font-bold leading-snug hover:text-accent-dark"
                        >
                          {product.name}
                        </Link>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={row.label} className={rowIndex % 2 === 0 ? "bg-white/60" : ""}>
                    <td className="rounded-l-lg px-3 py-3 align-top font-mono text-[10.5px] uppercase tracking-wider text-muted">
                      {row.label}
                    </td>
                    {selected.map((product) => (
                      <td key={product.id} className="px-2.5 py-3 align-top text-[13px] text-ink">
                        {row.render(product)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td />
                  {selected.map((product) => {
                    const inCart = isInCart(product.id);
                    return (
                      <td key={product.id} className="px-2.5 pt-4">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className={
                            inCart
                              ? "inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-moss/25 bg-moss-soft px-3 py-2 text-xs font-semibold text-moss"
                              : "btn-primary btn-sm w-full"
                          }
                        >
                          {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                          {inCart ? "In cart" : "Add to cart"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-rose-soft hover:text-[#a62642]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear comparison
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
