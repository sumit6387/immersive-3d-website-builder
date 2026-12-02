# Animation and Motion Engineering

## 1. Motion principles

| Kind | Duration | Easing | Notes |
|---|---|---|---|
| Camera flight between stations | 1.2–2.0 s | ease-in-out (camera-controls `smoothTime` 0.45–0.7) | one continuous move; for far stations rise → travel → descend |
| Focus on hotspot | 0.8–1.2 s | ease-out | small move, keep context visible |
| UI panel swap | 300–450 ms | `power2.out` / spring with no overshoot | content crossfades + 8–12 px translate |
| Staggered reveals | 40–80 ms stagger | `power3.out` | max ~6 items per stagger |
| Hover | 150–200 ms | ease-out | colour/emissive/scale ≤ 1.04 |
| Ambient life | continuous | linear along paths, eased at stops | slow and believable speeds |

No bounce, no elastic, no random wobble, no perpetual spinning logos. Motion must explain something (flow, arrival, connection) or acknowledge input.

## 2. Ambient life: path followers

```tsx
// scene/motion/Mover.tsx: moves children along a looped curve; model faces +Z
const tmp = new THREE.Vector3()
export function Mover({ curve, speed = 0.02, offset = 0, children }:
  { curve: THREE.Curve<THREE.Vector3>; speed?: number; offset?: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null!), t = useRef(offset)
  const reduced = useReducedMotion()
  useFrame((_, dt) => {
    if (reduced) return
    t.current = (t.current + dt * speed) % 1
    curve.getPointAt(t.current, ref.current.position)
    ref.current.lookAt(curve.getPointAt((t.current + 0.002) % 1, tmp))
  })
  useLayoutEffect(() => { curve.getPointAt(offset, ref.current.position); ref.current.lookAt(curve.getPointAt((offset + 0.002) % 1, tmp)) }, [curve, offset])
  return <group ref={ref}>{children}</group>
}
// curves: new THREE.CatmullRomCurve3(points, true /*closed*/, 'centripetal')
```

Use it for trucks, trains (several wagons = several Movers with small offsets on the same curve), boats and planes taxiing. Cranes and gantries use GSAP timelines on a ref (`repeat: -1, yoyo: true, repeatDelay`). Clouds/birds drift slowly. Keep ambient movers to about 20 per view, and freeze them all under reduced motion (the scene still renders statically at the seeded positions).

## 3. Entrance (first load)

Order: DOM content first (nav + panel are readable immediately) → canvas fades in when `ready` → camera eases from a slightly higher, wider framing into station 1 (1.5–2 s) → hotspots pop in with a 60 ms stagger → ambient movers start. Optional: districts rise from the ground plane (scale-y 0→1 per building, 50 ms stagger) for the establishing shot only. The whole entrance takes ≤2.5 s and is interruptible: any click jumps to the end state.

## 4. Scroll storytelling (Story / Hybrid mode)

The canvas is `position: fixed; inset: 0` behind DOM sections. Each station has a DOM section (`<section id="station-<id>">`, ~120vh) holding its real text.

**Discrete (default, robust, accessible):** entering a section calls `go(id)` and the camera flies.

```tsx
useGSAP(() => {
  STATIONS.forEach(s => ScrollTrigger.create({
    trigger: `#station-${s.id}`, start: 'top 55%', end: 'bottom 45%',
    onToggle: self => self.isActive && useWorld.getState().go(s.id),
  }))
}, [])
```

**Scrubbed (cinematic, use sparingly):** a GSAP timeline tweens a proxy `{px,py,pz,tx,ty,tz}` through the framings with `scrollTrigger: { scrub: 1 }`. In `useFrame`, call `controls.setLookAt(...proxy, false)`. Never scrub more than one camera path per page.

**Lenis** (only if smooth scrolling is wanted):

```ts
const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)
const tick = (t: number) => lenis.raf(t * 1000)
gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
// cleanup: gsap.ticker.remove(tick); lenis.destroy()
```

Do not use Lenis when the user prefers reduced motion. Never break native scrolling, anchors, keyboard scrolling or find-in-page.

## 5. DOM UI motion

Use `motion` (`import { motion, AnimatePresence } from 'motion/react'`) for panel swaps keyed by station id, the hotspot drawer, the mobile sheet and the menu. Use GSAP for scroll-linked and timeline work. Don't animate the same property with both.

## 6. Reduced motion

`useReducedMotion()` = `matchMedia('(prefers-reduced-motion: reduce)')` with a change listener. When true: camera cuts instantly (`setLookAt(..., false)`), ambient movers freeze, no entrance choreography, no Lenis, UI transitions become ≤150 ms opacity fades. All content and controls are still available.
