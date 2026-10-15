import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SitePage from "@/app/SitePage";
import { DEFAULT_SITE_CONTENT } from "@/lib/content";
import { ROBOT_PROJECTS, getRobotProject } from "@/lib/robotic-arms";

export const dynamic = "force-static";
export const dynamicParams = false;

type ProjectPageProps = {
  params: Promise<{ slug: string; project: string }>;
};

export function generateStaticParams() {
  return ROBOT_PROJECTS.map((project) => ({
    slug: "robotic-arms",
    project: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug, project: projectSlug } = await params;
  const project = slug === "robotic-arms" ? getRobotProject(projectSlug) : undefined;
  if (!project) return {};
  const title = `${project.title} — Robotic Arms — Avokodo`;
  const url = `/catalog/robotic-arms/${project.slug}/`;
  const image = `https://www.avokodotech.com${project.cover}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: "Avokodo",
      locale: "en_US",
      title,
      description: project.summary,
      images: [{ url: image, alt: project.renders[0].alt }],
    },
    twitter: { card: "summary_large_image", title, description: project.summary, images: [image] },
  };
}

export default async function RoboticArmProjectPage({ params }: ProjectPageProps) {
  const { slug, project: projectSlug } = await params;
  const project = slug === "robotic-arms" ? getRobotProject(projectSlug) : undefined;
  if (!project) notFound();
  return <SitePage content={DEFAULT_SITE_CONTENT} section="catalog" robotProject={project} />;
}
