# Architect × Monolith

The profile opens with theme-aware animated WebP cinematics and uses SVG plates for the architectural studies. The README provides still alternatives for reduced motion. The browser exhibition links entrance and exit effects directly to scroll position while captions stay readable. The Pages exhibition projects the same original geometry with moveable cameras and scroll-linked transitions. The public contribution calendar drives an architectural city. An empty plot represents zero contributions. The three populated bands are 1–3, 4–9, and 10 or more contributions.

## Reproduce

Run these commands from the repository root.

- `node scripts/render-monolith.cjs` renders both themes and the hosted exhibition.
- `node scripts/export-monolith-models.cjs` exports the [monolith](../../assets/models/monolith.glb) and [machinery](../../assets/models/machinery.glb) models.
- `node scripts/render-monolith.cjs --city-only` regenerates the Observatory from the validated public snapshot. The existing scheduled and manual refresh runs call this command.
- `python -B -m unittest discover -s tests -v` runs the profile data tests.

The [editable geometry](geometry.js) defines the components, positions, materials, and camera projection. The GLB files are stylized, editable massing models with PBR material properties. The separate [material studies](REVIEW.md) were created during visual approval with OpenAI's built-in image tool. They serve as artistic direction and are separate from the SVG and interactive production geometry.

Unreal Engine 5.8.4 was discovered locally. The isolated editor commandlet attempt did not produce a verified map. The released visuals are the reproducible vector projections and GLB assets. No Unreal render is claimed.

## Project evidence

The machinery represents the experimental [Unreal Codex Bridge](https://github.com/abhishekbruno/unreal-codex-bridge). The documented path uses Codex, loopback HTTP/SSE, Unreal's native MCP plugin, and editor toolsets. The lifecycle and identity layer guards editor operations. See the [bridge architecture](https://github.com/abhishekbruno/unreal-codex-bridge/blob/main/docs/architecture.md) for the component boundaries.

The Foundation presents three sourced engineering tracks. Professional milestone dates require evidence beyond repository creation records.

## Cinematic layer

The original photographic-style material studies and machinery plate were composed with camera passes, animated inspection marks, and typed title reveals. Render them with `python creative/monolith/cinematic.py` on Windows with Pillow, NumPy, and the system fonts, then rerun the Node generator. These are layered conceptual cinematics. The editable engineering models and interactive diagrams are maintained separately.
