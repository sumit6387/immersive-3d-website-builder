# Phase 2: Clarification Interview

Ask only what **changes what you build**. Every question must trace back to a gap in `01-prd-analysis.md`.

## Rules

- Use AskUserQuestion: at most 4 questions per round, at most 2 rounds. Put your recommendation first, labelled "(Recommended)". Make each question self-contained, because the user may only see the dialog.
- Anything the PRD answers is not asked. Low-impact gaps get a default from the table below, recorded as an assumption.
- If the user says "just build" or "use your judgment", stop asking. Apply the defaults and record them.
- Never ask for things you can find out yourself (stack of an existing repo, whether a logo file exists in the repo).

## Question bank (pick only the relevant ones)

**Experience direction** (ask almost always unless stated; it determines the whole architecture)
- Explore mode (reference-like: fixed viewport world + station navigator, conventional sections below), Story mode (scroll drives camera through stations), or Hybrid (explore hero, then scroll-story, then sections)?
- Which single action should every station push toward? (only if the PRD has several competing CTAs)

**Brand**
- Logo file / brand colours / fonts available? Where? (only if not found in repo or PRD)
- Any brand colours or styles that must *not* be used?

**World**
- Confirm the proposed world metaphor (offer 2 concepts derived from the PRD, recommended first).
- Should the brand appear inside the world (logos on vehicles/buildings)? Needs permission and assets.
- Free camera exploration (drag/zoom within limits) or guided-only?

**Assets**
- Existing 3D models (GLB/GLTF/FBX/USDZ), product renders, or CAD? If the product is physical, a real model is far better than procedural.
- Are procedurally modelled stand-ins acceptable for launch?

**Technical** (only for gaps the repo doesn't answer)
- Hosting/deploy target or framework constraint (e.g. must be Next.js on Vercel, must be static).
- Mobile priority: what share of traffic, and is a lighter mobile world acceptable?

**Content**
- Real copy / stats / testimonials available, or should clearly labelled placeholders be used?
- Integrations: where do forms submit (email service, CRM, API)?

## Defaults when unanswered (record them as assumptions)

| Topic | Default |
|---|---|
| Experience | Hybrid: explore-mode hero world (100vh) + conventional sections below |
| Camera | Guided station flights + limited drag-orbit (±20° yaw, small tilt), no free zoom on wheel |
| Style | Stylised isometric miniature, neutral world + brand accent |
| Assets | Original procedural geometry; no third-party models |
| Brand in world | Brand accent colour yes; logo only if the asset exists |
| Copy | Use PRD copy; missing copy → `[PLACEHOLDER: …]` text visible in dev and listed in report |
| Forms | Real client-side validation; submit handler is a clearly marked stub unless an endpoint is given |
| Accessibility | WCAG 2.2 AA |
| Mobile | Same world with a lighter tier, fixed framings, swipe/tap station navigation |

Write questions, answers, defaults and assumptions to `docs/immersive-3d/02-clarifications.md`.
