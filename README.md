# Immersive 3D Website Builder

A [Claude Code](https://claude.com/claude-code) skill that turns a website PRD into an immersive, interactive 3D website: an art-directed miniature world (isometric by default) that the camera flies through, with hotspots, scene navigation, floating info panels and normal web sections around it.

It works like a small creative agency. Claude reads the PRD, asks only the questions that matter, proposes a creative direction and storyboard for your approval, builds one station at final quality for review, then builds the rest and checks it with screenshots at desktop, tablet and mobile sizes.

**Live demo:** [stadium-x-3d-website.vercel.app](https://stadium-x-3d-website.vercel.app/), a site built with this skill ([source code](https://github.com/sumit6387/stadium-x-3d-website)).

**Good for:** product, SaaS, logistics, real estate and company sites that should feel 3D, immersive or animated. It can also convert an existing site or codebase into a 3D experience, or design from a reference video, screenshots or URL.

**Not for:** 3D games, standalone product configurators, or rendering videos.

---

## Example: SilicoSchool

A homepage built with this skill from the PRD for SilicoSchool, a school management platform with two AI products. The skill turned the product into a miniature Indian school campus. Each part of the platform is a place the camera flies to: the administration block and main gate, a message tower sending updates to parents' homes, an exam hall where TeacherPilot AI prepares papers, and a crossroads outside the back gate for Career Mentor AI. The PRD required plain HTML/CSS/JS with no framework, so the skill built it with vanilla three.js instead of its default React stack.

![Campus overview: the whole school as one miniature world, with the info panel and station chips](docs/screenshots/01-campus-overview.webp)

| | |
|---|---|
| ![Administration station with the "Gate pass" hotspot open](docs/screenshots/02-administration-hotspot.webp) | ![Communication station: envelopes arc from the message tower to parents' homes](docs/screenshots/03-communication.webp) |
| **Administration:** the "Gate pass" hotspot open over the guard booth and boom barrier | **Communication:** envelopes fly from the message tower to parents' homes |
| ![TeacherPilot AI station: roofless exam hall with papers on every desk](docs/screenshots/04-teacherpilot-ai.webp) | ![Career Mentor AI station: signpost crossroads leading to three colleges](docs/screenshots/05-career-mentor-ai.webp) |
| **TeacherPilot AI:** the exam hall with its roof cut away, papers flying to the desks | **Career Mentor AI:** a lit path runs from the student to each possible future |

**Mobile (390 px):** each station gets its own portrait framing, with the panel as a bottom sheet and the chips above it.

![Four mobile screenshots: campus, Administration, TeacherPilot AI and Career Mentor AI](docs/screenshots/06-mobile.webp)

**Normal sections below the world:** stills captured from the scene during QA reappear on the feature cards, and "Show on campus" flies back to that station.

![Four feature cards, each with a still of its station](docs/screenshots/07-sections.webp)

At the final QA pass the site had zero console errors and zero failed requests at desktop, tablet and mobile sizes. It used 93–143 draw calls on desktop and 38–68 on mobile. The 3D (about 217 KB gzipped) loads after the page's text has appeared. All buildings, vehicles, people and trees are procedural geometry; no 3D models were used.

---

## Installation

Copy (or clone) this folder into one of Claude Code's skill directories:

```bash
# Available in every project
git clone https://github.com/sumit6387/immersive-3d-website-builder.git ~/.claude/skills/immersive-3d-website-builder

# Or only in one project
git clone https://github.com/sumit6387/immersive-3d-website-builder.git <your-project>/.claude/skills/immersive-3d-website-builder
```

Restart Claude Code. The skill shows up as `/immersive-3d-website-builder`.

### Requirements

| Tool | Needed for | Required? |
|---|---|---|
| Node.js + npm/pnpm/yarn/bun | Building the site | Yes |
| [Playwright](https://playwright.dev) + Chromium | Screenshot QA (`npm i -D playwright && npx playwright install chromium`) | Strongly recommended |
| ffmpeg | Pulling frames from a reference video | Only with a video reference |
| textutil (macOS) or pandoc | Reading DOC/DOCX PRDs | Only for Word files |
| Blender | Optional modelled assets; procedural geometry is used otherwise | No |

Claude runs `scripts/check-env.sh` at the start of every job and tells you what's missing and which fallback it will use.

---

## Usage

Invoke it with a slash command:

```
/immersive-3d-website-builder ./docs/prd.pdf
/immersive-3d-website-builder ./prd.md ./reference/flythrough.mp4
/immersive-3d-website-builder ./brief.docx https://example.com ./my-existing-app
```

Arguments, all optional and in any order: `[PRD path or URL] [reference video/images/URL] [existing project path]`.

Or just ask in plain language, and Claude picks the skill up on its own:

> "Here's our PRD (attached). Build it as an interactive 3D website."
>
> "Turn this Next.js marketing site into an immersive 3D experience."
>
> "Use this screen recording as the style reference for our new 3D landing page."

### Supported inputs

| Input | Formats |
|---|---|
| PRD / brief | PDF, DOCX, DOC, MD, TXT |
| Visual reference | Video (any ffmpeg format), screenshots/images, live URL |
| Existing project | Any folder with `package.json` (React, Next.js, Vite, Vue, Svelte, Astro, or plain HTML) |

No PRD? Claude asks for one instead of guessing. No reference? It falls back to the built-in design DNA in [references/reference-video-analysis.md](references/reference-video-analysis.md).

---

## How a job runs

| # | Phase | What you get |
|---|---|---|
| 0 | Capability check + input ingest | `00-capabilities.md` |
| 1 | PRD analysis, feature → 3D mapping | `01-prd-analysis.md` |
| 2 | Targeted clarification interview | `02-clarifications.md` |
| 3 | Creative direction, visual language | `03-design-spec.md` |
| 4 | World design + storyboard | `04-storyboard.md` |
| ★ | **Gate A: you approve the design** | |
| 5 | Technical architecture | `05-architecture.md` |
| 6 | Vertical slice: one station at final quality | Running page |
| ★ | **Gate B: you review the slice screenshots** | |
| 7 | Full build: all stations, UI, scroll story | Site |
| 8 | Screenshot QA + refinement loop | `06-qa-report.md` |
| 9 | Delivery report | Summary + limitations |

All planning docs are written into **your project** under `docs/immersive-3d/`.

**The two gates:** no code is written before you approve the direction (Gate A), and no further stations are built until you're happy with the first one (Gate B). If you want it to run straight through, say *"don't ask, just build"*. Claude records that and uses its recommended defaults.

---

## What you get

- A 3D world built for your product, not a reused template, with stations for each key feature or section.
- Hotspots that open info panels, keyboard navigation, Escape to close, visible focus.
- All essential content as real DOM text, so the site works without WebGL and stays readable to search engines and screen readers.
- Reduced-motion support and a no-WebGL fallback.
- A production build with no TypeScript errors and no console errors in QA, and pointer-reactive motion that survives fast, erratic cursor input.
- A delivery report listing placeholders that need real content, procedural assets that could be swapped for modelled GLBs, integrations not wired up (forms, CRM, analytics), and anything left unverified.

### Default stack

React 19 + TypeScript + Vite, `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `zustand`, `gsap` + `@gsap/react`, `lenis` (scroll-story layouts only), `motion`, Tailwind CSS.

If your project already has a stack (for example Next.js, or vanilla JS), the skill works inside it and doesn't migrate frameworks.

---

## Repository layout

```
SKILL.md                 Entry point Claude reads: phases, gates, rules, definition of done
references/              Deep guidance, loaded one phase at a time
  prd-analysis.md          Phase 1: reading the PRD, mapping features to 3D
  clarification-interview.md
  reference-video-analysis.md   Built-in design DNA + how to analyse a reference
  creative-direction.md
  ui-ux-guidelines.md
  3d-environment-design.md
  threejs-architecture.md
  performance-optimization.md
  asset-creation.md        Art-directed procedural assets
  animation-engineering.md
  accessibility.md
  browser-qa.md            Screenshot QA loop + "demo look" checklist
templates/               Skeletons for the docs/immersive-3d/ outputs
examples/                Worked concepts for calibration (logistics, SaaS, real estate)
scripts/
  check-env.sh             Reports available tools (run from the target project root)
  extract-frames.sh        Reference video → contact sheet + scene/per-second frames
  qa-capture.mjs           Multi-viewport screenshots + console/network error capture
```

### Scripts on their own

You can run the helper scripts without Claude:

```bash
# What tools are available? (run in your project)
bash scripts/check-env.sh

# Break a reference video into frames; optional crop "w:h:x:y" for a filmed screen
bash scripts/extract-frames.sh flythrough.mp4 reference-frames
SCENE=0.2 bash scripts/extract-frames.sh phone-recording.mov frames 1280:720:100:400

# Screenshot a running site at 1440 / 834 / 390 and log errors (needs playwright in the project)
node scripts/qa-capture.mjs http://localhost:5173 qa-capture --stations --scroll
```

`qa-capture.mjs` expects the site to set `window.__sceneReady = true` once the first frames render, to expose `window.__scene` and `window.__camera`, and to mark controls with `data-station="<id>"` and `data-hotspot="<id>"`. Sites built by the skill do this.

Screenshots can't catch motion bugs, so the script also runs a **pointer stress test** on desktop. It sends fast, erratic mouse moves and a fast drag at the canvas, then reports any object that flew out of the scene or ended up at `NaN`:

```
  pointer stress: objects=23 escaped=19 NaN=0 cameraFinite=true e.g. football-0, football-3, ...   ← uncapped force
  pointer stress: objects=23 escaped=0 NaN=0 cameraFinite=true                                      ← capped + smoothed
```

---

## Tips

- **A better PRD gives a better site.** Real copy, numbers and features give better results. The skill never invents claims, prices or testimonials; anything missing becomes a labelled placeholder.
- **Give a reference if you have a look in mind.** A 10–60 second screen recording of a site you like works best.
- **Spend your time at Gate B.** The first station predicts the whole site, so this is the cheapest point to change materials, lighting, camera or mood.
- **Have Playwright installed.** Without it, Claude can't look at what it built and will say the visuals are unverified.

## Customising

- Change the default look: edit the design DNA section in [references/reference-video-analysis.md](references/reference-video-analysis.md).
- Change the stack: edit **Default stack** in [SKILL.md](SKILL.md).
- Change the QA viewports or the "done" bar: edit [references/browser-qa.md](references/browser-qa.md) and `VIEWPORTS` in [scripts/qa-capture.mjs](scripts/qa-capture.mjs).
