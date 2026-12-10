import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewHeader } from "@/components/preview/preview-header";
import { HeroPrototype } from "@/components/preview/hero-prototype";
import { heroPreviews } from "@/content/hero-previews";
import { isPublicDeployment } from "@/lib/search-settings";
import "./preview.css";

type PreviewPageProps = { params: Promise<{ concept: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  if (isPublicDeployment()) return [];
  return heroPreviews.map(({ slug }) => ({ concept: slug }));
}

export async function generateMetadata({ params }: PreviewPageProps): Promise<Metadata> {
  const { concept } = await params;
  const preview = isPublicDeployment() ? undefined : heroPreviews.find(({ slug }) => slug === concept);
  if (!preview) return notFound();

  return {
    title: preview.title,
    description: preview.description,
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { concept } = await params;
  const preview = isPublicDeployment() ? undefined : heroPreviews.find(({ slug }) => slug === concept);
  if (!preview) return notFound();

  return (
    <div className={`hero-preview ${preview.slug}`}>
      <PreviewHeader current={preview.slug} />
      <HeroPrototype preview={preview} />
    </div>
  );
}
