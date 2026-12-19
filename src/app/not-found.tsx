import Link from "next/link";
import { ArrowLeft, Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 py-20 text-center text-paper">
      <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-accent/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-lime/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl">
        <p className="font-display text-[7rem] font-extrabold leading-none tracking-tighter text-lime sm:text-[10rem]">
          404
        </p>
        <p className="eyebrow mt-2 text-paper/60">Asset not found in the foundry</p>
        <h1 className="mt-4 text-balance text-3xl font-bold leading-tight text-cream sm:text-4xl">
          This pixel drifted off the canvas.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-paper/65">
          The page you are looking for was moved, archived or never existed. Explore the marketplace instead — there
          are fresh assets waiting.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/explore" className="btn-accent btn-lg">
            <Compass className="h-4 w-4" />
            Explore assets
          </Link>
          <Link
            href="/"
            className="btn-lg inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-7 py-3.5 text-[15px] font-semibold text-cream transition hover:border-lime hover:bg-lime hover:text-ink"
          >
            <Home className="h-4 w-4" />
            Back to home
          </Link>
        </div>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50 transition hover:text-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          pixelmart / home
        </Link>
      </div>
    </div>
  );
}
