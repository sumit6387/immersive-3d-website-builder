# Scene Storyboard: {{Product}}

World map (top-down, districts + flows, consecutive stations adjacent):
```
```

Station order: 0 Overview → 1 {{…}} → 2 {{…}} → …

---

## Station {{n}}: {{Name}}  (`id: {{kebab-id}}`, icon: {{icon}})

1. **Business purpose:** {{which PRD features/requirements this sells (R-ids)}}
2. **Environment:** {{what the district is, mood}}
3. **Objects:** hero: {{…}} · supporting: {{…}} · context at edges: {{…}}
4. **Camera:** desktop `position [x,y,z] → target [x,y,z]`, FOV {{…}} · mobile `…` · flight in from previous: {{direct / rise-travel-descend}}, {{s}}
5. **Animation:** ambient: {{movers, crane loops…}} · entrance on arrival: {{…}}
6. **Interaction:** hotspots ({{2–4}}): `{{id}}` on {{object}}: "{{title}}": {{≤30 words}} · clickable objects: {{…}} · drag limits: {{azimuth range}}
7. **Supporting UI:** panel title "{{…}}" · body (≤45 words) "{{…}}" · CTA primary {{label → href}} · secondary {{…}}
8. **Transition to next:** {{what the camera passes over; what flow connects them}}

---
(repeat per station)

## After the world
{{conventional sections in order, with content source}}
