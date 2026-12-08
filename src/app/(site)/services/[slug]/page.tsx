import { notFound } from "next/navigation";
import { serviceRoutes, type ServiceKind } from "@/content/routes";
import { servicePages } from "@/content/services";
import { ServiceContent } from "@/components/site/service-content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.values(serviceRoutes).map(({ slug }) => ({ slug }));
}

function findService(slug: string) {
  const kinds = Object.keys(serviceRoutes) as ServiceKind[];
  return kinds.find(kind => serviceRoutes[kind].slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const kind = findService((await params).slug);
  return pageMetadata(serviceRoutes[kind].href, servicePages[kind]);
}

export default async function ServicePage({ params }: Props) {
  return <ServiceContent kind={findService((await params).slug)} />;
}
