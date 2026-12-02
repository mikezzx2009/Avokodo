"use client";

import { useState, type FormEvent } from "react";
import { INQUIRY_EMAIL, INQUIRY_API } from "@/lib/analytics";

type Props = {
  /** Short label used as the email subject prefix. */
  subject: string;
  /** Visual surface: main site uses light, CNC page uses dark. */
  theme?: "light" | "dark";
};

export function InquiryForm({ subject, theme = "light" }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("sending");

    try {
      const response = await fetch(INQUIRY_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          quantity: data.get("quantity"),
          message: data.get("message"),
          subject,
          form_location: subject,
        }),
      });
      // FormSubmit returns HTTP 200 even when it rejects the submission,
      // so the JSON body must be checked before showing a success message.
      const result = (await response.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(result.message || "Submission failed");
      }

      // GA4 conversion event — fires only after a successful submit.
      const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === "function") {
        gtag("event", "generate_lead", {
          event_category: "inquiry",
          form_location: subject,
        });
      }

      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <form className={`avk-inquiry avk-inquiry--${theme}`} onSubmit={handleSubmit}>
      <input type="hidden" name="_subject" value={subject} />
      <input type="hidden" name="_captcha" value="false" />

      <div className="avk-inquiry-row">
        <label>
          <span>Name *</span>
          <input name="name" type="text" required autoComplete="name" placeholder="Your name" />
        </label>
        <label>
          <span>Email *</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
        </label>
      </div>

      <div className="avk-inquiry-row">
        <label>
          <span>Company</span>
          <input name="company" type="text" autoComplete="organization" placeholder="Company (optional)" />
        </label>
        <label>
          <span>Quantity</span>
          <input name="quantity" type="text" placeholder="e.g. 100 pcs (optional)" />
        </label>
      </div>

      <label>
        <span>Message *</span>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Tell us about the part, material, finish, or target date…"
        />
      </label>

      <div className="avk-inquiry-footer">
        <button className="avk-inquiry-submit" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send inquiry"}
          <span aria-hidden="true">↗</span>
        </button>
        {state === "sent" ? (
          <p className="avk-inquiry-note" role="status">
            Thank you — your inquiry was sent. We will reply by email.
          </p>
        ) : null}
        {state === "error" ? (
          <p className="avk-inquiry-note avk-inquiry-note--error" role="alert">
            Could not send. Please email {INQUIRY_EMAIL} directly.
          </p>
        ) : null}
      </div>
    </form>
  );
}
