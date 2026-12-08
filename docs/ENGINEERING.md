# V0.5 engineering visualization

## Review

Run `npm run dev` and open `/preview/engineering-lab`. Select **Open 3D viewer** to load the model on a supported desktop or tablet. The homepage offers the same viewer in Anatomy of Precision. Its original layered illustration renders first and remains available through **Use static view**. The lab is marked `noindex, nofollow`.

The V0.4 baseline rendered at 1440, 768, and 390 px. The existing stage sequence and layer inspector already supported keyboard selection, with no automated axe violations in the checked homepage states. The approved tool photography, SVG projection and WebP layers were suitable as static references. No approved CAD or independently movable GLB was present.

## Architecture

The Next.js pages and design copy render on the server. The entry control imports the React Three Fiber workbench only after activation. The workbench fetches the local GLB, decodes Meshopt data through Three.js, and prepares separate node positions, materials and selectable edges. The isolated feature lives in `src/features/engineering-experience/`.

- `config.ts` defines node identities, technical descriptions, material presets, camera poses, cycle stages and the homepage narrative.
- `assembly.ts` contains the normalized pose calculations. The scene stores the original GLB node positions and computes every frame from those positions.
- `model.ts` loads the GLB and manages model resources. `scene.tsx` owns the canvas and applies Motion’s interpolated pose through the R3F frame loop. `studio.tsx` builds reflections and a lightweight shadow procedurally.
- `engineering-entry.tsx`, `workbench.tsx` and `viewer-controls.tsx` supply opt-in loading, recovery, accessible controls, descriptions and the optional scroll guide.

## Model and camera preparation

The model is locally authored procedural geometry derived from the conceptual tool used in earlier milestones. It has beveled plates, recessed holes, guide bushes and pillars, socket fasteners, separate core and cavity inserts, a sprue bushing, ejector parts and an illustrative ribbed housing. Blended surface presets change roughness on steel materials. They represent visual finishes. The studio uses directional lights, a procedural room reflection map, a compact generated normal map and a soft projected shadow.

To rebuild the conceptual model from the repository root with Blender 4.3 or later and gltfpack 1.3:

```bash
blender -b --python scripts/build-engineering-model.py -- /tmp/tms-concept-source.glb
npx --yes gltfpack@1.3.0 -i /tmp/tms-concept-source.glb \
  -o public/engineering/tms-concept.glb -c -kn -km -kv -vp 15 -vn 10
npm test
```

For approved CAD, export only publishable geometry. Confirm axis direction and units, preserve the named nodes or update the configuration, and set every pivot in its fitted position. Separate the moving halves, guide components and ejector parts before reducing tessellation. Confirm the exploded offsets and verify material assignment, assembly clearance and annotation placement on the replacement. Keep confidential drawings and source CAD in approved storage.

The orthographic camera starts isometric. Presets cover front, side, top, a core-and-cavity close-up and the full tool. Orbit is bounded in elevation, and zoom buttons constrain scale from 0.70 to 1.40. The wheel stays available to the page. Mode changes preserve orbit direction. Separation and opening extend the framing so the assembly stays visible.

## Animation, fallback and resource management

A single 620 ms Motion interpolation, using V0.4’s easing, drives the assembly and opening poses. The range input applies its target directly. The optional homepage guide uses intersection observers and normal scrolling, with one sticky stage at desktop widths. Manual controls pause the guide. A skip link goes directly to appliance tooling.

The canvas renders on demand and stops submitting scene frames offscreen or while the tab is hidden. Pixel ratio is capped at 1.4. The GLB has six materials and no embedded raster textures. Blueprint edges are computed only when a part requires them. Unmount aborts model loading and releases the GLB geometry, material, line, texture and reflection resources. Model failure and WebGL context loss return the visitor to the static viewer with a retry action.

Phones, low-resource devices, and visitors who request reduced motion use the static view. All component names and explanations are available through native HTML controls. The existing homepage layers provide a non-WebGL assembled and exploded view.

## Technical limits

The geometry and housing are illustrative. The moulding cycle shows relative closure, opening, ejection and part removal. Injection and cooling use explanatory steps. Flow, material grade, shrinkage, pressure, temperature, time and clearance require verified engineering data. The visual geometry has no production tolerances. [Asset manifest](ASSETS.md)

## Verification and measured performance

ESLint, TypeScript, the production build and all three Node tests passed. Chromium verified the interactive lab at 1440 and 768 px and the 390 px static experience. Checks covered the three modes, component selection, keyboard separation, touch activation, camera presets and reset, inactivity offscreen, repeated opening and navigation, the cycle, responsive layout and the homepage scroll guide. Tested failure paths included reduced motion, disabled WebGL, a model HTTP 503 and a simulated lost context, followed by retry. Axe reported zero violations in the checked states. The offline lab exercised live 3D and the mobile fallback with all subordinate network requests blocked.

The homepage figures are medians of three fresh production Chromium navigations per width, using the same local server and without network throttling.

| Initial homepage visit | V0.4 baseline | V0.5 |
|---|---:|---:|
| Desktop LCP | 220 ms | 244 ms |
| Mobile LCP | 156 ms | 148 ms |
| Desktop CLS | 0.0043 | 0.0043 |
| Mobile CLS | 0 | 0 |
| Desktop resource transfer | 561 kB | 565 kB |
| Mobile resource transfer | 492 kB | 497 kB |
| JavaScript transfer at both widths | 152.3 kB | 154.1 kB |

The model was requested only after activation. The lab showed its loading state during throttling at 180 KiB/s and 180 ms latency, then mounted the canvas after about 4.4 seconds. Local unthrottled activation was about 0.9 seconds at both interactive widths. The 892 kB model is below the proposed 5 MB asset budget.

During one assembly transition per viewport, headless SwiftShader submitted roughly 6 FPS at 1440 px and 7 FPS at 768 px. This environment used software WebGL. The proposed 60 FPS desktop target still needs a hardware-accelerated measurement. The observed renderer submitted no additional draws during the sampled idle period offscreen. These are local lab observations. Field LCP, CLS and INP remain unmeasured.
