# Architecture Plan: {{Product}}

## 1. Stack
| Concern | Choice | Version | Why (if not the skill default) |
|---|---|---|---|
| Framework | | | |
| 3D | three + @react-three/fiber + drei | | |
| Post | @react-three/postprocessing | | |
| State | zustand | | |
| Motion | gsap + @gsap/react, motion | | |
| Scroll | lenis / native | | |
| Styling | tailwind / existing | | |
| QA | playwright (dev) | | |
Existing project constraints respected: {{…}}

## 2. Module map
{{folder tree from threejs-architecture.md §2, adapted}}

## 3. Data flow
`stations.ts` → store (`station`, `hotspot`, `tier`, `ready`) → CameraRig / Hotspots / InfoPanel / StationNav / ScrollTriggers. Input sources that call `go()`: chips, keyboard, scroll triggers, swipe, hotspot links.

## 4. Districts and props
| District component | Props used | Instanced sets | Est. draw calls | Est. tris |
|---|---|---|---|---|

## 5. Quality tiers
{{table from performance-optimization.md §2 with any changes}}

## 6. Loading strategy
Initial DOM → lazy 3D chunk → per-district Suspense → preload next station's assets. Poster fallbacks: `public/posters/*.webp`.

## 7. QA contract
`window.__sceneReady`, `window.__scene`, `window.__camera`, `[data-station]`, `[data-hotspot]`: implemented in {{files}}.

## 8. Risks
| Risk | Mitigation |
|---|---|

## 9. Build order
1. Shell: tokens, NavBar, InfoPanel, StationNav, store, stations config, Canvas + lights + ground + CameraRig
2. Vertical slice: station 1 at final quality → QA pass → **Gate B**
3. Remaining districts → hotspots → ambient life → scroll story → sections → fallback/posters → QA loop
