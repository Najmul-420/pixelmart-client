"use client";

import { useEffect, useState } from "react";

/**
 * Renders the current calendar year.
 * The value is resolved in an effect so prerendering never reads the clock
 * (Next.js 16 Cache Components treats `new Date()` during render as unstable).
 */
export default function CurrentYear({ fallback = 2026 }: { fallback?: number }) {
  const [year, setYear] = useState(fallback);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year}</>;
}
