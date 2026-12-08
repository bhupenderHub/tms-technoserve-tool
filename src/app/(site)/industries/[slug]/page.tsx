import { notFound } from "next/navigation";
import { industryRoutes } from "@/content/routes";
import { industriesContent } from "@/content/industries";
import { IndustryContent } from "@/components/site/industry-content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return industryRoutes.map(({ slug }) => ({ slug }));
}

function findIndustry(slug: string) {
  return industryRoutes.find(industry => industry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { slug } = findIndustry((await params).slug);
  return pageMetadata(`/industries/${slug}`, industriesContent[slug]);
}

export default async function IndustryPage({ params }: Props) {
  return <IndustryContent slug={findIndustry((await params).slug).slug} />;
}
