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

## 4b. Pointer-reactive motion (parallax, repel, follow, physics)

Fast or erratic input is the most common motion bug, and screenshots never show it. A pointer that jumps 800 px between two frames, a tab that was in the background for 3 s (huge `dt`), or a trackpad fling will launch objects off-screen or turn positions into `NaN` unless every step is bounded. Rules:

1. **Never feed raw pointer deltas into motion.** Smooth the pointer toward its target with frame-rate-independent damping, then derive motion from the smoothed value.
2. **Clamp `dt`** (`Math.min(dt, 1/30)`) in every `useFrame` that integrates velocity or force.
3. **Cap force and speed.** Clamp the impulse from the pointer, and clamp each object's velocity length.
4. **Keep objects in bounds.** Clamp positions to the area they belong in, or spring them back home. Reset any object whose position is not finite.
5. Physics engines (Rapier, cannon-es) need the same caps: limit the applied impulse, set linear damping, and use a fixed timestep.

```tsx
// scene/motion/usePointerSmoothed.ts: one smoothed pointer for the whole scene (NDC -1..1)
const target = new THREE.Vector2(), smoothed = new THREE.Vector2()
export function usePointerSmoothed(lambda = 8) {
  useFrame(({ pointer }, dt) => {
    target.set(THREE.MathUtils.clamp(pointer.x, -1, 1), THREE.MathUtils.clamp(pointer.y, -1, 1))
    smoothed.x = THREE.MathUtils.damp(smoothed.x, target.x, lambda, Math.min(dt, 1 / 30))
    smoothed.y = THREE.MathUtils.damp(smoothed.y, target.y, lambda, Math.min(dt, 1 / 30))
  })
  return smoothed
}

// a pointer-repelled body: capped force, capped speed, bounded, NaN-safe
// body.current = { position, velocity, home } (Vector3s); force = new Vector3() at module level;
// pointerWorld = the smoothed pointer raycast onto the ground plane
const MAX_FORCE = 4, MAX_SPEED = 3, BOUNDS = 6
useFrame((_, rawDt) => {
  const dt = Math.min(rawDt, 1 / 30), b = body.current
  force.copy(b.position).sub(pointerWorld).setY(0)
  const d = Math.max(force.length(), 0.3)            // avoids division by ~0
  force.setLength(Math.min(MAX_FORCE, 1.5 / (d * d)))
  b.velocity.addScaledVector(force, dt).multiplyScalar(Math.exp(-2 * dt)).clampLength(0, MAX_SPEED)
  b.position.addScaledVector(b.velocity, dt)
  b.position.clampLength(0, BOUNDS)
  if (!Number.isFinite(b.position.x + b.position.y + b.position.z)) { b.position.copy(b.home); b.velocity.set(0, 0, 0) }
})
```

Pointer effects are off under reduced motion, and on touch devices unless the PRD asks for them. `qa-capture.mjs` runs a fast-pointer stress test (see browser-qa.md) that fails if any object leaves the scene or turns `NaN`.

## 5. DOM UI motion

Use `motion` (`import { motion, AnimatePresence } from 'motion/react'`) for panel swaps keyed by station id, the hotspot drawer, the mobile sheet and the menu. Use GSAP for scroll-linked and timeline work. Don't animate the same property with both.

## 6. Reduced motion

`useReducedMotion()` = `matchMedia('(prefers-reduced-motion: reduce)')` with a change listener. When true: camera cuts instantly (`setLookAt(..., false)`), ambient movers freeze, no entrance choreography, no Lenis, UI transitions become ≤150 ms opacity fades. All content and controls are still available.
