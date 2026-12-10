import type { StaticImageData } from "next/image";
import type { ManufacturingStage } from "./home-visuals.ts";

type ReviewedAsset = {
  image: StaticImageData;
  publication: "draft" | "approved";
  rights: string;
};

type ReviewedPhoto = ReviewedAsset & {
  alt: string;
  credit: string;
  position?: string;
};

type BusinessAssets = {
  logo?: ReviewedAsset;
  founder?: ReviewedPhoto;
  workshop?: readonly (ReviewedPhoto & { label: string })[];
  machinery?: readonly (ReviewedPhoto & { label: string })[];
  manufacturing?: Partial<Record<ManufacturingStage, ReviewedPhoto>>;
};

// Add local static imports after approval. Project photos belong to the
// existing customer-authorized project records in editorial.ts.
export const businessAssets: BusinessAssets = {};

export function approvedPhoto(asset?: ReviewedPhoto) {
  if (asset?.publication !== "approved") return;
  const { src, width, height } = asset.image;
  return { src, width, height, alt: asset.alt, credit: asset.credit, position: asset.position };
}
