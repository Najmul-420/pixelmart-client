import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout, { LegalSection } from "@/components/shared/LegalLayout";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for buying, selling and licensing digital assets on PixelMart, including creator payouts, licenses, refunds and acceptable use.",
};

const TOC = [
  { id: "acceptance", label: "Acceptance of terms" },
  { id: "accounts", label: "Accounts & eligibility" },
  { id: "marketplace", label: "The marketplace" },
  { id: "licenses", label: "Licenses & downloads" },
  { id: "pricing", label: "Pricing & payment" },
  { id: "refunds", label: "Refund policy" },
  { id: "creators", label: "Creator terms" },
  { id: "reviews", label: "Reviews & content" },
  { id: "ai", label: "AI Finder" },
  { id: "prohibited", label: "Prohibited conduct" },
  { id: "termination", label: "Suspension & termination" },
  { id: "liability", label: "Disclaimers & liability" },
  { id: "contact", label: "Contact" },
];

export default function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Terms"
      title="Terms of Service"
      description="These terms govern your use of PixelMart, whether you're browsing, buying assets, leaving reviews or selling your own work. Please read them carefully."
      updated="December 2026"
      toc={TOC}
    >
      <LegalSection id="acceptance" title="1. Acceptance of terms">
        <p>
          By accessing or using PixelMart (the &ldquo;Platform&rdquo;), you agree to be bound by these Terms of
          Service and our{" "}
          <Link href="/privacy-policy" className="font-medium text-ink underline decoration-accent underline-offset-4">
            Privacy Policy
          </Link>
          . If you use the Platform on behalf of a company or organization, you represent that you have authority to
          bind that entity. If you do not agree to these terms, do not use PixelMart.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="2. Accounts &amp; eligibility">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>You must provide accurate registration information, including a valid email and profile photo.</li>
          <li>Passwords must be at least 6 characters and include upper and lower case letters. Keep your password confidential.</li>
          <li>You are responsible for all activity that occurs under your account. Notify us immediately of unauthorized use.</li>
          <li>Every new account starts with the <strong className="text-ink">buyer</strong> role. Seller and admin roles are granted only through the processes described below.</li>
          <li>We may suspend or block accounts that violate these terms, attempt fraud or abuse the Platform.</li>
        </ul>
      </LegalSection>

      <LegalSection id="marketplace" title="3. The marketplace">
        <p>
          PixelMart is a marketplace that connects independent creators (&ldquo;sellers&rdquo;) with people who
          purchase their digital assets (&ldquo;buyers&rdquo;). We review listings before they appear, but creators
          remain responsible for the assets they upload, their descriptions, and their compliance with applicable law
          and third-party rights.
        </p>
      </LegalSection>

      <LegalSection id="licenses" title="4. Licenses &amp; downloads">
        <p>
          When you purchase an asset, you receive a non-exclusive, worldwide, perpetual license to use the asset in
          your own personal and commercial projects, subject to the limits below unless a listing states otherwise.
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>
            <strong className="text-ink">You may</strong> use purchased assets in unlimited end products, client work
            and commercial projects; modify them for your own projects; and keep them in your library forever.
          </li>
          <li>
            <strong className="text-ink">You may not</strong> resell, sublicense, share, redistribute or give away the
            asset files as-is or as part of another marketplace, stock library or template bundle; or claim authorship
            of the original asset.
          </li>
          <li>Downloads are delivered through a secure, authenticated endpoint available only to the buyer who holds a paid order for that asset.</li>
          <li>Access to purchased files requires an active account. Keep your account in good standing to retain download access.</li>
        </ul>
      </LegalSection>

      <LegalSection id="pricing" title="5. Pricing &amp; payment">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>All prices are listed in US dollars (USD) and are one-time payments unless stated otherwise.</li>
          <li>Payments are securely processed by Stripe. An order is marked paid only after payment is confirmed and verified server-side.</li>
          <li>Coupon discounts are validated on the server at checkout and applied to the order total before payment.</li>
          <li>We may change asset prices, fees or promotional offers at any time, but changes never affect an order that is already paid.</li>
        </ul>
      </LegalSection>

      <LegalSection id="refunds" title="6. Refund policy">
        <p>
          Because digital assets are delivered instantly and cannot be returned, <strong className="text-ink">all sales are
          generally final</strong>. We will consider a refund in good faith when:
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>you were charged twice for the same order, or charged in error;</li>
          <li>the asset is materially broken, corrupted or differs substantially from its description and the creator cannot fix it within a reasonable time; or</li>
          <li>the law in your jurisdiction requires a refund right that cannot be waived.</li>
        </ul>
        <p>
          Refund requests must be sent through our{" "}
          <Link href="/contact" className="font-medium text-ink underline decoration-accent underline-offset-4">
            contact page
          </Link>{" "}
          within 14 days of purchase with your order number. Approved refunds are returned to the original payment
          method via Stripe. Abuse of refund requests may result in account suspension.
        </p>
      </LegalSection>

      <LegalSection id="creators" title="7. Creator terms">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>
            <strong className="text-ink">Becoming a seller</strong> — buyers may apply to become sellers by submitting
            accurate details about their experience, skills and portfolio. Applications are reviewed by our team, and
            approved applicants are upgraded to the seller role.
          </li>
          <li>
            <strong className="text-ink">Original work</strong> — you must own or have the necessary rights to every
            asset you upload, including fonts, imagery, 3D models, code and audio. AI-generated content must comply
            with the terms of the tool used and with our review guidelines.
          </li>
          <li>
            <strong className="text-ink">Review workflow</strong> — new and edited listings are placed in pending review
            before they appear publicly. We may reject listings with a reason, and we may archive or remove listings
            that violate these terms.
          </li>
          <li>
            <strong className="text-ink">Revenue share</strong> — for every paid sale, the creator earns 90% of the
            item price and PixelMart retains a flat 10% platform fee. Coupons reduce the order total before the split
            is calculated.
          </li>
          <li>
            <strong className="text-ink">Verification</strong> — verified creator badges are granted at our discretion
            to sellers who consistently meet quality and service standards, and may be revoked if standards slip.
          </li>
          <li>
            <strong className="text-ink">Payouts &amp; taxes</strong> — creator earnings are tracked in your seller
            dashboard. You are responsible for any taxes on your earnings and for maintaining accurate contact details.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="reviews" title="8. Reviews &amp; user content">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Reviews may only be written by verified buyers with a paid order for the asset. Creators cannot review their own products.</li>
          <li>Reviews must reflect genuine experience and must not contain spam, abuse, personal data, or unlawful content.</li>
          <li>You keep ownership of the content you post, and grant PixelMart a license to display, distribute and promote it on the Platform.</li>
          <li>We may remove reviews or listings that break these terms. When an administrator removes a review, they must record a moderation reason.</li>
          <li>By submitting a review you confirm that we may verify your purchase status and display your name and avatar alongside it.</li>
        </ul>
      </LegalSection>

      <LegalSection id="ai" title="9. AI Finder">
        <p>
          The AI Product Finder uses Google Gemini to match a natural-language query against our live catalog. AI
          results may be incomplete or imperfect and are provided for convenience only; the product listing itself is
          always the authoritative description of an asset. If the AI provider is unavailable, PixelMart automatically
          falls back to a deterministic catalog search. Do not enter sensitive personal information into AI prompts.
        </p>
      </LegalSection>

      <LegalSection id="prohibited" title="10. Prohibited conduct">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Uploading malware, infringing material, stolen assets or content that is illegal, hateful or harmful.</li>
          <li>Circumventing payment, attempting to download assets you have not purchased, or sharing download access.</li>
          <li>Creating multiple accounts to abuse coupons, reviews or promotions.</li>
          <li>Scraping, reverse engineering, overloading or attacking the Platform, or attempting to bypass access controls.</li>
          <li>Impersonating another person or misrepresenting your affiliation with any entity.</li>
        </ul>
      </LegalSection>

      <LegalSection id="termination" title="11. Suspension &amp; termination">
        <p>
          We may suspend, block or terminate your access to PixelMart at any time if we reasonably believe you have
          violated these terms, created risk for other users or acted unlawfully. Where appropriate, we will give you
          notice and an opportunity to appeal by contacting support. You may stop using PixelMart and close your
          account at any time; obligations relating to licenses, payments and liability survive termination.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="12. Disclaimers &amp; limitation of liability">
        <p>
          PixelMart and its assets are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. To the
          fullest extent permitted by law, we disclaim all warranties, express or implied, including fitness for a
          particular purpose and non-infringement. Creators are solely responsible for their assets; our review process
          is a quality screen, not a legal guarantee of originality.
        </p>
        <p>
          To the fullest extent permitted by law, PixelMart will not be liable for indirect, incidental, special,
          consequential or punitive damages, or for lost profits, revenue, data or goodwill. Our aggregate liability for
          any claim relating to the Platform is limited to the greater of the amount you paid PixelMart in the 12
          months before the claim arose or USD $50.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="13. Contact">
        <p>
          Questions about these terms? Email{" "}
          <a
            href="mailto:legal@pixelmart.studio"
            className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark"
          >
            legal@pixelmart.studio
          </a>{" "}
          or reach us through the{" "}
          <Link href="/contact" className="font-medium text-ink underline decoration-accent underline-offset-4">
            contact page
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
