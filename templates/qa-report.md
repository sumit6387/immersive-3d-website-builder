# QA Report: {{Product}}

Browser tool used: {{qa-capture.mjs headless / headed / MCP browser / NONE (no visual verification)}}

## Pass log
| Pass | Date | Captures dir | Problems found | Fixed |
|---|---|---|---|---|
| 1 | | docs/immersive-3d/qa/pass-1 | | |

## Visual QA (final pass)
| Station | Desktop | Tablet | Mobile | Notes |
|---|---|---|---|---|
| | ✅/⚠️/❌ | | | |
"Demo-look" red flags remaining: {{none / list}}

## Functional QA
| Check | Result | Evidence |
|---|---|---|
| Nav links / mobile menu | | |
| CTAs | | |
| Station chips (click/keyboard) | | |
| Hotspots (click/Enter/Escape) | | |
| Scroll story | | |
| Forms | | |
| Mobile swipe/scroll | | |
| Reduced motion | | |
| No-WebGL fallback | | |

## Technical QA
| Check | Result |
|---|---|
| `tsc --noEmit` | |
| Production build | |
| Console errors / page errors / failed requests | |
| Pointer stress (escaped / NaN / camera finite) | |
| WebGL status per viewport | |
| Memory after 20 station changes (geometries/textures) | |
| Bundle sizes (initial / 3D chunk) | |
| Draw calls / triangles per tier | |
| FPS (state: headless-indicative or real GPU) | |

## Limitations
- **Placeholders needing real content:** …
- **Procedural stand-ins that would benefit from modelled assets:** …
- **Integrations not wired:** …
- **Unverified (tool unavailable):** …
