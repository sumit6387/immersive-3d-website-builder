# 3D Asset Creation

## 1. Source priority (record the source of every asset)

1. User-provided models (GLB/GLTF; convert FBX/OBJ/USDZ with Blender if available, otherwise ask for GLB)
2. Assets already in the project
3. **Original procedural geometry in code**: the default for worlds, and what this skill can always do
4. Original Blender models via headless Python, **only if `blender` is on PATH** (check-env.sh reports it)
5. Properly licensed models: Kenney (CC0), Quaternius (CC0), Poly Pizza (per-model CC0/CC-BY), Sketchfab (per-model). Log URL + licence + attribution in `docs/immersive-3d/asset-licenses.md`. Mixing packs breaks style consistency, so restyle them with your shared materials.
6. AI-generated 3D, **only if a generation tool is actually available** in this session. Normalise scale/pivot, replace materials with the shared set, and inspect in screenshots.

Never describe procedural stand-ins as "detailed models". The final report says which hero objects are procedural and would benefit from modelled assets.

## 2. Procedural kit rules (what separates art from a demo)

- **Composition, not primitives.** A hero object has ≥4 readable parts and one accent element. A box is never a building. A building has a plinth, body, parapet, window bands or door rhythm, and rooftop plant.
- **Bevels** on hard-surface objects: drei `RoundedBox` (radius 0.03–0.12 by size). Bevels catch light, and flat 90° boxes look unfinished.
- **Shared materials by role**, defined once at module level (≤12 total). Never `new MeshStandardMaterial` inline per object.
- **One scale** (1 unit = 1 m, see 3d-environment-design.md §3). Check proportions against the 1.8 m person.
- **Forward = +Z** for every vehicle (Object3D.lookAt points +Z at the target, so path followers work).
- **Pivot at ground centre**, so objects sit at y=0 when placed.
- **Seeded randomness** for scatter (trees, pallets, people). The same layout every load means stable QA screenshots.
- **Repetition is instanced** (≥10 copies).

```ts
// scene/materials.ts: one place for every surface
import * as THREE from 'three'
import { TOKENS } from '../world/tokens'
const std = (color: string, roughness = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra })
export const M = {
  ground: std(TOKENS.ground, 0.95), asphalt: std(TOKENS.neutral3, 0.95),
  wall: std(TOKENS.neutral1), wallShade: std(TOKENS.neutral2), roof: std(TOKENS.neutral3),
  accent: std(TOKENS.accent, 0.5), accentDark: std(TOKENS.accentDark, 0.6),
  glass: std(TOKENS.glass, 0.15, { metalness: 0.1 }), dark: std('#2b2d31', 0.8), tyre: std('#1d1e20', 0.9),
  foliage: std(TOKENS.nature1, 0.85, { flatShading: true }), water: std(TOKENS.water, 0.3),
}
```

```tsx
// scene/props/Truck.tsx: articulated truck, ~16 m, front at +Z
import { RoundedBox, Text } from '@react-three/drei'
const WHEEL = new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16).rotateZ(Math.PI / 2)
const AXLES = [6.3, 4.4, -5.8, -6.9, -8.0]
export function Truck({ label }: { label?: string }) {
  return (
    <group>
      <RoundedBox args={[2.5, 2.6, 2.2]} radius={0.12} position={[0, 2.0, 6.2]} material={M.accent} castShadow />
      <mesh position={[0, 2.55, 7.31]} material={M.glass}><boxGeometry args={[2.2, 0.95, 0.02]} /></mesh>
      <mesh position={[0, 0.95, 7.3]} material={M.dark}><boxGeometry args={[2.4, 0.45, 0.12]} /></mesh>
      <mesh position={[0, 0.8, -0.7]} material={M.dark}><boxGeometry args={[1.5, 0.3, 14.6]} /></mesh>
      <RoundedBox args={[2.55, 2.8, 13.6]} radius={0.05} position={[0, 2.5, -1.9]} material={M.accent} castShadow />
      {label && (
        <Text font="/fonts/brand.woff" fontSize={1.1} color="#fff" position={[1.29, 2.6, -1.9]} rotation={[0, Math.PI / 2, 0]}>
          {label}
        </Text>
      )}
      {AXLES.flatMap(z => [-1.1, 1.1].map(x =>
        <mesh key={`${x}:${z}`} geometry={WHEEL} material={M.tyre} position={[x, 0.5, z]} castShadow />))}
    </group>
  )
}
```

Always pass a local `font` to drei `Text` (its default font is fetched from a CDN).

## 3. Instancing repeated props

```tsx
// 300 trees = 2 draw calls (canopy + trunk share the same matrices)
const CANOPY = new THREE.IcosahedronGeometry(1.6, 0).translate(0, 3.2, 0)
const TRUNK = new THREE.CylinderGeometry(0.15, 0.2, 1.6, 6).translate(0, 0.8, 0)
export function Forest({ points }: { points: V3[] }) {
  const canopy = useRef<THREE.InstancedMesh>(null!), trunk = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), rnd = seeded(42)
    points.forEach((p, i) => {
      o.position.set(...p); o.rotation.y = rnd() * Math.PI; o.scale.setScalar(0.75 + rnd() * 0.5); o.updateMatrix()
      canopy.current.setMatrixAt(i, o.matrix); trunk.current.setMatrixAt(i, o.matrix)
    })
    canopy.current.instanceMatrix.needsUpdate = trunk.current.instanceMatrix.needsUpdate = true
  }, [points])
  return (<>
    <instancedMesh ref={canopy} args={[CANOPY, M.foliage, points.length]} castShadow />
    <instancedMesh ref={trunk} args={[TRUNK, M.dark, points.length]} />
  </>)
}
export const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
```

For moving instances (people, containers on a conveyor), update matrices in `useFrame` and set `needsUpdate`. For a few dozen unique-but-similar props, drei `<Merged>` or `<Instances>` is simpler.

## 4. GLB pipeline (external or Blender assets)

```bash
npx @gltf-transform/cli inspect in.glb                                   # tris, draw calls, texture sizes
npx @gltf-transform/cli optimize in.glb public/models/x.glb --compress meshopt --texture-compress webp
npx gltfjsx public/models/x.glb --types --output src/scene/props/X.tsx   # typed component
```

Load with `useGLTF('/models/x.glb')` + `useGLTF.preload`. Meshopt needs no external decoder fetch. Draco loads its decoder from a CDN by default, so self-host it if you use Draco. Replace imported materials with the shared `M` set when the style must match the world.

## 5. Blender headless (only when available)

```bash
blender -b --factory-startup -P scripts/build_asset.py -- --out public/models/asset.glb
```

In the script: clear the scene, build with `bpy.ops.mesh.*` + bevel modifiers, apply modifiers, set the origin to the ground centre, then `bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True)`. Then run the optimize step above. Screenshot the result in the site. Blender output still has to pass the visual checklist.
