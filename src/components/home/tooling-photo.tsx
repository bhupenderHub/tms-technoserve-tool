import Image from "next/image";
import type { ToolingPhoto as Photo } from "@/content/home-visuals";

export function ToolingPhoto({ photo, reveal, sizes = "(max-width: 690px) 90vw, (max-width: 1200px) 48vw, 620px" }: { photo: Photo; reveal?: boolean; sizes?: string }) {
  return (
    <div className="home-photo-frame" data-framing={photo.framing}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        data-reveal={reveal ? "photo" : undefined}
        sizes={sizes}
      />
    </div>
  );
}
