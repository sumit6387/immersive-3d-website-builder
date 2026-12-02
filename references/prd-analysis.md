# Phase 1: PRD Analysis

Read the **whole** PRD before writing anything. For PDFs, read every page range; don't stop after the overview.

## 1. Extract (write "not stated" when absent; never infer silently)

1. Product overview: what it is, in one sentence
2. Business objectives: measurable where possible
3. Target audience
4. Personas: role, goal, objection
5. Core problems the product solves
6. Value proposition
7. Website objectives: primary conversion (demo, signup, inquiry, purchase, download) and secondary ones
8. Required pages
9. Sections per page
10. Features: the product's, not the website's
11. User journeys: entry → conversion
12. Functional requirements for the website (forms, search, tracking, login link, language switch, etc.)
13. Content requirements: copy, images, legal, case studies
14. Integrations: CRM, analytics, booking, CMS, maps, chat
15. Branding: logo, colours, fonts, tone
16. Technical constraints: hosting, framework, existing repo, browser support
17. SEO: keywords, meta, structured data, i18n
18. Accessibility: target level (assume WCAG 2.2 AA if unstated, and say so)
19. Performance expectations: load time, devices, markets

## 2. Classify every requirement

| Class | Meaning |
|---|---|
| Mandatory | PRD says must/required, or the site is broken without it |
| Important | clearly wanted, not blocking launch |
| Optional | nice-to-have, "could", "later" |
| Unclear | stated but ambiguous; needs a question or a recorded assumption |
| Missing | needed to build but absent (e.g. no CTA destination, no brand colour) |

List **contradictions** explicitly (e.g. "minimal and fast on 3G" vs "full immersive 3D on mobile"). Each becomes a question or a documented trade-off.

## 3. Feature → 3D mapping (the most important output)

For every product feature, ask: **would seeing it as a place or object in a world explain it faster than a paragraph?**

- Yes, when the feature is *spatial* (locations, coverage, facilities), a *flow* (goods, data or people moving A→B), a *physical thing* (product, building, device), or a *scale/connection* claim ("end-to-end", "one platform for X, Y, Z").
- No, for pricing, legal, FAQs, forms, dense comparisons, testimonials and long text. These stay in conventional DOM sections.

Produce the table:

| Product feature | 3D environment concept | Interaction | Supporting UI | Priority |
|---|---|---|---|---|
| e.g. Real-time fleet tracking | Trucks moving along roads between depots; one truck carries a floating status tag | Click truck → camera follows briefly, panel shows status fields | Info panel + hotspot label | Mandatory |

Then group the mapped features into **3–7 stations** (districts of one world, or separate scenes if the features don't share a geography). More than 7 stations dilutes the story; merge.

## 4. Gaps → interview input

Collect every Unclear/Missing item and contradiction into a list ranked by **implementation impact**. That list becomes the clarification interview. Items with low impact get a recorded default instead of a question.

Write all of this to `docs/immersive-3d/01-prd-analysis.md` using `templates/prd-analysis-template.md`.
