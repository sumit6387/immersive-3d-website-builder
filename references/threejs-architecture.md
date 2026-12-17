# Phase 5: Three.js / R3F Architecture

Snippets were compiled (`tsc --strict`), built and rendered in a headless browser with three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7, React 19.3, zustand 5 and Vite 8 (Dec 2026). **Check the installed versions' type definitions before relying on any prop or method shown here.**

## 1. Principles

- **One config drives everything.** `stations.ts` is the single source of truth for camera framings, hotspots, panel copy and nav chips. UI, scene, scroll and QA all read it.
- **One store bridges DOM and Canvas.** zustand holds `station`, `hotspot`, `tier`, `ready`. DOM UI and 3D components subscribe with selectors. No prop drilling across the Canvas boundary.
- **Scene code never renders DOM text content; UI code never touches three objects.** The single bridge is `HotspotProjector`, which writes screen positions onto DOM hotspot buttons (§7).
- **DOM files must not import `three` or `@react-three/*`.** One stray import in a UI file pulls ~1 MB of three.js into the initial bundle and defeats the lazy 3D chunk.
- **One component per district**, and one per reusable prop (Truck, Tree, Rack). No 1,000-line `World.tsx`.

## 2. Folder structure

```
src/
  world/
    stations.ts            # config: ids, labels, icons, camera framings, hotspots, copy
    store.ts               # zustand store
    quality.ts             # tier detection + per-tier settings
  scene/
    Experience.tsx         # <Canvas> + providers, the only file that knows about Canvas setup
    Lighting.tsx
    Effects.tsx            # postprocessing (tier-gated)
    CameraRig.tsx          # flights between station framings
    HotspotProjector.tsx   # positions the DOM hotspot buttons each frame
    ReadySignal.tsx        # sets window.__sceneReady for QA
    districts/             # one file per district: Depot.tsx, Port.tsx …
    props/                 # Truck.tsx, Tree.tsx, Person.tsx, Container.tsx … (+ instanced variants)
    materials.ts           # shared materials by role
    motion/                # Mover (path follower), useReducedMotion …
  ui/
    NavBar.tsx  InfoPanel.tsx  StationNav.tsx  HotspotLayer.tsx  HotspotPanel.tsx  Fallback.tsx  Loader.tsx
  sections/                # conventional page sections (features, pricing, FAQ, contact …)
  App.tsx
public/models/ public/posters/   # GLBs; fallback posters (one per station, captured in QA)
```

## 3. Stations config

```ts
// world/stations.ts
export type V3 = [number, number, number]
export type Framing = { position: V3; target: V3 }
export type HotspotDef = { id: string; label: string; position: V3; focus?: Framing; title: string; body: string }
export type Station = {
  id: string; label: string; icon: string          // icon = name in your icon set
  camera: Framing; mobileCamera?: Framing
  title: string; body: string
  primaryCta?: { label: string; href: string }; secondaryCta?: { label: string; href: string }
  hotspots: HotspotDef[]
}
export const STATIONS: Station[] = [ /* filled from 04-storyboard.md */ ]
export const stationById = (id: string) => STATIONS.find(s => s.id === id) ?? STATIONS[0]
```

## 4. Store

```ts
// world/store.ts
import { create } from 'zustand'
import { STATIONS } from './stations'
export type Tier = 'high' | 'medium' | 'low'
type World = {
  station: string; hotspot: string | null; tier: Tier; ready: boolean
  go: (id: string) => void; openHotspot: (id: string | null) => void
  setTier: (t: Tier) => void; setReady: () => void
}
export const useWorld = create<World>(set => ({
  station: STATIONS[0].id, hotspot: null, tier: 'high', ready: false,
  go: station => set({ station, hotspot: null }),
  openHotspot: hotspot => set({ hotspot }),
  setTier: tier => set({ tier }),
  setReady: () => set({ ready: true }),
}))
```

## 5. Canvas setup

