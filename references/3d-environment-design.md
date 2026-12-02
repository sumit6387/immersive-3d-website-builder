# Phase 4: 3D Environment Design and Storyboard

## 1. World layout

- **One diorama, multiple districts** is the default. Districts sit on a shared ground plane, 60–150 m apart, connected by visible infrastructure (roads, rails, pipes, light paths, walkways) that carries ambient motion. Connections are the story.
- Sketch the map top-down in ASCII in `04-storyboard.md` before modelling. Place districts so that **consecutive stations are neighbours**, which keeps camera flights short and readable.
- Ground: one large plane in `ground` colour, with zones (asphalt slightly darker, grass areas, water cut-outs). Edges fade into fog of the same colour as the page background, so there is no visible world border.
- Separate scenes (lazy-loaded) only when features truly share no geography, e.g. "inside the product" vs. "the city". Even then, transition with a camera move into an object (fly into a building's window), not a fade-to-black.

## 2. Camera framing per station

| Parameter | Default (desktop) | Mobile |
|---|---|---|
| Camera type | PerspectiveCamera, FOV 30–35° | FOV 40–45° (portrait) |
| Elevation | 35–45° above the ground plane | 45–55° (more top-down fits portrait) |
| Yaw | 30–45° off the district's main axis | same |
| Distance | so the hero object fills 30–45% of width | hero fills 60–70% of width |
| Composition | hero right of centre; left 35% calm for the info panel | hero in the upper 55%; the bottom is for the panel/sheet |

True orthographic is an option for a strict isometric look, but flights feel flatter. Prefer perspective unless the art direction demands ortho.

Store each framing as `{ position, target }` in the stations config. Tune it by looking at screenshots, not by math.

## 3. Scale and density

- 1 unit = 1 metre. Person 1.8, door 2.2, car 4.5, truck+trailer 16.5, shipping container 12×2.6×2.4, storey 3.5.
- Every station needs **three depth layers**: hero object(s), supporting props (people, vehicles, pallets, trees), and context at the frame edge (neighbouring district peeking in). A single object on an empty plane reads as a demo.
- Density target per framed view: 1–3 hero objects, 15–60 props (instanced), 5–20 tiny people.

## 4. Lighting rig (high-key daylight default)

- `hemisphereLight` sky white / ground warm-grey, intensity ~1–1.5
- one `directionalLight` sun from upper-left-front, intensity ~2–3, `castShadow`, 2048² map on desktop, the shadow camera fitted tightly to the active district (move it with the station)
- `Environment` built from local `Lightformer`s (no network HDR) at low intensity, for soft reflections on vehicles and glass
- ambient occlusion: `N8AO` postprocessing on the high tier; `ContactShadows` under vehicles as a cheap fallback
- tone mapping: `NeutralToneMapping` or `AgXToneMapping` keeps off-whites from turning grey (ACES greys them)

Night/dusk variant: dark-blue hemisphere, warm emissive windows, small point lights only on hero buildings, and a selective Bloom on emissive materials.

## 5. Materials

`MeshStandardMaterial` almost everywhere, shared by role (see asset-creation.md). Roughness 0.8–0.95 for the world, 0.4–0.6 for vehicles, 0.1–0.2 for glass with a dark colour. `flatShading` for nature. No PBR texture sets unless a real asset ships them. Lettering/logos go on as a `CanvasTexture` or drei `Text`/`Decal`.

## 6. Interactive elements

- 2–4 hotspots per station, each anchored to a meaningful object, never in empty space.
- Clickable objects get a hover state (subtle emissive lift or outline, cursor pointer) and a focus camera framing.
- Anything clickable in 3D must also exist as a DOM control (accessibility.md).

## 7. Storyboard

For each station, fill the block in `templates/scene-storyboard.md`: name, business purpose, environment, objects (hero/supporting/context), camera (framing + flight in), animation (ambient + entrance), interaction (hotspots, clickable objects), supporting UI (panel copy, CTA), and the transition to the next station. Add a station 0 "Overview" if the world is large. It is the establishing shot that shows every district at once, and the camera returns to it when the user picks "All services".
