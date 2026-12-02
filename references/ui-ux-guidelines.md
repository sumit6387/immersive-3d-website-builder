# UI / UX Guidelines

The world is the centrepiece and the UI is the quiet frame around it. The reference layout map is in reference-video-analysis.md §6.

## 1. Components and their jobs

| Component | Desktop | Mobile (≤767px) |
|---|---|---|
| **NavBar** | slim white bar inset 12–16px from the viewport edges, logo left, ≤6 links, utilities, solid accent CTA right | logo + CTA + menu button; full-screen menu sheet with focus trap |
| **InfoPanel** | translucent card bottom-left, max-width ~420px, H1/H2 light weight 40–56px, body 16–18px, 2 CTAs | bottom sheet (peek ~35% height, drag/tap to expand); world framed above it |
| **StationNav** | chip strip bottom-left under the panel; active chip filled accent + label, others icon-only with tooltip | horizontally scrollable chip row pinned above the sheet; swipe left/right on the world also changes station |
| **Hotspot** | 28–32px white circle with "+", subtle ring pulse only on first appearance | ≥44px hit area |
| **HotspotPanel** | small card anchored near the hotspot, or a right-side drawer for long content; title, 2–4 lines, optional link | expands inside the bottom sheet |
| **Utility FABs** | bottom-right: "All stations/overview" pill + contact/chat button (only if the PRD has chat) | merged into the menu |
| **Loader** | the DOM is visible immediately; thin progress line in the accent at the top; never a full-screen spinner over readable content | same |

Everything floats over the canvas with `pointer-events: none` on wrappers and `pointer-events: auto` on controls, so the world stays draggable around the UI.

## 2. Conventional sections after the world

The PRD decides which sections exist. Typical: feature detail, proof (stats, logos, testimonials, only real ones), product hero render, pricing, FAQ, contact/inquiry form, footer. These are normal, fast, server-renderable DOM. Optional echoes of the world: a small static render per feature (captured from the scene) or one embedded mini-scene. Don't put a second full world on the page.

## 3. Visual rules

- Text over 3D always sits on a panel surface (white ≥85% opacity + `backdrop-filter: blur(12px)`). Never put bare text on the world.
- One accent colour for all interactive emphasis. Neutral greys for the rest. No gradients, glows or glassmorphism stacks.
- Radius 8–12px for panels, full pill for buttons and chips. Hairline borders (`1px` neutral at 8–12% alpha) over heavy shadows.
- Hit targets ≥44px on touch. Buttons have hover, active, focus-visible and disabled states.
- Panels must never cover the station's hero object. Check every station's framing against the panel in screenshots.
- Copy is short: panel body ≤45 words, hotspot body ≤30 words. Long text belongs in the sections below.

## 4. Tokens

Define tokens once (`world/tokens.ts` for 3D + CSS variables / Tailwind theme for UI) from the same values, so the canvas background, fog and page background are identical. Generate CSS variables from the TS tokens, or vice versa. Never keep two hand-maintained copies.

## 5. Responsive breakpoints

- ≥1280: full layout. 768–1279 (tablet): narrower panel (max 360px), chips icon-only, camera framings pulled back ~10%. <768: the mobile column above.
- Tablet and mobile get their own framings (`mobileCamera`), not a scaled desktop view.
- Landscape phones: hide the sheet to a single row, give the world the space.