```tsx
// scene/Experience.tsx
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, AdaptiveDpr, Preload } from '@react-three/drei'

export function Experience({ visible }: { visible: boolean }) {
  const tier = useWorld(s => s.tier); const setTier = useWorld(s => s.setTier)
  return (
    <Canvas
      aria-hidden            // decorative: content lives in the DOM
      frameloop={visible ? 'always' : 'never'}  // pause when scrolled away / tab hidden
      shadows={tier !== 'low' && 'percentage'}   // PCF; three r18x removed PCFSoftShadowMap (R3F's `true` default warns)
      dpr={tier === 'high' ? [1, 2] : [1, 1.25]}
      gl={{ antialias: tier !== 'high', toneMapping: THREE.NeutralToneMapping }}
      camera={{ fov: 32, near: 1, far: 600, position: [60, 50, 60] }}
    >
      <color attach="background" args={[TOKENS.bg]} />
      <fog attach="fog" args={[TOKENS.bg, 120, 320]} />
      <PerformanceMonitor onDecline={() => setTier('medium')} flipflops={3} onFallback={() => setTier('low')} />
      <AdaptiveDpr pixelated={false} />
      <Lighting />
      <Suspense fallback={null}>
        <World />          {/* districts */}
        <Preload all />
      </Suspense>
      <HotspotProjector />
      <CameraRig />
      {tier === 'high' && <Effects />}
      <ReadySignal />
    </Canvas>
  )
}
```

Mount it in `App.tsx` with `React.lazy` so three.js isn't in the initial bundle. Show `ui/Loader.tsx` (progress from drei `useProgress`) and the DOM content immediately. Wrap the canvas in an error boundary that renders `Fallback` (posters + DOM text) on WebGL failure. Check WebGL support before mounting:

```ts
export const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
```

**Next.js:** the Canvas lives in a `'use client'` component loaded with `dynamic(() => import(...), { ssr: false })`. Keep sections server-rendered for SEO.

## 6. Camera rig (station flights)

```tsx
// scene/CameraRig.tsx
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
const { ACTION } = CameraControlsImpl

export function CameraRig() {
  const ref = useRef<CameraControls>(null)
  const station = useWorld(s => s.station), hotspot = useWorld(s => s.hotspot)
  const reduced = useReducedMotion(), mobile = useIsMobile()
  useEffect(() => {
    const s = stationById(station)
    const f = s.hotspots.find(h => h.id === hotspot)?.focus ?? ((mobile && s.mobileCamera) || s.camera)
    ref.current?.setLookAt(...f.position, ...f.target, !reduced)   // false = instant cut
  }, [station, hotspot, mobile, reduced])
  // camera-controls sets touch-action:none on the canvas, which blocks page scroll on phones
  const gl = useThree(s => s.gl)
  useEffect(() => { if (mobile) gl.domElement.style.touchAction = 'pan-y' }, [gl, mobile])
  return (
    <CameraControls ref={ref} makeDefault smoothTime={0.55} enabled={!mobile}
      minPolarAngle={0.6} maxPolarAngle={1.15} minDistance={15} maxDistance={140}
      // the page scroll must never be hijacked: no wheel/pinch dolly in explore hero
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.NONE, right: ACTION.TRUCK, wheel: ACTION.NONE }}
      touches={{ one: ACTION.NONE, two: ACTION.NONE, three: ACTION.NONE }} />
  )
}
```

- On touch devices user input is off (`enabled={!mobile}`); programmatic `setLookAt` flights still run. Verify in QA that a vertical swipe over the canvas scrolls the page.
- Constrain azimuth around each station's yaw (`minAzimuthAngle`/`maxAzimuthAngle`, set per station) so drag gives a parallax feel without breaking composition.
- Long flights: for a cinematic arc, chain two calls, `setLookAt` to a raised midpoint, then to the destination (await the promise from the first).
- Scrubbed scroll camera (Story mode) instead tweens a proxy object with GSAP and calls `setLookAt(...proxy, false)` in `useFrame`. See animation-engineering.md.

## 7. Hotspots

Hotspots are **real buttons in the main React tree**, positioned each frame by a tiny projector inside the Canvas. They live in one React root, keep a natural tab order, and are styled like the rest of the UI.

