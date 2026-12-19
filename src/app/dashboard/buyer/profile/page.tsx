"use client";

import { UserCog } from "lucide-react";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function BuyerProfilePage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet">
          <UserCog className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">Your buyer profile</p>
          <p className="mt-0.5 text-xs text-muted">
            Keep your photo and details current so creators recognise your reviews and receipts.
          </p>
        </div>
      </div>
      <ProfileEditor />
    </div>
  );
}
