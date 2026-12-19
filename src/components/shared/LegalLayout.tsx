import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, FileText } from "lucide-react";

interface TocItem {
  id: string;
  label: string;
}

interface LegalLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  toc: TocItem[];
  children: ReactNode;
}

export default function LegalLayout({ eyebrow, title, description, updated, toc, children }: LegalLayoutProps) {
  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/10 bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <FileText className="h-3.5 w-3.5" />
              {eyebrow}
            </p>
            <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.03] text-cream sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-paper/65">{description}</p>
            <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-paper/45">
              Last updated · {updated}
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <nav className="sticky top-24 rounded-2xl border border-ink/10 bg-cream p-5" aria-label="On this page">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">On this page</p>
              <ul className="mt-3 space-y-1.5">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-[13px] text-ink/75 transition hover:bg-ink/5 hover:text-ink"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <Link href="/" className="btn-outline btn-sm mt-5 w-full">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to home
              </Link>
            </nav>
          </aside>

          <article className="legal-prose min-w-0 max-w-3xl space-y-10">{children}</article>
        </div>
      </section>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-ink/75">{children}</div>
    </section>
  );
}