> Don't use drei `<Html>` for hotspots. In testing (drei 10.7.9, R3F 9.8.2, React 19.3.1) even a single static `<Html>` never mounted its content, logged "Attempted to synchronously unmount a root while React was already rendering", and keyed lists of them threw `removeChild` errors on station change. If a later version fixes this, the projector pattern is still preferable for accessibility.

```tsx
// ui/HotspotLayer.tsx: DOM only, no three imports. Must share the canvas's box (fixed, inset 0).
export const hotspotEls = new Map<string, HTMLElement>()
export function HotspotLayer() {
  const station = useWorld(s => s.station), active = useWorld(s => s.hotspot), open = useWorld(s => s.openHotspot)
  return (
    <div className="fixed inset-0 pointer-events-none">
      {stationById(station).hotspots.map(h => (
        <button key={h.id} data-hotspot={h.id} className="hotspot" aria-label={h.label} aria-expanded={active === h.id}
          ref={el => { if (el) hotspotEls.set(h.id, el); else hotspotEls.delete(h.id) }}
          style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'auto', visibility: 'hidden' }}
          onClick={() => open(active === h.id ? null : h.id)}>
          <span aria-hidden>+</span>
        </button>
      ))}
    </div>
  )
}
```

```tsx
// scene/HotspotProjector.tsx: inside <Canvas>; writes transforms directly, no React state per frame
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { hotspotEls } from '../ui/HotspotLayer'
const v = new THREE.Vector3()
export function HotspotProjector() {
  useFrame(({ camera, size }) => {
    for (const h of stationById(useWorld.getState().station).hotspots) {
      const el = hotspotEls.get(h.id); if (!el) continue
      v.set(...h.position).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%)`
      el.style.visibility = v.z < 1 ? 'visible' : 'hidden'   // behind the camera → hide
    }
  })
  return null
}
```

Render `<HotspotLayer />` in the app next to the canvas wrapper, after it in DOM order, so it stacks above the canvas and below panels. If the canvas isn't full-viewport, offset by the canvas's `getBoundingClientRect()`.

The detail itself renders in `ui/HotspotPanel.tsx` (DOM, outside the Canvas), reading `hotspot` from the store. Escape closes it and returns focus to the hotspot button.

## 8. Clickable 3D objects

Use R3F pointer events on a group: `onPointerOver` (set hovered + `document.body.style.cursor='pointer'`), `onPointerOut`, `onClick={e => { e.stopPropagation(); open(id) }}`. For large scenes add drei `<Bvh>` around the world for fast raycasting. Every clickable object maps to a hotspot id, so it has a DOM equivalent.

## 9. Ready signal (QA contract)

```tsx
// scene/ReadySignal.tsx: fires after 2 rendered frames; exposes scene + camera for the pointer stress test
export function ReadySignal() {
  const n = useRef(0), setReady = useWorld(s => s.setReady)
  useFrame(({ scene, camera }) => {
    if (++n.current === 2) { setReady(); Object.assign(window, { __sceneReady: true, __scene: scene, __camera: camera }) }
  })
  return null
}
```

`window.__scene` / `window.__camera` let `qa-capture.mjs` check, after fast pointer input, that no object left the scene and that no position became `NaN`. Without them the stress test only checks errors and the screenshot. QA also relies on `data-station="<id>"` on nav chips and `data-hotspot="<id>"` on hotspot buttons.

## 10. Lifecycle and cleanup

- R3F disposes geometries/materials of unmounted JSX objects automatically. **Shared module-level materials/geometries are never disposed** (intended); textures created with `new` inside components must be disposed in an effect cleanup or memoised at module level.
- GSAP: always create inside `useGSAP(() => {...}, { scope })` so tweens and ScrollTriggers revert on unmount.
- Lenis: `lenis.destroy()` on unmount; remove the gsap ticker callback.
- Never `setState` inside `useFrame`. Mutate refs. Read store state in `useFrame` via `useWorld.getState()`.

## 11. Vanilla Three.js projects

The same modules map to classes: `Stations` (config), a tiny event-emitter store, `CameraRig` wrapping `camera-controls`, `Hotspots` as absolutely positioned DOM buttons projected each frame with `vector.project(camera)`, and a `World` that adds district groups. Keep the same QA contract.
