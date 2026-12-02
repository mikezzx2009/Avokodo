import type { Metadata } from "next";
import Script from "next/script";
import { GA4_MEASUREMENT_ID } from "@/lib/analytics";
import "./globals.css";
import "./site.css";
import "./catalog-shop.css";
import "./robotic-arms.css";
import "./process.css";

const title = "Avokodo — Product design, prototyping & manufacturing";
const description =
  "Avokodo turns physical product ideas into manufacturing-ready designs, prototypes, tooling, and production support.";
const siteUrl = "https://www.avokodotech.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_US",
    siteName: "Avokodo",
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1733,
        height: 908,
        alt: "Avokodo — Product design to manufacturing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {GA4_MEASUREMENT_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA4_MEASUREMENT_ID}');`}
            </Script>
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
