import Link from "next/link";
import { heroPreviews, type HeroPreview } from "@/content/hero-previews";
import { Wordmark } from "@/components/layout/wordmark";

export function PreviewHeader({ current }: { current: HeroPreview["slug"] }) {
  return (
    <header className="preview-header">
      <div className="preview-shell preview-header-inner">
        <Wordmark />
        <nav aria-label="Compare hero concepts">
          {heroPreviews.map(({ slug, navLabel }) => (
            <Link key={slug} href={`/preview/${slug}`} aria-current={slug === current ? "page" : undefined}>
              {navLabel}
            </Link>
          ))}
        </nav>
        <p className="preview-location">Nangloi, Delhi</p>
      </div>
    </header>
  );
}
