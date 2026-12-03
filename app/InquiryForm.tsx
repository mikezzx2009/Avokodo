"use client";

import { useEffect, useState, type FormEvent } from "react";
import { INQUIRY_EMAIL, INQUIRY_API } from "@/lib/analytics";

type Props = {
  /** Short label used as the email subject prefix. */
  subject: string;
  /** Visual surface: main site uses light, CNC page uses dark. */
  theme?: "light" | "dark";
};

export function InquiryForm({ subject, theme = "light" }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // The mailer redirects back to this page after a successful submission.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("inquiry");
    if (!status) return;

    const nextState = status === "sent" ? "sent" : "error";
    queueMicrotask(() => setState(nextState));
    if (status === "sent") {
      const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === "function") {
        gtag("event", "generate_lead", {
          event_category: "inquiry",
          form_location: subject,
        });
      }
    }
    params.delete("inquiry");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (query ? `?${query}` : "") + window.location.hash
    );
  }, [subject]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");

    // HTTPS pages may navigate to HTTP, but fetch/XHR to HTTP is blocked as
    // mixed content. The mailer runs on the user's own server IP.
    const query = new URLSearchParams();
    query.set("name", String(data.get("name") || ""));
    query.set("email", String(data.get("email") || ""));
    query.set("company", String(data.get("company") || ""));
    query.set("quantity", String(data.get("quantity") || ""));
    query.set("message", String(data.get("message") || ""));
    query.set("subject", subject);
    query.set("form_location", subject);
    query.set("source", "contact");

    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- external mail server
    window.location.assign(`${INQUIRY_API}?${query.toString()}`);
  }

  return (
    <form className={`avk-inquiry avk-inquiry--${theme}`} onSubmit={handleSubmit}>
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
