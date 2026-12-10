# V0.9 performance report

The before build is the saved V0.8 working tree. Both comparison builds used local Chromium, Node 24, a synthetic HTTPS canonical setting and loopback transport. Each unthrottled row is the median of three loads in fresh browser pages. Lighthouse 12.8.2 measurements are representative simulated mobile runs. Browser CPU scheduling and cache history vary in Cloud.

## Mobile Lighthouse

| Page | Performance | Accessibility and SEO | LCP | Total blocking time | CLS |
| --- | --- | --- | --- | --- | --- |
| Homepage | 93 → 95 | 100 and 100 in both runs | 3.1 s → 2.8 s | 30 ms → 40 ms | 0.025 → 0.025 |
| Mould and die repair | 95 → 97 | 100 and 100 in both runs | 2.8 s → 2.4 s | 40 ms → 30 ms | 0.019 → 0.019 |

The mobile homepage remains above the 2.5 s lab target in the measured run. Field INP, LCP and CLS require real traffic on the approved domain. Review actual CDN delivery, image caching and field metrics after launch.

## Initial asset transfer and rendering

Sizes use decimal kilobytes. Both builds used local subsets and fetched 62.4 kB of WOFF2 resources. Space Grotesk and Manrope use variable browser-selected subsets. IBM Plex Mono loads its Latin stylesheet. No external font request or model download occurred on initial public routes.

| Viewport and route | Total resource transfer | JavaScript transfer | LCP | CLS |
| --- | --- | --- | --- | --- |
| 390 px homepage | 286.6 → 290.8 kB | 160.2 → 164.4 kB | 392 → 180 ms | 0 → 0 |
| 390 px repair | 240.4 → 244.4 kB | 152.4 → 156.3 kB | 204 → 136 ms | 0 → 0 |
| 390 px request quote | 276.0 → 280.3 kB | 200.1 → 204.3 kB | 256 → 156 ms | 0 → 0 |
| 1440 px homepage | 392.7 → 397.0 kB | 160.2 → 164.4 kB | 268 → 204 ms | 0.0043 → 0.0043 |
| 1440 px repair | 258.1 → 262.1 kB | 152.4 → 156.3 kB | 148 → 156 ms | 0.002 → 0.002 |
| 1440 px request quote | 276.0 → 280.3 kB | 200.1 → 204.3 kB | 152 → 152 ms | 0.0148 → 0.0148 |

The recovery and form changes add about 4 kB to initial route JavaScript. The detailed quotation retains React Hook Form and Zod inside its client boundary. The public descriptions and page hierarchy remain server-rendered. Both builds produced about 2.2 MiB of static chunk files on disk, including deferred chunks. The before build's cold compilation logged 3.5 s and the warmed candidate logged 0.2 s. The different build caches make those timings unsuitable as a speed comparison.

On the 390 px homepage, scrolling through the blueprint and Anatomy sections downloaded the six layered image assets at **133.2 kB before and 26.7 kB after**. The responsive variants preserve the layer aspect ratio and full-size source. Image credits, the preload of the hero, and vector line geometry were retained. The original WebP hero is 147.8 kB on disk.

The unthrottled homepage sample measured a 16 ms mobile menu event before and after and 40 → 32 ms on desktop. The sum of initial long-task time above 50 ms was 30 → 0 ms on mobile and 0 → 23 ms on desktop. These are local and narrow diagnostics. CSS transforms and opacity remain in use. The pointer light batches work into animation frames, and scroll reveals and subscriptions clean up on navigation or preference changes. There is no GSAP runtime in this repository.

## Optional engineering experience

Three.js, React Three Fiber, Drei and the full Motion path remain behind viewer activation. The initial page requests neither the model nor the heavy viewer bundles. Activation transferred around 309.7 kB of JavaScript and 383.3 kB for the model over the local HTTP server in both builds. The packed GLB is 892,464 bytes on disk and contains 14 meshes, 19 primitives, 64,916 triangles and six materials. Textures for brushed normal, floor shadow and environment are generated at runtime. Canvas caps device pixel ratio at 1.4 and uses demand-driven rendering with offscreen pausing. Disposal covers scene materials, generated textures, model geometry and listeners.

Three repeated lab entries and returns to the homepage produced zero draws in each offscreen observation window and removed the canvas on return. The final activation samples were 1163, 314 and 246 ms. The final post-GC JavaScript heap samples were about 9.3, 10.0 and 10.4 MB, comparable to the baseline three visits. These measurements do not establish a hardware frame rate, GPU memory footprint or long-session leak bound.

## Enquiry endpoint timings

Nine sequential creations and nine replays used fictional records against isolated loopback PostgreSQL. Median create/replay was 26.5/15.1 ms before and 8.3/4.6 ms in the final observation. The background load differed, so this is an endpoint health sample. The small fixture query plans and production pooling requirements are recorded in [database audit](DATABASE-AUDIT.md).
