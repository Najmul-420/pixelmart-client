"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FullScreenLoader } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { roleHome } from "@/lib/utils";

/** /dashboard has no content of its own — it forwards each signed-in user to their role workspace. */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login?redirect=%2Fdashboard");
      return;
    }
    router.replace(roleHome(user.role));
  }, [isPending, user, router]);

  return <FullScreenLoader label="Routing you to your workspace…" />;
}
