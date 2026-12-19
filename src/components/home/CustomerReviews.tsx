"use client";

import Link from "next/link";
import { Quote, ShieldCheck } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import StarRating from "@/components/shared/StarRating";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { FeaturedReview } from "@/lib/types";
import { formatDate, imageFallback, initials } from "@/lib/utils";

export default function CustomerReviews() {
  const { data, loading } = useApiData<FeaturedReview[]>(
    async () => (await api.get<{ data: FeaturedReview[] }>("/reviews/featured?limit=6")).data.data,
    []
  );
  const reviews = data ?? [];

  return (
    <section className="container-x py-16 sm:py-20">
      <div className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-cream px-5 py-12 sm:rounded-[2.5rem] sm:px-8 sm:py-14 lg:px-12">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <SectionHeading
            eyebrow="Word on the street"
            title="Loved by people who actually ship."
            description="Every review below comes from a verified purchase — real buyers, real projects, real opinions."
            action={{ label: "Browse top rated", href: "/explore?sort=rating" }}
          />

          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="rounded-2xl border border-ink/10 bg-white p-5">
                    <div className="skeleton h-3.5 w-24" />
                    <div className="skeleton mt-4 h-3 w-full" />
                    <div className="skeleton mt-2 h-3 w-11/12" />
                    <div className="skeleton mt-2 h-3 w-3/4" />
                    <div className="mt-6 flex items-center gap-3">
                      <div className="skeleton h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <div className="skeleton h-3 w-1/2" />
                        <div className="skeleton h-2.5 w-2/3" />
                      </div>
                    </div>
                  </div>
                ))
              : reviews.map((review, index) => (
                  <Reveal key={review.id} delay={Math.min(index, 5) * 0.05} className="h-full">
                    <figure className="flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-lift">
                      <div className="flex items-start justify-between gap-3">
                        <StarRating value={review.rating} size={15} />
                        <Quote className="h-6 w-6 shrink-0 text-accent/30" aria-hidden="true" />
                      </div>
                      <blockquote className="mt-3.5 line-clamp-5 text-[13.5px] leading-relaxed text-ink/85">
                        “{review.comment}”
                      </blockquote>
                      <figcaption className="mt-auto flex items-center gap-3 border-t border-ink/8 pt-4">
                        {review.buyerAvatar ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={review.buyerAvatar}
                            alt={review.buyerName}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(event) => {
                              event.currentTarget.src = imageFallback(review.id, review.buyerName);
                            }}
                            className="h-10 w-10 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-bold text-lime">
                            {initials(review.buyerName)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                            {review.buyerName}
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-moss" aria-label="Verified purchase" />
                          </p>
                          <Link
                            href={`/products/${review.productId}`}
                            className="block truncate text-[11.5px] text-muted transition hover:text-accent-dark"
                          >
                            {review.productName} · {formatDate(review.createdAt, { month: "short", year: "numeric" })}
                          </Link>
                        </div>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
          </div>

          {!loading && reviews.length === 0 && (
            <p className="mt-8 rounded-2xl border border-dashed border-ink/15 px-5 py-10 text-center text-sm text-muted">
              No reviews yet. Be the first to share what you built.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
