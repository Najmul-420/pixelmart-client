import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout, { LegalSection } from "@/components/shared/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PixelMart collects, uses, stores and protects your personal data across accounts, orders, payments and creator tools.",
};

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "data-we-collect", label: "Data we collect" },
  { id: "how-we-use", label: "How we use data" },
  { id: "cookies", label: "Cookies & sessions" },
  { id: "payments", label: "Payments & Stripe" },
  { id: "sharing", label: "When we share data" },
  { id: "retention", label: "Retention & security" },
  { id: "your-rights", label: "Your rights" },
  { id: "children", label: "Children's privacy" },
  { id: "changes", label: "Policy changes" },
  { id: "contact", label: "Contact us" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      description="We collect only what we need to run PixelMart — your account, your orders and the assets you save. This page explains exactly what that means in plain language."
      updated="December 2026"
      toc={TOC}
    >
      <LegalSection id="overview" title="1. Overview">
        <p>
          PixelMart (&ldquo;PixelMart&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates a curated marketplace for
          digital assets at this website and its related APIs. This Privacy Policy describes how we handle personal
          information when you create an account, browse the catalog, purchase assets, leave reviews or apply to sell.
        </p>
        <p>
          By using PixelMart you agree to the collection and use of information described here. If you do not agree,
          please do not use the marketplace.
        </p>
      </LegalSection>

      <LegalSection id="data-we-collect" title="2. Data we collect">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>
            <strong className="text-ink">Account information</strong> — your name, email address, profile photo URL
            and password (stored only as a salted hash by our authentication provider, Better Auth).
          </li>
          <li>
            <strong className="text-ink">Profile &amp; preferences</strong> — optional phone number, bio, your
            wishlist of saved asset IDs, and whether you have requested or received creator verification.
          </li>
          <li>
            <strong className="text-ink">Order &amp; payment records</strong> — the assets you purchase, coupon codes
            applied, order totals, payment status, the Stripe transaction identifier and the timestamp of payment. We
            never receive or store your full card number.
          </li>
          <li>
            <strong className="text-ink">Creator information</strong> — seller application details (store
            introduction, experience, skills, portfolio links), payout-relevant sales records and verification
            requests.
          </li>
          <li>
            <strong className="text-ink">Content you submit</strong> — product listings, preview images, reviews,
            ratings and messages you send to our support team.
          </li>
          <li>
            <strong className="text-ink">Technical data</strong> — IP address, browser type, device information and
            basic server logs used for security, rate limiting and debugging.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="how-we-use" title="3. How we use your data">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Create and secure your account and keep you signed in across visits.</li>
          <li>Process orders, apply coupons, confirm payments and unlock secure downloads.</li>
          <li>Calculate the 10% platform fee and 90% creator payout, and show sellers their sales analytics.</li>
          <li>Verify that reviews come from genuine purchasers and prevent abusive or fraudulent activity.</li>
          <li>Respond to support requests and send essential transactional notices.</li>
          <li>Understand aggregate usage trends so we can improve search, discovery and the AI Finder.</li>
          <li>Comply with applicable legal, tax and accounting obligations.</li>
        </ul>
        <p>We do not sell your personal information to anyone.</p>
      </LegalSection>

      <LegalSection id="cookies" title="4. Cookies &amp; sessions">
        <p>
          PixelMart uses a small number of first-party cookies set by our authentication layer. A session cookie keeps
          you signed in after you reload a page, and a CSRF-related cookie protects sign-in and sign-up forms. These
          cookies are strictly necessary for the service to function and cannot be switched off through our site.
        </p>
        <p>
          Your shopping cart and comparison selections are stored locally in your browser (localStorage) so they
          survive page reloads. They stay on your device until you clear them or your browser storage.
        </p>
      </LegalSection>

      <LegalSection id="payments" title="5. Payments &amp; Stripe">
        <p>
          Payments are processed by Stripe, Inc. as our payment processor. When you choose to pay, you are redirected
          to a Stripe-hosted Checkout page; your card details are entered there and are never transmitted to or stored
          on PixelMart servers.
        </p>
        <p>
          We receive confirmation of payment, the transaction ID and limited billing details (such as the email address
          used at checkout) from Stripe so we can finalize your order, unlock downloads and keep accounting records.
          Stripe&apos;s handling of your information is governed by the{" "}
          <a
            href="https://stripe.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark"
          >
            Stripe Privacy Policy
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="6. When we share data">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>
            <strong className="text-ink">With creators</strong> — when you purchase an asset, the creator sees your
            name and email in their sales records so they can provide support and reconcile payouts. They do not
            receive your payment details.
          </li>
          <li>
            <strong className="text-ink">Publicly</strong> — your display name, avatar and review content are visible
            on product pages. Your email address is never shown publicly.
          </li>
          <li>
            <strong className="text-ink">Service providers</strong> — hosting and database providers, Better Auth
            (authentication), Stripe (payments), imgbb (optional image hosting for uploads you choose) and Google
            Gemini (AI Finder queries). Providers act on our instructions or as independent controllers under their own
            terms.
          </li>
          <li>
            <strong className="text-ink">Legal reasons</strong> — when required by law, regulation or valid legal
            process, or to protect the rights, safety and property of PixelMart, our users or the public.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="retention" title="7. Retention &amp; security">
        <p>
          We retain account data for as long as your account remains active. Order and payment records are kept for
          the period required by tax and accounting laws even after an account is closed. You may ask us to delete
          your account at any time, and we will remove or anonymize personal data that we are not legally required to
          keep.
        </p>
        <p>
          We apply industry-standard safeguards: encrypted transport (HTTPS), hashed passwords, HTTP-only session
          cookies, server-side authorization checks on every sensitive endpoint and active-user enforcement that blocks
          suspended accounts from taking action. No method of transmission or storage is completely secure, so please
          use a unique password for PixelMart.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="8. Your rights">
        <p>Depending on where you live, you may have the right to:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Access the personal data we hold about you and receive a copy of it.</li>
          <li>Correct inaccurate profile information directly from your dashboard or by contacting us.</li>
          <li>Request deletion of your account and associated personal data.</li>
          <li>Object to or restrict certain processing, such as non-essential communications.</li>
          <li>Lodge a complaint with your local data-protection authority.</li>
        </ul>
        <p>
          You can update your name, photo, phone and bio at any time under{" "}
          <Link href="/dashboard/buyer/profile" className="font-medium text-ink underline decoration-accent underline-offset-4">
            Profile settings
          </Link>
          . For any other request, email us using the details below.
        </p>
      </LegalSection>

      <LegalSection id="children" title="9. Children&apos;s privacy">
        <p>
          PixelMart is not directed to children under 16 (or the minimum age of digital consent in your jurisdiction).
          We do not knowingly collect personal information from children. If you believe a child has created an
          account, please contact us and we will delete it promptly.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="10. Changes to this policy">
        <p>
          We may update this policy from time to time to reflect changes in our services or legal obligations. When we
          make material changes we will update the &ldquo;Last updated&rdquo; date above and, where appropriate, notify
          you by email or an in-app notice before the changes take effect.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="11. Contact us">
        <p>
          Questions about this policy or your data? Email{" "}
          <a
            href="mailto:privacy@pixelmart.studio"
            className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark"
          >
            privacy@pixelmart.studio
          </a>{" "}
          or use our{" "}
          <Link href="/contact" className="font-medium text-ink underline decoration-accent underline-offset-4">
            contact page
          </Link>
          . We aim to respond to every privacy request within 30 days.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
