import type { Metadata } from "next";
import SitePage from "@/app/SitePage";
import { DEFAULT_SITE_CONTENT } from "@/lib/content";
import { HARDWARE_PAGES } from "@/lib/hardware-content";
import "@/app/hardware.css";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Hardware — Avokodo",
  description:
    "AvokodoLab hardware hub: NOTE4, ESP32-C5 Touch LCD, OnePage, S3 Touch 1.54 and S3 Touch 1.85B. Board introductions, firmware interfaces, video and direct downloads.",
  alternates: { canonical: "/catalog/hardware/" },
  openGraph: {
    type: "website",
    url: "/catalog/hardware/",
    locale: "en_US",
    siteName: "Avokodo",
    title: "Hardware — Avokodo",
    description: "Open-source boards, firmware interfaces and downloads from AvokodoLab.",
    images: [{ url: "/hardware/assets/product-hero.jpg", alt: "AvokodoLab hardware" }],
  },
};

export default function HardwareCatalogPage() {
  return (
    <SitePage
      content={DEFAULT_SITE_CONTENT}
      section="catalog"
      hardwareHtml={HARDWARE_PAGES.index}
      hardwareTitle="Hardware hub"
    />
  );
}
