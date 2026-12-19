import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Download, ShieldCheck, Sparkles } from "lucide-react";
import CurrentYear from "@/components/shared/CurrentYear";
import Logo from "@/components/shared/Logo";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "AI-powered discovery",
    text: "Describe what you need in plain language and let Gemini match the right assets.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Stripe checkout",
    text: "Pay once, own forever. Every order is verified server-side before delivery.",
  },
  {
    icon: Download,
    title: "Instant downloads",
    text: "Purchased files unlock immediately in your buyer library — no waiting.",
  },
  {
    icon: BadgeCheck,
    title: "Verified creators",
    text: "Every seller is reviewed by our team so you always buy from real makers.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Brand panel */}
      <aside className="relative hidden w-[46%] max-w-[640px] shrink-0 overflow-hidden bg-ink text-paper lg:flex lg:flex-col">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-24 h-96 w-96 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-lime/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-1 flex-col justify-between p-10 xl:p-14">
          <Logo tone="light" />

          <div className="max-w-md">
            <p className="eyebrow text-lime">Creative Studio &amp; Digital Foundry</p>
            <h2 className="mt-4 text-balance text-4xl font-extrabold leading-[1.04] text-cream xl:text-5xl">
              Where independent makers ship their best work.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-paper/65">
              Join thousands of designers, developers and founders buying and selling premium digital assets on
              PixelMart.
            </p>

            <ul className="mt-9 space-y-5">
              {HIGHLIGHTS.map((item) => (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper/10 text-lime">
                    <item.icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-cream">{item.title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-paper/55">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.2em] text-paper/40">
            <span>
              © <CurrentYear /> PixelMart
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              10% fee · 90% to creators
            </span>
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <div className="lg:hidden">
            <Logo tone="dark" />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to marketplace
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-14 pt-4 sm:px-8 lg:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
