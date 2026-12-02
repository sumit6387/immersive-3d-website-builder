# Example: Logistics / Freight Forwarder

Calibration only. Shows the depth expected from phases 1–4. Fictional company "Northline Freight".

**PRD gist:** mid-size forwarder covering road, warehousing, sea, air and rail. Goal: freight inquiries from B2B shippers. Must have: shipment tracking link, inquiry form, careers link, two languages.

## Feature → 3D mapping (excerpt)
| Feature | 3D concept | Interaction | UI |
|---|---|---|---|
| Road network (FTL/LTL) | depot yard with dock doors; trucks loop out onto a highway | hotspot on a docked truck → "Full & part loads" | panel + CTA "Request road freight" |
| Contract warehousing | roofless warehouse cutaway: racks, pallets, forklifts | hotspots: racking, picking area | panel; stat "120,000 pallet spaces" *only if in PRD* |
| Sea + air | port quay with container ship + STS cranes; adjacent apron with 3 freighter jets | click ship → focus framing | panel with two CTAs (sea / air) |
| Rail | intermodal terminal; gantry crane lifts containers onto a moving train | crane loops; hotspot on gantry | panel |
| Tracking (functional) | stays 2D: nav link + section | | real link |

## World map
```
  [HQ campus]───road───[Depot yard]───highway───[Warehouse]
        │                                     │
      rail ════════[Rail terminal]═══════ rail
                         │
                 [Port quay]~~~water~~~[Air apron]
```
Stations: 0 Overview → 1 Depot → 2 Warehouse → 3 Rail → 4 Port & Air → 5 HQ/Careers.

## Visual language
Neutral warm off-white world. Accent = brand navy `#1F3A93` (the reference's red is *not* reused). Teal-green flat trees, faceted blue water. Inter Tight light for headlines.

## Hero object notes
- Truck: see asset-creation.md §2, trailer in accent with lettering, instanced ×14 across depot and highway, 6 on Movers.
- Warehouse cutaway: walls only on two far sides (camera sees in), rack = 4 uprights + 4 beams + pallet boxes, instanced ×300 pallets.
- STS crane: 2 A-frame legs + boom + trolley (GSAP loop along boom) + 2 cables (thin cylinders).
- Jets: fuselage capsule + swept wings (extruded shape) + tail fin in accent.

## Why it works
Every service is a place. Flights between them prove "one network". The single accent makes the company's own assets pop against a neutral world.

## Pitfalls seen
Empty highway (add movers), container stacks all one colour (use 3 neutrals + a few accent), cranes floating (check feet on the ground in QA).
