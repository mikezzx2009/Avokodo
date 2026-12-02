import type { Metadata } from "next";
import Link from "next/link";
import { INQUIRY_EMAIL } from "@/lib/analytics";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Privacy Policy — Avokodo",
  description:
    "How Avokodo collects, uses, and protects information submitted through this website.",
  alternates: { canonical: "/privacy-policy/" },
  robots: { index: true, follow: true },
};

const LAST_UPDATED = "December 2, 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="avk-privacy">
      <header className="avk-privacy-header">
        <Link className="avk-wordmark" href="/">
          <span className="avk-wordmark-seed" aria-hidden="true" />
          AVOKODO
        </Link>
        <Link className="avk-privacy-back" href="/">
          ← Back to home
        </Link>
      </header>

      <main className="avk-privacy-main">
        <p className="avk-eyebrow">LEGAL</p>
        <h1>Privacy Policy</h1>
        <p className="avk-privacy-lead">
          This policy explains what information Avokodo (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when
          you visit this website or send us an inquiry, how we use it, and the choices you have.
        </p>
        <p className="avk-privacy-updated">Last updated: {LAST_UPDATED}</p>

        <section>
          <h2>1. Information we collect</h2>
          <p>
            <strong>Information you send us.</strong> When you use the inquiry form on this site, we
            collect the name, email address, company name, quantity, and message you choose to
            provide. We use this information only to respond to your inquiry and discuss potential
            work.
          </p>
          <p>
            <strong>Usage data.</strong> Like most websites, we use Google Analytics 4 to understand
            how visitors use the site. This may include your IP address, browser type, pages visited,
            time spent on pages, and general location derived from your IP address. This data is
            aggregated and used to measure and improve site performance.
          </p>
        </section>

        <section>
          <h2>2. How we use your information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>respond to your inquiries and provide quotes;</li>
            <li>communicate about products, services, and manufacturing support you requested;</li>
            <li>understand and improve how this website is used;</li>
            <li>comply with applicable legal obligations.</li>
          </ul>
          <p>
            We do not sell your personal information. We do not use your inquiry details for
            unrelated marketing without your consent.
          </p>
        </section>

        <section>
          <h2>3. Cookies and analytics</h2>
          <p>
            This site uses Google Analytics 4, a web analytics service provided by Google LLC. GA4
            uses cookies to collect information about your use of the site. You can disable cookies
            in your browser settings, or install the Google Analytics opt-out browser add-on, to
            prevent this collection.
          </p>
          <p>
            Google may process data in the United States and other countries. For more information,
            see Google&rsquo;s privacy policy at{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
              policies.google.com/privacy
            </a>
            .
          </p>
        </section>

        <section>
          <h2>4. Third-party services</h2>
          <p>
            Inquiry form submissions are delivered to our inbox using FormSubmit, a third-party form
            service. Your submitted details are transmitted to FormSubmit and delivered to us by
            email. We also use GitHub Pages to host this site. These providers may process your data
            according to their own privacy policies.
          </p>
        </section>

        <section>
          <h2>5. Data retention</h2>
          <p>
            We keep inquiry correspondence for as long as needed to handle your request and maintain
            business records. Analytics data is retained according to the settings of our Google
            Analytics account. You may contact us to request access to, correction of, or deletion
            of the personal information you sent us.
          </p>
        </section>

        <section>
          <h2>6. Your choices and contact</h2>
          <p>
            If you have questions about this policy, or wish to exercise any rights regarding your
            personal information, please contact us at{" "}
            <a href={`mailto:${INQUIRY_EMAIL}`}>{INQUIRY_EMAIL}</a>.
          </p>
        </section>

        <section>
          <h2>7. Changes to this policy</h2>
          <p>
            We may update this policy from time to time. The updated version will be posted on this
            page with a revised &ldquo;Last updated&rdquo; date.
          </p>
        </section>
      </main>

      <footer className="avk-privacy-footer">
        <p>© 2026 Avokodo. All rights reserved.</p>
        <Link href="/privacy-policy/">Privacy Policy</Link>
      </footer>
    </div>
  );
}
