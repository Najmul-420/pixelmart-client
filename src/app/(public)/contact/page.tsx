import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, LifeBuoy, Mail, MessageSquare, Sparkles } from "lucide-react";
import ContactForm from "./ContactForm";
import Reveal from "@/components/shared/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about buying, selling or an order on PixelMart? Reach the studio support team — we reply within one business day.",
};

const CHANNELS = [
  {
    icon: Mail,
    title: "Email support",
    text: "For order issues, account help and refund requests.",
    value: "support@pixelmart.studio",
    href: "mailto:support@pixelmart.studio",
  },
  {
    icon: MessageSquare,
    title: "Creator partnerships",
    text: "Launch collaborations, bundles or featured collections.",
    value: "creators@pixelmart.studio",
    href: "mailto:creators@pixelmart.studio",
  },
  {
    icon: LifeBuoy,
    title: "Trust & safety",
    text: "Report a listing, review or licensing concern.",
    value: "trust@pixelmart.studio",
    href: "mailto:trust@pixelmart.studio",
  },
];

const QUICK_LINKS = [
  { label: "How buying & instant downloads work", href: "/terms#licenses" },
  { label: "Refund and cancellation policy", href: "/terms#refunds" },
  { label: "Apply to become a seller", href: "/become-a-seller" },
  { label: "Privacy policy & data requests", href: "/privacy-policy" },
];

export default function ContactPage() {
  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/10 bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              Contact the studio
            </p>
            <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl">
              Real people, <span className="text-lime">real answers.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-paper/65">
              Whether you&apos;re stuck on a download, curious about selling or want to report something, our small
              support team is here — no bots, no ticket black holes.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* Form */}
          <Reveal>
            <div className="rounded-3xl border border-ink/10 bg-cream p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-lime">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">Send us a message</h2>
                  <p className="text-sm text-muted">Average reply time: under 24 hours on business days.</p>
                </div>
              </div>
              <div className="mt-7">
                <ContactForm />
              </div>
            </div>
          </Reveal>

          {/* Channels & quick links */}
          <div className="space-y-4">
            {CHANNELS.map((channel, index) => (
              <Reveal key={channel.title} delay={index * 0.06}>
                <a
                  href={channel.href}
                  className="group flex items-start gap-4 rounded-3xl border border-ink/10 bg-cream p-5 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                    <channel.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold text-ink">{channel.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{channel.text}</p>
                    <p className="mt-2 truncate font-mono text-[12px] font-medium text-accent-dark">{channel.value}</p>
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                </a>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <div className="rounded-3xl border border-ink/10 bg-ink p-6 text-paper">
                <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-lime">
                  <Clock className="h-3.5 w-3.5" />
                  Support hours
                </p>
                <p className="mt-3 text-sm leading-relaxed text-paper/75">
                  Monday – Friday, 9:00 – 18:00 (GMT+6). Messages sent on weekends are answered first thing Monday
                  morning.
                </p>
                <div className="mt-5 space-y-2 border-t border-paper/10 pt-4">
                  {QUICK_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group flex items-center justify-between gap-3 text-sm text-paper/80 transition hover:text-lime"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
