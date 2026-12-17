# Browser QA and Visual Refinement

Compiling is not done. The loop is **implement → run → capture → look → list problems → fix → recapture**, repeated until the visual checklist passes. Each pass gets a section in the QA report.

## 1. Pick the browser tool (in this order, use what exists)

1. **`scripts/qa-capture.mjs` (Playwright)**: scripted, repeatable, multi-viewport, collects console/page errors and failed requests. Needs `playwright` in the project: `npm i -D playwright` (browsers: `npx playwright install chromium` if none are cached).
2. Interactive browser MCP tools, if ToolSearch finds them (Claude in Chrome, the desktop app's built-in browser, or any screenshot tool): good for exploratory clicking and real-GPU rendering.
3. Neither available: run `build` + `tsc --noEmit`, state clearly in the report that **no visual verification was possible**, and ask the user to send screenshots. Do not claim visual QA.

## 2. Running the capture

```bash
npm run dev   # run in background; note the URL
node <skill-dir>/scripts/qa-capture.mjs http://localhost:5173 docs/immersive-3d/qa/pass-1 --stations --scroll
# add --headed for a real-GPU window (better rendering and FPS reality on macOS)
```

The script relies on the QA contract: `window.__sceneReady = true`, `window.__scene` / `window.__camera`, `[data-station]` chips and `[data-hotspot]` buttons (threejs-architecture.md §9). It writes PNGs per viewport (desktop 1440×900, tablet 834×1112, mobile 390×844) and `report.json` (errors, failed requests, WebGL status, ready time, indicative FPS, pointer stress result, keyboard tab order, reduced-motion capture).

**Pointer stress test (desktop, always runs):** screenshots can't show motion bugs, so the script sends about 360 fast, erratic pointer events at the canvas: single-event jumps from edge to edge, a fast drag, then an abrupt exit. It waits 2 s for things to settle, then compares every mesh and instance position with its position before the test. `escaped` counts objects that ended up outside the scene's original bounds (padded by half the scene's size), `NaN` counts non-finite positions, and `cameraFinite` checks the camera. Anything above zero is a bug: fix it with the caps in animation-engineering.md §4b, not by loosening the test. If an object is meant to leave the scene, say so in the QA report. **Read every PNG with the Read tool.** Looking is the point.

Copy the best clean station captures to `public/posters/<id>.webp` for the no-WebGL fallback (convert with `ffmpeg -i in.png -q:v 80 out.webp` or `sips`).

## 3. Visual checklist (each station, each viewport)

**Composition:** hero object right of centre (desktop) / upper half (mobile), not cut off, not covered by panel/sheet/chips; three depth layers visible; no empty dead zones; world edges fade into the background with no visible plane border.
**Art direction:** consistent scale (check against people); bevels visible; materials from the shared set only; one accent colour; nature flat-shaded; no z-fighting, no floating objects, nothing intersecting the ground.
**Lighting:** soft shadows present and grounding objects; no shadow acne or peter-panning; no blown-out whites or grey-washed whites (tone mapping); AO in contact areas (high tier).
**UI:** text readable on panels; panel copy fits without overflow; active chip correct; hotspots on meaningful objects, 2–4 per view, not overlapping; focus ring visible in the keyboard capture.
**Motion (needs a headed run or a short screen recording):** flights smooth, no jumps or near-plane clipping through buildings; ambient movers at believable speeds, facing travel direction; nothing jitters. Look at the `pointer-stress` capture: the scene should look the same as before the test, with nothing scattered or missing.

### "Looks like a demo" red flags: any one means not done

- Untextured untreated boxes as buildings, a single object on an empty plane
- Default grey `MeshStandardMaterial`, default blue/black background, the R3F default camera
- Hard black shadows or no shadows at all
- Text placed directly over 3D without a surface
- OrbitControls free-spin with no limits, or wheel-zoom hijacking the page scroll
- Every object the same size, or random colours
- A loading spinner hiding readable content

## 4. Functional checklist

Nav links and the mobile menu; every CTA destination; each station chip (click + keyboard); each hotspot opens/closes (click, Enter, Escape); drag limits; scroll story (if used) triggers the right stations both directions; forms validate and show states; vertical swipe scrolls the page on mobile; the reduced-motion capture shows the final state without animation; the no-WebGL fallback (test by temporarily forcing `hasWebGL()` false) shows posters + content.

## 5. Technical checklist

`tsc --noEmit` clean · production build passes (record chunk sizes) · `report.json` has zero console errors, page errors and failed requests (or each is explained) · pointer stress: `escaped=0 NaN=0 cameraFinite=true` and no navigation · no WebGL warnings (`GL_INVALID`, context lost) · navigate between stations 20× and confirm no growth in `renderer.info.memory.geometries/textures` (log it in dev) · budgets from performance-optimization.md.

## 6. Refinement priorities

Fix in this order: broken functionality → composition/framing (camera positions) → lighting/shadows → material/colour consistency → missing density or detail on hero objects → UI spacing/typography → motion timing. Re-capture after each batch. Stop when the visual checklist passes on all three viewports, and record what changed between passes.
