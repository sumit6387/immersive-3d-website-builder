# Accessibility and Functional Requirements

Target: WCAG 2.2 AA unless the PRD says otherwise.

## 1. DOM-first content

- Every station's title, body and CTAs exist as real DOM text (InfoPanel / station sections). Hotspot content exists in the DOM HotspotPanel. Search engines and screen readers get everything without WebGL.
- The `<canvas>` is `aria-hidden="true"`. Add a visually hidden description of the world near it, e.g. "Illustrated 3D map of our depot, warehouse and port. Use the station buttons to explore."
- Semantic structure: one `<h1>`, `<nav>`, `<main>`, sections with headings, `<footer>`. Buttons are `<button>`, links are `<a href>`.

## 2. Keyboard map

| Key | Action |
|---|---|
| Tab / Shift+Tab | through nav → panel CTAs → station chips → hotspots of the current station → sections |
| Enter / Space | activate chip (fly to station) or hotspot (open panel) |
| ← / → (focus within StationNav) | previous / next station (roving tabindex, `role="tablist"` pattern or a simple button group with `aria-current`) |
| Escape | close the hotspot panel / mobile menu, return focus to the trigger |

The station chip has `aria-current="true"` (or `aria-selected` in the tablist pattern) when active. Announce station changes through a polite live region: "Now showing: Warehouse".

## 3. Focus and contrast

- Visible focus on every control: 2px outline in the accent + 2px offset. Never use `outline: none` without a replacement. Projected hotspot buttons (threejs-architecture.md §7) need the same style.
- Text ≥4.5:1 against its panel surface (panels are opaque enough that the world behind doesn't matter). Accent buttons: check white-on-accent contrast. Darken the accent for UI if needed.
- Non-text UI (chip borders, hotspot circles) ≥3:1 against what's behind them. Hotspots get a subtle dark ring so they read on white geometry.

## 4. Motion and fallbacks

- `prefers-reduced-motion`: see animation-engineering.md §6.
- No WebGL / context lost / error boundary hit: render `Fallback`, a static poster per station (captured during QA into `public/posters/<id>.webp`) with the same panel, chips and content. Chips swap posters. Listen for `webglcontextlost` on the canvas and swap to the fallback.
- `prefers-reduced-data` / Save-Data header (where available): start in the low tier or with posters plus a "Load 3D" button.

## 5. Functional completeness

Every control does something real or is visibly marked as a stub in the QA report:
- Nav links scroll to sections or go to real routes. The mobile menu opens, traps focus, and closes on Escape and on link click.
- CTAs go to real destinations (anchor, route, mailto, external).
- Forms have labels, required-field and format validation with inline errors linked via `aria-describedby`, a disabled/pending submit state, and success and error states. Without an endpoint from the user, the submit handler is a clearly named stub (`submitInquiryStub`) and is listed under Limitations.
- Dropdowns/language switchers are keyboard-operable. If there's no i18n content, don't render a fake switcher.
- Touch: tap opens hotspots (no hover-only info), swipe changes stations on mobile, and vertical swipe always scrolls the page.
