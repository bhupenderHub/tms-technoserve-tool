# V0.4 motion inventory

## Baseline audit

The V0.3 homepage used a single translation for the hero copy, a stable press-tool photograph, and a responsive title and CTA stack on mobile. Anatomy already had working assembly controls. The service blocks relied on text alone, the toolroom had one fixed view, and the appliance image paired the mould and part without showing the machining stages between them. The V0.4 work builds on those compositions. Full-page and hero screenshots were captured at 1440, 768, and 390 px before implementation.

## Motion system

`src/lib/home-motion.ts` defines the shared response, entrance, and scene durations at 180, 420, and 620 ms. The hero highlight runs once for 1,120 ms. Coordinated entrances use a 65 ms stagger and the cubic Bézier curve `(.22, .76, .25, 1)`.

`src/app/home-motion.css` handles CSS transitions and native scroll timelines. `src/components/home/home-motion.tsx` observes the entrance groups and loads Motion Mini when the first group enters view. Each group plays once. Changing the media preference or unmounting the component disconnects the observer, invalidates any pending import callback, and cancels active animations. A finished reveal removes its temporary inline transform.

| Area | Implementation | Reduced-motion and mobile behavior |
|---|---|---|
| Hero typography | Four ordered groups translate by less than 8 px. Copy and links are present at first paint. | Phones and reduced-motion viewers receive the settled layout. |
| Hero metal and annotations | A single, low-opacity light sweep crosses the tool. The annotation leaders draw toward the labeled features. Supported desktop browsers translate the image up to 12 px over the first 660 px of natural scroll. | Desktop depth requires native timeline support and a viewport of at least 64 rem. Lighting and leader animation require 48 rem and normal motion preference. |
| Scroll progress | A two-pixel copper rule scales along the native root scroll timeline. | Hidden without timeline support, on phones and in reduced-motion mode. |
| Services and repair | An intersection-triggered, one-time image transform settles a 4% zoom. The two service images are cropped and compressed separately from the full-size visual assets used farther down the page. | Images render at their final scale without Motion, below 48 rem, and with reduced motion. |
| Blueprint to steel | Five pressed-state buttons select Blueprint, Geometry, Surface, Assembly, and Annotations. A shared orthographic projection aligns the SVG linework with the WebP. Complementary clips advance the steel reveal. Centre and parting lines locate geometry, and leaders point to the locating ring and moving clamping plate. | The initial split view and its caption render as static markup. Phone transitions use 180 ms. Reduced-motion mode applies every state instantly. |
| Anatomy of Precision | The existing five layers translate in depth order on assembly. Selecting a component reopens the assembly, highlights that layer and dims the others. A live status identifies the selected component or view. | User-initiated assembly uses 400 ms on phones and changes instantly with reduced motion. The typed assembly supplies image dimensions, layer paths and travel distances for later model work. |
| Appliance manufacturing sequence | A rule draws across the four-stage sequence from stock to development, tool and corresponding moulded component. The completed mould and plastic component use cuts from the same existing image. | The four panels stay visible, changing from a row to a two-by-two grid on phones. |
| Workshop gallery | Two buttons swap credited photographs in the same aspect ratio. A short zoom and opacity entrance distinguishes changes of view. | The button-driven gallery remains usable with an instant image change in reduced-motion mode. |
| Founder and materials | A one-time rule draws below the founder experience. Material rows use a subdued hover change with unchanged copy and dimensions. | The experience displays its documented value from first paint. The rule is static for mobile and reduced motion. |
| Navigation, FAQ, CTA and footer | Section anchors preserve browser navigation. Links underline, CTA arrows move on focus or hover, and the mobile menu has a brief opening transition. Native FAQ controls rotate the second stroke of the plus sign. | Keyboard and touch controls use the same destinations. Reduced motion removes the transitions and keeps the native focus and disclosure states. |

## Performance observations

Three fresh Chromium navigations per viewport used the production server on the same Cloud machine, with no artificial network or CPU throttling. Values below are medians. Initial transfer covers resources fetched during the measured initial load, including nearby lazy images Chromium chose to fetch. These are local lab measurements. Field LCP, CLS and INP require real-user data.

| Initial visit | V0.3 | V0.4 |
|---|---:|---:|
| Desktop LCP | 228 ms | 272 ms |
| Desktop CLS | 0.0088 | 0.0043 |
| Desktop resource transfer | 460 kB | 561 kB |
| Mobile LCP | 160 ms | 172 ms |
| Mobile CLS | 0 | 0 |
| Mobile resource transfer | 377 kB | 492 kB |
| Initial JavaScript transfer at both widths | 150 kB | 152 kB |

The near-viewport service crops reduced the intermediate V0.4 transfer by about 185 kB on each measured viewport. Motion Mini loads after an eligible entrance enters view. The hero remains preloaded, and the rest of the images use native lazy loading with reserved layouts.

## Visual limits

The linework and metallic layer use one conceptual model. The annotated view has no production dimensions. The manufacturing strip is an explanatory sequence built from labeled conceptual imagery. The asset manifest lists which assets need owner approval or replacement. Actual repair comparisons require matching verified evidence. [Asset manifest](ASSETS.md)
