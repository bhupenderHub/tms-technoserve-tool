import Image from "next/image";
import type { ToolingPhoto as Photo } from "@/content/home-visuals";

export function ToolingPhoto({ photo, reveal }: { photo: Photo; reveal?: boolean }) {
  return (
    <div className="home-photo-frame" data-framing={photo.framing}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        data-reveal={reveal ? "photo" : undefined}
        unoptimized
      />
    </div>
  );
}
