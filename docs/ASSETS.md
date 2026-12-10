# Website asset manifest

The workspace did not contain approved TMS workshop photos, project photos, drawings or CAD. Every tooling or workshop image on the public website carries a visible conceptual credit. The repair section illustrates an inspection workflow. Customer projects and repair comparisons await verified assets.

| File | Section and route usage | Source and licensing | Asset status | Before launch |
|---|---|---|---|---|
| `public/preview/masterpiece.webp` | Cinematic homepage hero, services hero and Masterpiece prototype | Generated with OpenAI ImageGen for V0.2. No third-party stock asset used. | Conceptual injection mould | Replace with an approved three-quarter photo of a TMS tool or retain with the conceptual credit after owner approval. |
| `public/preview/steel.webp` | Appliance specialization, industry and appliance heroes, manufacturing hero, finished-tool and component stages, and Steel to Product prototype | Generated with OpenAI ImageGen for V0.2. No third-party stock asset used. | Conceptual mould and appliance housing | Replace with approved photographs of a real mould and its matching component or retain with the conceptual credit after owner approval. |
| `public/preview/anatomy-clamp.webp` | Anatomy section and prototype, fixed clamping plate | Project-authored procedural Blender render. No imported mesh or stock texture. | Conceptual geometry | May remain as a teaching visual with the credit. Use approved CAD with named parts for a specific TMS assembly. |
| `public/preview/anatomy-cavity.webp` | Anatomy section and prototype, cavity insert | Project-authored procedural Blender render. | Conceptual geometry | Same as clamping plate. |
| `public/preview/anatomy-core.webp` | Anatomy section and prototype, core and guide pillars | Project-authored procedural Blender render. | Conceptual geometry | Same as clamping plate. |
| `public/preview/anatomy-ejectors.webp` | Anatomy section and prototype, ejector mechanism | Project-authored procedural Blender render. | Conceptual geometry | Same as clamping plate. |
| `public/preview/anatomy-base.webp` | Anatomy section and prototype, moving clamping plate | Project-authored procedural Blender render. | Conceptual geometry | Same as clamping plate. |
| `public/home/toolroom.webp` | Workshop gallery, About and Capabilities heroes and mould development stage | Generated with OpenAI ImageGen for V0.3. No third-party stock asset used. | Conceptual workshop | Replace with an approved photo of the TMS toolroom before depicting the actual facility. |
| `public/home/tool-inspection.webp` | Workshop gallery, repair service and repair assessment | Generated with OpenAI ImageGen for V0.3. No third-party stock asset used. | Conceptual inspection | Replace with an approved repair inspection photo before depicting actual work. Publish before-and-after comparisons only with verified evidence and permission. |
| `public/home/motion/service-mould.webp` | New mould service image | Compressed cavity crop of `public/preview/steel.webp`. Same source terms. | Conceptual mould detail | Refresh with its source image. |
| `public/home/motion/service-inspection.webp` | Mould repair service image | Compressed inspection crop of `public/home/tool-inspection.webp`. Same source terms. | Conceptual inspection detail | Refresh with its source image. |
| `public/home/motion/blueprint-lines.svg` | Blueprint and geometry stages | Visible-edge projection from the project-authored procedural Blender model. No imported mesh or stock art. | Conceptual linework | May remain for illustration. Replace alongside the metal layer when using approved TMS CAD. |
| `public/home/motion/blueprint-metal.webp` | Steel reveal, assembly and annotation stages and appliance engineering detail | Project-authored Blender render from the same assembled geometry and camera as the SVG. | Conceptual metallic render | Replace alongside the linework for a specific TMS tool. Reproject the annotation anchors against the approved model. |
| `public/home/motion/steel-stock.webp` | Tool steel stock stage | Project-authored procedural Blender render. No imported mesh or stock art. | Conceptual steel blank | May remain as a credited illustration. Use approved source photography for a documented production sequence. |
| `public/engineering/tms-concept.glb` | Engineering Lab and optional homepage viewer | Project-authored Blender geometry, derived from the earlier conceptual tool. Compressed with gltfpack. No external mesh, texture or licence used. | Conceptual assembly with independently named parts | Use approved publishable CAD and validate all component relationships before representing a specific TMS mould. |
| `src/app/preview/icon.svg` | Site and prototype browser icon | Drawn for this project using TMS initials. | Temporary text mark | Replace alongside the site wordmark when the official logo is approved. |

Space Grotesk, Manrope and IBM Plex Mono are self-hosted through their Fontsource packages under SIL Open Font License 1.1. License notices ship in the corresponding packages.

## Engineering model

The GLB is 892,464 bytes and contains 14 meshes, 64,916 triangles, 19 glTF primitives and six PBR materials. It has no embedded image textures or animation tracks. The viewer generates a 128 × 16 brushed normal texture, a 64 × 64 shadow texture and a room reflection map at runtime. The Blender source belongs to the project and is included for regeneration. Release approval depends on the site's asset and publication review.

Movable nodes are `FixedClamp`, `LocatingRing`, `SprueBushing`, `CavityPlate`, `CavityInsert`, `GuideBushes`, `CorePlate`, `CoreInsert`, `GuidePillars`, `EjectorPlate`, `EjectorPins`, `SpacerBlocks`, `MovingClamp` and `PlasticHousing`. [Model preparation](ENGINEERING.md)

## V0.6 industry illustrations

All five files are 1200 × 800 WebP. OpenAI ImageGen produced the illustrative objects for this project. No third-party stock, customer materials or product branding were used. Each figure carries a visible AI-generated credit and describes the depicted components in its alt text.

| File | Subject and route | Replacement |
|---|---|---|
| `public/industries/household.webp` | Generic lids and closures, industry overview and household | Approved, publishable kitchenware components with matching tooling where available |
| `public/industries/toys.webp` | Generic toy shells and moulded details, industry overview and toys | Approved component and evidence supporting the application |
| `public/industries/medical.webp` | Generic equipment enclosures, industry overview and medical | Approved project photography within a confirmed application scope |
| `public/industries/automotive.webp` | Generic trim and covers, industry overview and automotive | Approved, non-safety-critical project photography with permission |
| `public/industries/custom.webp` | Generic industrial mounts, covers and enclosures, industry overview and custom components | Approved photograph of a part and its tool |

## V0.7D manufacturing chapter

The chapter reuses six views from the existing conceptual assets. The stages use `steel-stock.webp`, `toolroom.webp`, `blueprint-metal.webp`, `tool-inspection.webp`, and the two crops of `steel.webp`. The crops connect the finished mould to its illustrative housing. Credits identify the sequence as conceptual. The figure describes how the tooling shapes a component.

## V0.8 search and sharing assets

- `public/brand/tms-mark.svg` reuses the original copper TMS mark. `tms-apple-touch.png` is a raster export of the same vector.
- `public/brand/*-share.jpg` are 1200 × 630 branded cards made with previously approved conceptual mould, tool inspection and appliance assets. Each card visibly identifies the engineering illustration as conceptual. The source layout is `scripts/build-social-cards.py`.

## V1.0 approved company asset slots

The public typography, credited engineering images and existing wordmark serve as the soft-launch assets. Approved local image slots accommodate the official logo, founder portrait, workshop and machinery views and manufacturing stages. Customer project assets continue through the separate approval gate. [Replacement guide](ASSET-REPLACEMENT-GUIDE.md)
