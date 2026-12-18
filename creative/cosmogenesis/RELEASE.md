# Cosmogenesis production release

The native profile uses a looping animated WebP opening and four vector plates generated from original, deterministic geometry. The animated opener has a still-image fallback for reduced motion. The profile text and source links remain accessible alongside the artwork.

GitHub Pages serves the interactive exhibition from `docs/index.html`. Singularity, Genesis, and Matter share a seeded particle buffer. The same buffer moves into a constellation, perspective-projected orbital systems, data mapping, and the final horizon. Major titles retain real headings and expose separate visual letter spans. The spans fall individually as their chapter enters the viewport. Fast scrolling and reduced motion settle typography early.

The render loop uses one requestAnimationFrame scheduler, batches particle draws by material, stops work in hidden tabs, and reduces its point budget after sustained slow local draw samples. Orbital depth is projected from 3D coordinates onto Canvas. The production deployment uses the browser renderer; no Unreal render is claimed.

Run `node scripts/render-cosmogenesis.cjs` to recreate the native plates. The existing scheduled and manual GitHub refresh calls the same script with `--data-only`. The companion site loads the latest saved public contribution snapshot and includes a bundled validated snapshot as its fallback.

The [creative review](REVIEW.md) documents the original artwork, material intent, and approval artifacts.

## Black hole motion

The new native cover combines original generated key art with independently moving plasma highlights and fine particle trails. Run `python creative/cosmogenesis/render-black-hole.py` with Pillow, NumPy, and Windows system fonts to recreate the still and loop. The website draws a separate layered evening-sky illustration at runtime. It uses a tilted orbit, a dark shadow occluder, and differential angular speeds. These are artistic effects. Unreal was available locally; this release uses generated key art and a procedural browser renderer.

The native cover samples the title glyph mask. Particles travel from the illuminated disk into each glyph, and only then does the solid name appear. The companion site shares a parallax field between chapters, eases particle positions on chapter changes, and renders a slow rotating horizon on a tilted plane. The pause control and reduced-motion setting stop ongoing orbit animations.
