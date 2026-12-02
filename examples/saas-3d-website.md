# Example: B2B SaaS (non-physical product)

Calibration only. Fictional product "Relay", a workflow automation platform connecting CRM, billing, support and data warehouse.

**PRD gist:** goal = demo bookings. Features: 200+ integrations, visual workflow builder, audit log, SOC 2. Audience: ops leads at 50–500-person companies.

## The trap and the fix
Floating glowing cubes and particle networks say "tech" and nothing else. Give data a **place**: a small isometric *company campus* where each department is a building and the product is the **road and courier system** between them.

## Feature → 3D mapping (excerpt)
| Feature | 3D concept | Interaction | UI |
|---|---|---|---|
| Integrations | buildings = apps/departments (Sales tower, Finance block, Support hub, Data vault) | hotspot per building → integration list | panel + "See all integrations" (2D section) |
| Workflow builder | couriers (small accent-coloured electric vans) carry "records" along roads; a junction plaza with traffic signals = workflow steps | click a junction → camera focus; panel shows the trigger → action example | panel + inline mini-diagram (DOM) |
| Audit log | a glass-walled archive building, stacked labelled boxes | hotspot | panel |
| Security / SOC 2 | the campus wall + gatehouse with a barrier that checks each van | barrier lifts per van (loop) | panel + badge |
| Pricing, FAQ, customer logos | stays 2D | | sections |

## World map
```
 [Sales tower]──┐           ┌──[Support hub]
                ├─[Junction plaza]─┤
 [Finance block]┘     │      └──[Data vault]
                 [Gatehouse]──[Audit archive]
```
Stations: 1 Campus overview → 2 Junction (builder) → 3 Departments (integrations) → 4 Gatehouse + archive (security) → CTA.

## Visual language
Cool light grey world, accent = brand violet used only on vans, junction signals and CTAs. Dusk variant considered and rejected: the audience reads light as "trustworthy, calm". Geist/Inter for UI.

## Interaction highlight
Click "Run sample workflow": a van leaves Sales, stops at the junction (signals turn accent), continues to Finance and Support, and each arrival ticks a step in the DOM panel. It is real UI state synced to a scripted animation, and it says plainly that it's an illustration.

## Pitfalls
Labels on every building (use hotspots plus 1 label per view). Over-animated traffic (≤8 vans per view). Treating the product UI as 3D screens (show real UI screenshots in 2D sections instead).
