import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SitePage from "@/app/SitePage";
import { DEFAULT_SITE_CONTENT } from "@/lib/content";
import { HARDWARE_PAGES } from "@/lib/hardware-content";
import "@/app/hardware.css";

export const dynamic = "force-static";
export const dynamicParams = false;

const HARDWARE_META: Record<string, { title: string; description: string }> = {
  "esp32-c5": {
    title: "ESP32-C5 Touch LCD 1.69 — Avokodo",
    description:
      "RISC-V 240 MHz, Wi-Fi 6, BLE 5 and a 1.69-inch touch LCD. Specifications, firmware interface, 20-second video and documentation downloads.",
  },
  onepage: {
    title: "OnePage ESP32-C61 E-ink Reader — Avokodo",
    description:
      "Open-hardware 4.26-inch 800x480 e-ink word player on ESP32-C61, with firmware manual, image and flash configuration downloads.",
  },
  "s3-touch-lcd-154": {
    title: "S3 Touch 1.54 — Avokodo",
    description:
      "A 240x240 IPS colour word player on Waveshare ESP32-S3-Touch-LCD-1.54 with ES8311 audio, Rust/esp-hal firmware and OTA updates.",
  },
  "s3-touch-lcd-185b": {
    title: "S3 Touch 1.85B — Avokodo",
    description:
      "A 360x360 round QSPI IPS touch word player with UK/US/example audio, Rust firmware and direct firmware downloads.",
  },
  firmware: {
    title: "Firmware API — Avokodo",
    description:
      "ESP32-C5 firmware interface: board specifications, on-board buses, toolchain, image layout, flashing, server API and command cheat sheet.",
  },
  note4: {
    title: "NOTE4 E-paper Word Player — Avokodo",
    description:
      "NOTE4 e-paper word player with Rust firmware, three firmware builds, Windows simulator, firmware images and development documentation.",
  },
};

export function generateStaticParams() {
  return Object.keys(HARDWARE_META).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = HARDWARE_META[slug];
  if (!meta) return {};

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/catalog/hardware/${slug}/` },
    openGraph: {
      type: "website",
      url: `/catalog/hardware/${slug}/`,
      locale: "en_US",
      siteName: "Avokodo",
      title: meta.title,
      description: meta.description,
      images: ["/hardware/assets/product-hero.jpg"],
    },
  };
}

export default async function HardwareDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const html = HARDWARE_PAGES[slug];
  if (!html) notFound();

  const label = slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <SitePage
      content={DEFAULT_SITE_CONTENT}
      section="catalog"
      hardwareHtml={html}
      hardwareTitle={label}
    />
  );
}
