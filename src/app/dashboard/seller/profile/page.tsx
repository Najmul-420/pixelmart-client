"use client";

import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Briefcase, Phone, Store, UserCog } from "lucide-react";
import { DashLoader, Panel } from "@/components/dashboard/ui";
import { ProfileEditor, SellerVerificationCard } from "@/components/dashboard/ProfileEditor";
import StatusBadge from "@/components/shared/StatusBadge";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { SellerApplication } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function SellerProfilePage() {
  const { data: application, loading: appLoading } = useApiData<SellerApplication | null>(
    () => apiGet<SellerApplication | null>("/sellers/my-application"),
    []
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet">
          <UserCog className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">Creator profile &amp; verification</p>
          <p className="mt-0.5 text-xs text-muted">
            Your public creator details, studio application and verified badge status.
          </p>
        </div>
      </div>

      <SellerVerificationCard />

      {/* Studio application summary */}
      <Panel
        title="Studio application"
        description="The details you submitted when applying to sell on PixelMart."
        action={
          <Link href="/become-a-seller" className="btn-outline btn-sm">
            <Store className="h-3.5 w-3.5" />
            Seller program
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        }
      >
        {appLoading ? (
          <DashLoader label="Loading your application…" className="py-8" />
        ) : !application ? (
          <p className="rounded-xl border border-ink/10 bg-paper px-4 py-3.5 text-[13px] leading-relaxed text-muted">
            No studio application record was found for this account — you were likely promoted directly by an admin. You
            have full seller access.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-base font-bold text-ink">{application.fullName}</p>
              <StatusBadge status={application.status} />
              <span className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Applied {formatDate(application.createdAt)}
                {application.reviewedAt ? ` · reviewed ${formatDate(application.reviewedAt)}` : ""}
              </span>
            </div>

            {application.status === "rejected" && application.rejectionReason && (
              <p className="rounded-xl border border-rose/25 bg-rose-soft px-4 py-3 text-[13px] leading-relaxed text-[#7c1d31]">
                <span className="font-bold">Reviewer note:</span> {application.rejectionReason}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  <Phone className="h-3 w-3" />
                  Phone
                </p>
                <p className="mt-1 truncate text-[13px] font-semibold text-ink">{application.phone}</p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  <Briefcase className="h-3 w-3" />
                  Portfolio
                </p>
                {application.portfolioUrl ? (
                  <a
                    href={application.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block truncate text-[13px] font-semibold text-accent-dark underline-offset-2 hover:underline"
                  >
                    {application.portfolioUrl.replace(/^https?:\/\//, "")}
                  </a>
                ) : (
                  <p className="mt-1 text-[13px] font-semibold text-muted">Not provided</p>
                )}
              </div>
              <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3 sm:col-span-2">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  <BadgeCheck className="h-3 w-3" />
                  Skills
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {application.skills.map((skill) => (
                    <span key={skill} className="chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Experience</p>
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">{application.experience}</p>
            </div>
            {application.motivation && (
              <div className="rounded-xl border border-ink/10 bg-paper/60 px-4 py-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Why PixelMart</p>
                <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">{application.motivation}</p>
              </div>
            )}
          </div>
        )}
      </Panel>

      <ProfileEditor />
    </div>
  );
}
