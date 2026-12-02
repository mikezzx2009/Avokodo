/**
 * Google Analytics 4 measurement ID.
 *
 * Leave empty to disable tracking. After you create a GA4 property in
 * Google Analytics, copy the measurement ID (format: G-XXXXXXXXXX) into
 * the constant below and redeploy. No other file needs to change.
 */
export const GA4_MEASUREMENT_ID = "";

/** Form recipient — all inquiries are delivered to this inbox. */
export const INQUIRY_EMAIL = "lubroky@avokodotech.com";

/** Self-hosted mailer endpoint (Gmail SMTP backend). */
export const INQUIRY_API =
  "https://avokodo-hardware-catalog.app.workbuddy.host/inquiry?sharecode=N3HUK3PQ3W";
