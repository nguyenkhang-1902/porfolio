# Tasks — division of work

Coordinated through this repo. Keep to your lane (see README). Mark items done in your own commits.

## A. Content + direction — Claude

- [x] A1. Content package `/content` as framework-neutral JSON (data-as-content).
- [x] A2. Port reviewed copy from the previous build — 3 case studies, profile, about, skills (by evidence), experience, more-projects, sources (EN + VI).
- [x] A3. Citation model as data: `[[c:id]]` tokens + `sources.json`.
- [x] A4. RAG-demo trace shape + dev fixture (`replays/fixture-multi-hop.json`).
- [x] A5. `CONTENT.md` (content API) + `DESIGN-BRIEF.md` (forest→earth→water palette, dark mode, motion).
- [x] A6. `scripts/validate-content.mjs` content check.
- [ ] A7. Real replay traces from the `graph-rag-legal-qa` exporter (needs the pipeline; replaces the fixture). *Blocked on that repo's exporter.*
- [ ] A8. Second-pass copy polish once the UI exists (lengths, line breaks).

## B. UI — Antigravity

- [ ] B1. Scaffold the app (your framework). Load all content from `/content`; no hard-coded copy/numbers.
- [ ] B2. Theme system: 3 biomes (forest/earth/water) + dark-mode toggle (default to OS) + the continuous background gradient. Values in `DESIGN-BRIEF.md`.
- [ ] B3. Cohesion: the full-height flow line, blended seams between biomes, one shared type/motion system (the 4 rules).
- [ ] B4. Typography: display serif + body sans + mono, all with Vietnamese diacritics; self-hosted.
- [ ] B5. i18n: EN at `/`, VI at `/vi/` (or your routing); language switch keeps the same page; strings from `content/ui-strings`.
- [ ] B6. Sections in `sections.json` order: hero, about (+ metrics count-up), work (cards → case-study pages with pipeline + chart), experience, skills-by-evidence, more, demo, contact.
- [ ] B7. Citations: `[[c:id]]` → numbered superscript + popover (keyboard/Esc) + a References list per page.
- [ ] B8. RAG replay demo: consume `ReplayTrace`; Play / Next-step / speed; similarity bars, graph self-draw with "found via graph", rerank reorder, streaming answer, guardrail counters; `prefers-reduced-motion` shows all at once; hide `fixture:true` in production.
- [ ] B9. Motion per `DESIGN-BRIEF.md`; responsive (test 375 px); accessibility (AA contrast per biome, focus, keyboard, alt/aria).
- [ ] B10. OG image + meta, favicon; deploy (Cloudflare Pages / Vercel — your call).

## C. Owner (Khang)

- [ ] C1. Add `public/cv-en.pdf` and `public/cv-vi.pdf` (or tell the UI where CVs live).
- [ ] C2. Decide the email to show publicly (currently `null` in `profile.json`).
- [ ] C3. Buy/connect a custom domain when ready.

## Shared contract (don't break)

- `ReplayTrace` shape (`CONTENT.md`) is the interface between the demo UI and the future exporter — bump `schema_version` on any breaking change.
- `[[c:id]]` citation convention + `sources.json` ids.
- `/content` is the single source of truth for all copy and numbers.

## D. Review follow-ups (2026-12-01)

- [x] D1. Light mode reworked to a true white-pastel theme (forest→earth→water kept); header, demo panels and bar tracks retinted for light. See DESIGN-BRIEF.md.
- [x] D2. Fixed from `/code-review`: duplicate citation popover ids when a source is cited more than once, "Articles used" listing every article, sources.json re-read per citation, and a static `aria-expanded`.
- [ ] D3. Replay demo question picker — the player renders only `traces[0]`, the serialized `data-traces` attribute is unused, and the intro says "Pick a question". Build a switcher when the exporter adds multiple real traces. (Antigravity)
- [ ] D4. Commit `package-lock.json` for reproducible installs. (Antigravity)
