"use client";

import Link from "next/link";
import { Aperture, ArrowRight, Briefcase, Camera, Code2, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Logo from "./Logo";
import XLogo from "./XLogo";
import { openAiFinder } from "@/lib/utils";

const MARKETPLACE_LINKS = [
  { label: "Explore assets", href: "/explore" },
  { label: "Featured creators", href: "/#creators" },
  { label: "Become a seller", href: "/become-a-seller" },
  { label: "Wishlist", href: "/dashboard/buyer/wishlist" },
];

const STUDIO_LINKS = [
  { label: "About PixelMart", href: "/about" },
  { label: "Contact the studio", href: "/contact" },
  { label: "Seller dashboard", href: "/dashboard/seller" },
  { label: "Buyer dashboard", href: "/dashboard/buyer" },
];

const LEGAL_LINKS = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms of service", href: "/terms" },
  { label: "Licensing", href: "/terms#licenses" },
  { label: "Refund policy", href: "/terms#refunds" },
];

const SOCIALS = [
  { label: "PixelMart on X", href: "https://x.com", icon: XLogo },
  { label: "PixelMart on Instagram", href: "https://instagram.com", icon: Camera },
  { label: "PixelMart on Dribbble", href: "https://dribbble.com", icon: Aperture },
  { label: "PixelMart on GitHub", href: "https://github.com", icon: Code2 },
  { label: "PixelMart on LinkedIn", href: "https://linkedin.com", icon: Briefcase },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  // Resolve the year after mount so prerendering never reads the clock.
  const [year, setYear] = useState(2026);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You're on the list! Fresh drops land in your inbox soon.");
    setEmail("");
  };

  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-lime/10 blur-3xl" aria-hidden="true" />

      <div className="container-x relative pb-10 pt-16 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.75fr_0.75fr_0.75fr]">
          {/* Brand + newsletter */}
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/65">
              A curated foundry for digital assets — UI kits, type, icons, 3D, templates and code from independent
              creators who care about the details.
            </p>

            <form onSubmit={handleSubscribe} className="mt-7 max-w-md">
              <label htmlFor="footer-email" className="eyebrow mb-2.5 block text-paper/45">
                Fresh drops, once a month
              </label>
              <div className="flex items-center gap-2 rounded-full border border-paper/15 bg-paper/8 p-1.5 pl-4 transition focus-within:border-lime/70">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@studio.com"
                  className="min-w-0 flex-1 border-0 bg-transparent py-1.5 text-sm text-paper placeholder:text-paper/40 focus:outline-none focus:ring-0"
                />
                <button type="submit" className="btn-light btn-sm shrink-0">
                  Subscribe
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-2 text-[11px] text-paper/40">No spam, no noise. Unsubscribe anytime.</p>
            </form>

            <div className="mt-7 flex items-center gap-2.5">
              {SOCIALS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/15 text-paper/75 transition hover:border-lime hover:bg-lime hover:text-ink"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <FooterColumn title="Marketplace" links={MARKETPLACE_LINKS} extraAction={{ label: "AI Asset Finder", onClick: openAiFinder }} />
          <FooterColumn title="Studio" links={STUDIO_LINKS} />
          <FooterColumn title="Legal" links={LEGAL_LINKS} />
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 border-t border-paper/10 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-paper/50">
            <span>© {year} PixelMart Digital Foundry. All rights reserved.</span>
            <span className="hidden h-1 w-1 rounded-full bg-paper/30 sm:inline-block" />
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-lime" />
              90% payout to creators, always.
            </span>
          </div>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-paper/15 px-3.5 py-1.5 text-xs font-semibold text-paper/80 transition hover:border-paper hover:bg-paper hover:text-ink"
            aria-label="Follow PixelMart on X"
          >
            <XLogo className="h-3.5 w-3.5" />
            Follow on X
          </a>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="pointer-events-none relative select-none overflow-hidden" aria-hidden="true">
        <p className="translate-y-[22%] whitespace-nowrap text-center font-display text-[19vw] font-extrabold leading-none tracking-[-0.06em] text-paper/[0.055]">
          PIXELMART
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  extraAction,
}: {
  title: string;
  links: Array<{ label: string; href: string }>;
  extraAction?: { label: string; onClick: () => void };
}) {
  return (
    <div>
      <h3 className="eyebrow mb-4 text-paper/45">{title}</h3>
      <ul className="space-y-2.5">
        {extraAction && (
          <li>
            <button
              type="button"
              onClick={extraAction.onClick}
              className="group inline-flex items-center gap-1.5 text-left text-sm text-paper/70 transition hover:text-lime"
            >
              {extraAction.label}
              <span className="rounded-full bg-lime/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-lime">
                AI
              </span>
            </button>
          </li>
        )}
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href} className="text-sm text-paper/70 transition hover:text-lime">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
