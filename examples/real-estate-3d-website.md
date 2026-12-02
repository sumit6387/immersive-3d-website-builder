# Example: Residential Development

Calibration only. Fictional project "Harbour Row", 3 residential buildings + park + retail on a waterfront plot.

**PRD gist:** goal = viewing appointments and floor-plan downloads. Must show unit types, amenities, location/transit, availability. Audience: owner-occupiers 30–45 and investors.

## Environment type
**Architectural visualisation miniature**, not a stylised toy world. Buyers judge proportions, so massing must follow the architect's plans (ask for site plan / elevations / GLB in the interview; procedural massing from plan dimensions is the fallback, clearly labelled "illustrative").

## Feature → 3D mapping (excerpt)
| Feature | 3D concept | Interaction | UI |
|---|---|---|---|
| Three buildings / unit types | accurate massing, balcony rhythm, rooftop terraces | click a building → focus; floors highlight on hover (per-floor slabs as separate meshes) | panel: unit mix, sizes, from-price *if in PRD* |
| Availability | floor slabs tinted: available (accent), reserved (muted), sold (neutral) | click floor → DOM drawer with units on that floor | real data from PRD/JSON; filters in DOM |
| Amenities | park with paths, playground, café terrace, rooftop gym | hotspots | panel |
| Location | world edge shows tram stop + ferry pier; dashed walking routes with minute labels | toggle "Show commute times" | panel + 2D map section for detail |
| Floor plans, gallery, contact | stays 2D | | sections + downloads |

## Stations
1 Arrival (establishing shot from the water) → 2 Buildings → 3 Availability (floor picker) → 4 Park & amenities → 5 Neighbourhood → CTA "Book a viewing".

## Visual language
Golden-hour light (warm sun, long soft shadows), warm stone neutrals, accent = brand terracotta for availability and CTAs only, glass with warm emissive interiors. Serif display headline + sans body.

## Pitfalls
Availability faked in 3D without a data source (wire it to a JSON the client maintains, or mark it as a stub). Over-stylised trees making it look like a game. Phone framing that hides the floor picker (use the bottom-sheet floor list on mobile instead of tapping tiny slabs).
