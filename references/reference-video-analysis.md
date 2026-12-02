# Reference Design DNA

The built-in reference is a 16-second phone recording of a laptop browsing a European freight-forwarding company's homepage. This file records **its design philosophy**, so the skill works without the video. Copy the principles. Do not copy its brand, logo, colour or subject matter.

If the user supplies their own reference, extract frames (`scripts/extract-frames.sh`), study them, and write a new section in `docs/immersive-3d/03-design-spec.md` using the same headings as below.

## 1. What the reference actually is

- **One continuous miniature world, not separate scenes.** A single large diorama contains every service "district": a truck yard with dock doors at a branded depot, a warehouse shown as a roofless cutaway with racking and pallets, a winding mountain road through low-poly forest, a seaport with a container ship and ship-to-shore cranes next to an airport apron with jets and a customs building, a rail terminal with a large gantry crane loading containers onto wagons, and the head-office buildings.
- **Navigation = camera flights between districts.** Choosing a service flies the camera across the world to that district. Mid-flight there is visible motion blur / depth-of-field. The flight shows that the districts are *connected*, which is the story: one company covering the whole chain.
- **The world fades out at its edges** into the page's off-white background (fog/vignette). There is no horizon or skybox.
- **Last frame:** scrolling past the world reaches a conventional section. A photoreal product hero (a truck) sits on a pure-white background. The immersive world is the top of the homepage, not the whole site.

## 2. Camera

- High-angle **perspective** camera (not strict orthographic), elevation ~35–45°, yaw ~30–45° off axis. Narrow-ish FOV that reads as isometric at a glance.
- Each district has its own framing. The hero object sits right of centre; the left ~35% is kept calm for the info panel.
- Close enough to read individual people (tiny figures), far enough to show a whole operation.
- Transitions are smooth eased flights (~1.2–2 s), with blur during fast travel. No hard cuts.
- Slight tilt-shift blur toward the frame edges reinforces the miniature-model feeling.

## 3. Colour and materials

| Role | Share of frame | Character |
|---|---|---|
| World neutrals (ground, buildings, roads, containers) | ~75–80% | off-white to light warm grey, matte, very low saturation |
| Brand accent (vehicles, signage, cranes, building trims, planes) | ~10% | one saturated brand colour, slightly glossy |
| Nature (trees, hills, grass) | ~5–10% | stylised low-poly faceted green (teal-leaning), flat shaded |
| Water | where needed | stylised faceted blue with lighter highlights |
| Darks | <5% | window glass, tyres, rails, rooftop units |

The brand accent is the **only** strong colour, so the eye goes straight to the brand's assets. Text is dark grey on white. The UI repeats the same single accent.

Materials are clay-like matte for the world, with slightly more gloss on vehicles. Glass is dark with warm-lit interiors on office buildings. There are no textures except logos/lettering on vehicles and buildings, and a faint surface pattern on water.

## 4. Lighting and shadows

- High-key, soft daylight. Strong ambient/sky fill, one sun light from upper-left-front.
- Soft, fairly short shadows under every object, plus ambient occlusion in contact areas (under trucks, between racks). This is what makes it look "rendered" rather than "WebGL".
- No harsh specular highlights and no bloom, except for warm window light on office blocks.

## 5. Object design

- Proportionally consistent miniature scale (people ≈ 1.8 units, trucks ≈ 16 units long, a 1 unit = 1 m feel).
- Hero objects are detailed at the **silhouette** level: truck = cab + windscreen + bumper + wheels + articulated trailer with brand lettering; warehouse = dock-door row, parapet, rooftop plant, skylight strips; crane = A-frame legs + boom + trolley + cables.
- Repetition (racks, pallets, containers, trees, rail wagons) is dense and regular, which suggests instancing.
- Life: trucks drive, a train moves through the terminal, a crane trolley moves, planes taxi. Ambient motion is slow and continuous; nothing bounces.

## 6. Interface layout (desktop)

```
┌──────────────────────────────────────────────────────────────────────┐
│[LOGO]  Services  Customer area  Company  Contact  Careers   ⌕ EN ▾  Tracking → [CTA →]│  ← white bar, inset from top
│                                                                      │
│                       3D WORLD (full-bleed)        (+) hotspot       │
│   ┌──────────────────────┐              (+)                          │
│   │ H1 light-weight, 3–4 │                                           │
│   │ lines                │                         (+)               │
│   │ body copy 4–5 lines  │                                           │
│   │ [Primary] [Secondary]│                                           │
│   └──────────────────────┘                                           │
│ [▣ Road][▣ Warehouse][▣ Sea][▣ Air][▣ Rail][▣ ...]      [All services →] (●)│
└──────────────────────────────────────────────────────────────────────┘
```

- **Top nav:** a slim white bar floating with a small inset. Solid accent logo block on the left, quiet text links, search, language, a secondary link, and a solid accent CTA on the right.
- **Info panel:** a translucent white card, bottom-left over the world. The headline is large and *light* weight (not bold), then short body copy, then two small accent pill buttons. It stays put while the world changes behind it.
- **Station navigator:** a bottom-left strip of small icon chips, one per district/service. The active chip fills with the accent and expands to show its label. This is the main control of the world.
- **Bottom-right:** an "All services →" pill plus round floating action buttons (chat/contact).
- **Hotspots:** small white circles with a "+" placed on objects in the world. They stay sparse, about 2–4 visible per view.

## 7. Interaction model

Click a station chip → camera flight → hotspots for that district appear. Hover/click a hotspot → contextual detail. Pointer drag gives small parallax/orbit within limits. The world never fights the page scroll, and scrolling down leaves the world for normal content.

## 8. What to take vs. leave

**Take:** the single connected world, districts as stations, camera flights as navigation, neutral world + one accent colour, soft AO lighting, a miniature scale with tiny people, sparse hotspots, a fixed info panel, a chip navigator, edges fading to background, ambient vehicle life, and a conventional page after the world.

**Leave:** logistics as a subject (unless the product is logistics), red as a colour (use the client's brand), the exact layout pixel-for-pixel (adapt to the PRD's conversion goal), and any brand names or marks.
