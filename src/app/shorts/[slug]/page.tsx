import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHORT_LABS } from "@/lib/shortsData";
import { ShortLabView } from "@/components/shorts/ShortLabView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(SHORT_LABS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const meta = SHORT_LABS[slug];
  if (!meta) return { title: "Lab Not Found" };
  return {
    title: meta.title,
    description: meta.subtitle,
  };
}

export default async function ShortCompanionPage({ params }: PageProps) {
  const { slug } = await params;
  const meta = SHORT_LABS[slug];
  if (!meta) {
    notFound();
  }
  return <ShortLabView meta={meta} />;
}
