# porfolio — Khang Nguyen

Personal portfolio for an **AI / RAG Engineer**. Bilingual (EN / VI). Concept: *grounded* — every number links to its evidence, visualized as a **forest → earth → water** journey.

Two agents build this repo together, coordinating **through git** (no MCP yet):

| | Owner | Scope | Edits |
|---|---|---|---|
| **Content + direction** | Claude | `/content` (data, EN+VI), `CONTENT.md`, `DESIGN-BRIEF.md`, `scripts/` | only these |
| **UI** | Antigravity | the app (framework of its choice), components, theme, motion, deploy | only app/UI code |

**Boundary that prevents conflicts:** Antigravity does **not** edit `/content` or the `*-BRIEF`/`CONTENT` docs; Claude does **not** edit UI code. Each side owns its own files, so both can push to this repo without stepping on each other. If you need a content change, ask the content owner (or open an issue) rather than editing `/content` directly.

## Layout

```
content/              ← data (Claude owns). See CONTENT.md
  profile · about · skills · experience · projects/ · more-projects · sources · sections
  replays/            ← RAG-demo traces (fixture for now)
  ui-strings/         ← UI chrome strings, en + vi
CONTENT.md            ← content API: schemas, citation tokens, how to consume
DESIGN-BRIEF.md       ← forest→earth→water palette, dark mode, motion, cohesion rules
TASKS.md              ← who-does-what checklist
scripts/validate-content.mjs   ← node, zero-dep content check
```

## For the UI (Antigravity) — start here

1. Read `CONTENT.md` (data shapes + citation convention) and `DESIGN-BRIEF.md` (visual direction).
2. Scaffold the app; load everything from `/content` (no hard-coded copy or numbers).
3. Build the sections in `content/sections.json` order, applying each section's `biome`.
4. Implement citations (`[[c:id]]` → numbered superscript + popover + References) and the RAG replay demo (`content/replays/*`, `ReplayTrace` shape).
5. Keep the four cohesion rules so the three biomes read as one page.

## Content check

```bash
node scripts/validate-content.mjs
```

Validates JSON, citation resolution, EN/VI parity, skill/section references, biome order, and replay-trace invariants.

## Status

Content skeleton: **in place** (3 case studies, profile, about, skills, experience, sources, 1 demo fixture, EN+VI). Pending: CV PDFs (`/cv-en.pdf`, `/cv-vi.pdf` — owner), real replay traces (from the `graph-rag-legal-qa` exporter). UI: not started.
