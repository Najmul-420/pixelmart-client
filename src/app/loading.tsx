export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-paper px-6 text-center">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-2xl border-2 border-ink/10 border-t-accent" />
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink font-display text-lg font-extrabold text-lime">
          P
        </span>
      </div>
      <div>
        <p className="font-display text-xl font-bold text-ink">Warming up the foundry…</p>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          Loading fresh assets
        </p>
      </div>
      <div className="w-full max-w-sm space-y-2.5">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton mx-auto h-3 w-2/3" />
      </div>
    </div>
  );
}
