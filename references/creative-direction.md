# Phase 3: Creative Direction

Act as creative director. Output a direction that only this product could have.

## A. Choose the environment type

| Type | Choose when | Watch out |
|---|---|---|
| **Isometric miniature world** (default) | product spans places, operations, flows, many services | needs many distinct props; budget time for the kit |
| Low-poly stylised world | playful/consumer, education, travel | can look childish; keep palette restrained |
| Architectural visualisation | real estate, venues, campuses | needs accurate massing; real floor plans if available |
| Interactive product model | one physical hero product | needs a real GLB; procedural rarely sells a product |
| 3D workflow / systems visualisation | SaaS, data, APIs, infra | avoid floating-cubes cliché; give data a *place* (see SaaS example) |
| Spatial storytelling (linear path) | a process with a clear sequence (onboarding, supply chain) | best with Story (scroll) mode |
| Hybrid 3D + 2D | content-heavy sites, tight budgets, weak mobile audience | keep 3D in hero + 1–2 moments, not everywhere |
| Realistic environment | luxury, automotive, hospitality, only with real assets | do not attempt with procedural geometry |

Write down why the chosen type fits the PRD's audience and objective, and why one rejected alternative is worse.

## B. Find the world metaphor

1. List the product's nouns from the PRD: places, things, actors, flows.
2. Pick the metaphor where **the stations are places you could stand in** and **flows visibly move between them**.
3. Test: could a visitor explain what the company does after 10 seconds of silent viewing? If not, change the metaphor.

Non-physical products need a *built* metaphor, never abstract shapes. For example, data as goods moving between buildings (departments), or a city where each integration is a district connected by roads.

## C. Visual language

**Palette:** follow the ratio from the reference: ~75–80% world neutrals, ~10% one brand accent, ~5–10% nature/secondary, <5% darks. Define:
- `bg` (page background = fog colour), `ground`, `neutral-1..3` (building tones), `accent` (brand), `accent-dark` (shadow side/trim), `nature-1..2`, `water`, `glass`, `ink` (text), `ink-muted`.
- The brand colour often needs a slightly adjusted 3D variant to survive lighting and tone mapping. Check it on screen, not just on paper.
- Dark brand? Use a dusk/night world (dark neutrals, warm windows, accent emissive) as a deliberate variant, not a light world with dark UI.

**Typography:** one family is enough (two at most). The headline in the panel is large and light/regular, not bold, as in the reference. Use a variable font from Google Fonts or the brand font, self-hosted via `@fontsource` when possible. Minimum body 16px.

**UI language:** see [ui-ux-guidelines.md](ui-ux-guidelines.md). Panels are white/translucent with a subtle backdrop blur, a small radius (8–12px), hairline borders, and almost no shadow. Buttons are solid accent pills for primary and outlined or tinted for secondary.

**3D art direction (one sentence, then specifics):** e.g. "Clean architectural model on a white table under soft daylight." Then fix: scale (1 unit = 1 m), bevel radius standard (0.03–0.08 on hard edges), flat-shaded nature, matte world, satin vehicles, emissive windows only on hero buildings.

**Lighting style:** high-key daylight by default, with alternatives dusk or studio. **Shadow style:** soft, short, plus AO. **Material system:** ≤12 shared materials, named by role.

**Spacing:** a 4px base scale (4, 8, 12, 16, 24, 32, 48, 64). **Motion principles:** see animation-engineering.md §1.

## D. Design approval package (Gate A)

Write `03-design-spec.md` and `04-storyboard.md`, then present in chat:

1. Direction in two sentences + why it fits the PRD
2. World concept: a top-down ASCII map of districts and the flows connecting them
3. Station list (name → business purpose → hero object → CTA)
4. Site structure (world + which conventional sections)
5. Motion strategy (navigation mode, flight style, ambient life)
6. Stack
7. What's procedural vs. needs real assets

Ask for approval with AskUserQuestion. Offer at most one alternative direction. A menu of five makes the user do your job.
