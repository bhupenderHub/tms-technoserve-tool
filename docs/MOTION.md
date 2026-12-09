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

## V0.7D audit and refinement

Baseline production Chromium captures covered all 16 public routes at desktop, tablet and mobile sizes. The approved hero image and navy-to-paper palette provided a strong starting point. The services and industry cards used similar framing without clarifying where customers could go next. The original workflow compressed machining and tool development into a strip of small images. The navigation and form had visible static states, with limited feedback during opening and sending. The blueprint and optional 3D lab already supported stateful controls and localized movement.

| Area | V0.7D treatment | Accessibility and performance |
|---|---|---|
| Hero | Layered typography with clipped line boxes, the existing directional steel sweep and pointer-responsive illumination | Text and actions are available immediately. The light uses a single scheduled frame on pointer movement, clears on leave and media changes, and only runs for a fine pointer at desktop widths. |
| Navigation | Sticky desktop header, a scroll-linked header tint, animated indicators and disclosure entrance and exit | Mobile retains its compact disclosure. A closed desktop panel becomes inert at once, so its links leave the focus order during the visual exit. |
| Services and industry catalogue | Numbered and differently framed service choices, directional CTA fill, image edge highlights, shallow image scale and direct industry links | Hover effects add emphasis to images. Focus, touch and static render retain the same content and links. |
| Blueprint and 3D | Existing mechanical clips with distinct easing, and a normalized SVG annotation stroke for the selected state | The existing Motion-driven WebGL scene and camera controls retain their own animation lifecycle. Geometry, labels and measurements are conceptual. |
| Manufacturing | Six indexed steps with a desktop sticky heading, scroll-linked stage markers and a compact mobile sequence | Scroll timelines are progressive CSS. Each image and description remains available in document order. |
| Capabilities and materials | Existing image switcher, native material disclosures on the homepage and a row emphasis in the material table | Native disclosure semantics and keyboard controls work without JavaScript. In-house and partner lists remain separately labelled. |
| Route headings and forms | Short heading entrance, visible field focus, pending button indicator and differentiated status accents | Browser navigation, form fields, API calls, validation and feedback announcements remain connected to the existing implementation. |
| Interaction lab | Buttons, line entrances, image perspective and clipping, a metallic sweep, real navigation, blueprint annotations and scroll markers | Development only with noindex. Production returns 404. |

Shared motion tokens are applied to the document by `src/app/layout.tsx` using `src/lib/home-motion.ts`. Fast, standard, editorial, mechanical, cinematic and light durations are 160, 260, 420, 620, 720 and 1,120 ms with a 65 ms stagger. The stylesheet separates image, type and mechanical easing. CSS handles interaction feedback and native scroll-linked effects. Motion Mini still owns the existing intersection reveals, and the separate 3D feature retains its own Motion timeline. CSS image feedback uses the individual `scale` property, separate from the Motion reveal’s `transform`. Reduced-motion preferences bypass entrances and scroll effects. There is no new animation dependency or full-page route overlay.

### Implementation inventory

- Shared presentation and tokens live in `src/app/editorial-motion.css`, `src/app/home.css`, `src/app/home-motion.css`, `src/app/layout.tsx`, `src/app/page.tsx` and `src/lib/home-motion.ts`.
- Updated components include `HomeHero`, `ServicesSection`, `IndustriesSection`, `ApplianceSection`, `ManufacturingStory`, `HomeMotion`, `Masterpiece`, `BlueprintSequence`, `MaterialsSection`, `SiteNavigation`, `QuotationForm` and `DetailedQuotationForm`.
- The manufacturing steps reuse the typed home visual data and existing imagery. The lab reuses the shared navigation, blueprint and manufacturing components. Run `npm run dev` and open `/preview/interaction-lab`.
- After starting the production build on port 3001 and development on port 3002, run `TEST_DEV_SITE_URL=http://127.0.0.1:3002 node tests/motion-browser.mjs`. Set `SCREENSHOT_DIR` to capture the focused examples.

### Local performance comparison

Three cold Chromium visits per viewport to the local production builds. Transfer is the sum of network resources fetched during startup. LCP is the median in milliseconds. These figures describe the test machine and do not establish real-user Core Web Vitals.

| Measurement | Desktop before | Desktop after | Mobile before | Mobile after |
|---|---:|---:|---:|---:|
| LCP | 188 ms | 192 ms | 144 ms | 148 ms |
| CLS | 0.0043 | 0.0043 | 0 | 0 |
| Initial JavaScript transfer | 157.3 kB | 158.4 kB | 157.3 kB | 158.4 kB |
| Initial total resource transfer | 563.5 kB | 567.9 kB | 495.3 kB | 499.7 kB |

The measurements show about 1.0 kB of extra initial JavaScript and 4.5 kB of extra initial transfer. The same hero and service imagery loaded in both builds, and the GLB remained opt-in. Lighthouse, Firefox and WebKit executables were unavailable. Chromium supplied the lab measurements and browser coverage. Hardware WebGL performance and real-user responsiveness remain unverified.
