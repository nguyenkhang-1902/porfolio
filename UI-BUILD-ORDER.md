# UI Build Order — for the UI agent (quota-aware)

Read this with `README.md`, `CONTENT.md` and `DESIGN-BRIEF.md`. It tells you **what order to build in** so a limited build budget buys the most finished site.

## Principle

Harmony comes from **restraint + consistency** — one motif, a small motion toolkit — **not** from many plugins. Two references the owner likes prove it: `phamanh.pmedia.vn` is just **GSAP + ScrollTrigger + Lenis + one "film timeline" motif**; `my-portfolio-nxh.vercel.app` is pinned-scroll + a terminal motif. Small toolkit, one idea, applied everywhere.

Our motif is set in `DESIGN-BRIEF.md`: the **forest → earth → water** journey + one flow-line.

**Golden rule:** finish Phase 0 + 1 into a complete, shippable site **before any animation**. If the budget runs out, the site is still real and usable.

## Phases — one per session, commit after each

| Phase | Build | Why here |
|---|---|---|
| **0. Design system** | Tokens (biome palette + dark mode from DESIGN-BRIEF), type scale, spacing, the **one continuous background gradient**, base layout container | Cheap, but ~80% of the harmony. Everything later inherits it. |
| **1. Static skeleton — NO animation** | Every section from `/content` in `sections.json` order; responsive (test 375 px); dark-mode toggle (default to OS); citations (`[[c:id]]` → superscript + native `popover` + References); case-study pages (pipeline + chart); i18n (strings from `content/ui-strings`) | The "if budget dies here, it's still a real portfolio" milestone. |
| **2. Cheap motion — CSS/native only** | Scroll reveals (`animation-timeline: view()` + IntersectionObserver fallback); metric count-up (IntersectionObserver + rAF); hover states; the flow-line; smooth scroll (CSS `scroll-behavior` or Lenis) | ~90% of the "wow" for ~10% of the cost. No GSAP yet. |
| **3. Heavy pieces — one at a time** | (a) RAG **replay demo** player (consume `ReplayTrace`; the signature — worth the budget); (b) flow-line draw-on-scroll; (c) **one** GSAP ScrollTrigger pin at a biome transition | Spend budget deliberately, each in its own session. |
| **4. Polish & deploy** | OG image + meta, favicon, perf pass, a11y (AA contrast per biome, focus, keyboard, alt/aria), deploy | Last. |

## Motion budget — cheapest technique per effect

| Want | Use (cheap) | Avoid |
|---|---|---|
| Section reveal on scroll | CSS `animation-timeline: view()` / IntersectionObserver | GSAP on every element |
| Number count-up | ~20 lines: IntersectionObserver + rAF | a counter plugin |
| Citation popover | native HTML `popover` | a tooltip library |
| Background colour morph | one fixed CSS `linear-gradient` layer | canvas / WebGL |
| Smooth scroll | CSS `scroll-behavior`; or **Lenis** (one small lib) | several scroll libs |
| Charts | build-time SVG/HTML bars (data already in `/content`) | a chart library |
| Pin / biome transition | **one** GSAP ScrollTrigger pin | pinning every section |
| 3D | **skip entirely** | Three.js / React Three Fiber |

## Budget rules

1. **Follow the specs; don't explore.** `DESIGN-BRIEF.md` already fixes colours and motion — transcribe them. Open-ended exploration is the biggest budget sink.
2. **One phase per session, commit before moving on.** Copy is already in `/content`, so you never write content.
3. **Decide the stack up front** so you don't spend budget comparing options: a lean framework (Astro or Vite), **CSS-first** motion, **at most two** motion libs (Lenis in Phase 2, GSAP only in Phase 3). Fewer dependencies = less setup + better performance.
4. **Reuse components** for repeated things (project cards, metric tiles) — build once.
5. **No scope creep:** no 3D, no plugin zoo, no animating before the skeleton exists.

## Don't

- Jump straight to animation before Phase 0 + 1 exist.
- Add a library for something CSS or ~20 lines of vanilla JS can do.
- Edit `/content` or re-write copy — it is the content owner's lane.
