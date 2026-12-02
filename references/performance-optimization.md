# Performance Engineering

## 1. Budgets (measure in QA; report actuals)

| Metric | High tier (desktop) | Low tier (mobile) |
|---|---|---|
| Draw calls per frame (`gl.info.render.calls`) | ≤ 200 | ≤ 80 |
| Triangles per frame (`gl.info.render.triangles`) | ≤ 600k | ≤ 150k |
| Total GLB + textures | ≤ 8 MB | ≤ 3 MB |
| Initial JS (gzip, without three chunk) | ≤ 200 KB | same |
| Three/R3F chunk (lazy) | ≤ 350 KB gzip | same |
| Frame rate on a mid laptop / mid phone (real GPU) | 60 fps | ≥ 30 fps, stable |
| LCP (DOM headline) | ≤ 2.5 s | ≤ 2.5 s |

Headless FPS is only indicative. Check the `webgl` renderer string in `report.json`: `SwiftShader`/`llvmpipe` means software rendering (FPS is meaningless). A real GPU string (e.g. headless Chromium on macOS reports `ANGLE Metal Renderer: Apple M…`) means GPU rendering, but on a dev machine that's much faster than a mid-range phone. Report numbers with the renderer string attached.

Reference point from the skill's test harness (Vite 8, three 0.187): initial chunk 70 KB gzip, lazy 3D chunk 318 KB gzip. A 3D chunk far above that means an unnecessary import (e.g. all of drei pulled in by a barrel re-export); an initial chunk containing three means a DOM file imports it.

## 2. Quality tiers

```ts
// world/quality.ts
export function initialTier(): Tier {
  const coarse = matchMedia('(pointer: coarse)').matches
  const mem = (navigator as any).deviceMemory ?? 8
  if (coarse || mem <= 4 || innerWidth < 768) return 'low'
  return navigator.hardwareConcurrency <= 4 ? 'medium' : 'high'
}
```

| Setting | high | medium | low |
|---|---|---|---|
| DPR | [1, 2] | [1, 1.5] | [1, 1.25] |
| Shadows | 2048 map, soft | 1024 | off → `ContactShadows` baked once (`frames={1}`) under hero objects |
| Postprocessing | N8AO + TiltShift2 + SMAA | SMAA only | none (MSAA via `antialias: true`) |
| Scatter density (trees, people, pallets) | 100% | 60% | 30% |
| Ambient movers | all | half | hero ones only |
| Context districts outside the active station | visible | visible | hidden (`visible=false`) |

`PerformanceMonitor` steps down at runtime. Never step up mid-session (it causes flicker); a reload may re-evaluate.

## 3. Techniques checklist

- [ ] Instancing for every repeated prop (≥10 copies); shared geometries and materials at module level
- [ ] Static, never-moving meshes in one district merged (`BufferGeometryUtils.mergeGeometries`) when draw calls exceed budget
- [ ] `castShadow` only on objects that are big enough to matter; `receiveShadow` on ground and large roofs only
- [ ] Shadow camera bounds fitted to the active district (move/resize on station change)
- [ ] Districts far from the active station: hidden on low tier; lazy-mount heavy districts on first visit (`Suspense` per district)
- [ ] GLBs meshopt-compressed, textures WebP/KTX2 ≤ 2048², `useGLTF.preload` for the next station
- [ ] Canvas `frameloop='never'` when offscreen (IntersectionObserver) or the tab is hidden (`visibilitychange`)
- [ ] No React state updates per frame; `useFrame` mutates refs only; store selectors are narrow
- [ ] Three.js code-split (`React.lazy`) so DOM content paints before WebGL loads
- [ ] Fonts self-hosted, `font-display: swap`; preload only the headline weight
- [ ] Textures/render targets created imperatively are disposed on unmount

## 4. Measuring

In dev, add a temporary `r3f-perf` or log `gl.info.render` once per second from `useFrame`. Remove it before delivery. Run `vite build` (or `next build`) and record chunk sizes from the build output in the QA report.
