# Design Brief — Forest → Earth → Water

For the UI builder (Antigravity). This is direction + starting values, not final CSS — refine freely, but keep the **concept, the biome order, and the cohesion rules**.

## Concept

A vertical journey down the page through three natural biomes, **dark at the top, lighter toward the bottom**:

```
🌲 FOREST  (green, deepest)  ──►  🟤 EARTH (warm brown/clay)  ──►  🌊 WATER (blue, lightest, open)
   roots / foundations            where things are built            flow, grounded answers, horizon
```

It ties straight to the brand: *grounded* — rooted in earth, answers that flow and cite their sources, everything connected. The signature **RAG demo lives in the water zone** as the climax: the journey ends at the water where the answers stream.

Section → biome is data (`content/sections.json`): forest = `hero`, `about`; earth = `work`, `experience`, `skills`, `more`; water = `demo`, `contact`.

## The #1 risk: looking disjointed. Four cohesion rules (keep all four)

1. **One continuous background gradient** runs the whole page (forest green → olive → brown → teal → water blue). Each section is transparent over it, so colour **morphs**, never cuts. The dark→light journey is this gradient's luminance rising top to bottom.
2. **A "flow" line** — one SVG path (roots → stream → river) threads the full page height down a margin, its colour shifting with the biome. It is the visual thread that stitches sections together.
3. **Blend the seams.** Between two biomes, overlap a ~half-screen gradient band (forest dissolving into earth), never a hard edge.
4. **One of everything shared:** one type system, one motion language, one text-ink/paper relationship, consistent spacing. Only the biome hue changes.

Accents form a natural arc (green → amber → cyan) at similar saturation so they feel like one family, not three themes.

## Palette (starting values — tune for AA contrast)

**Light theme** (moody natural tones; water zone lightens toward the footer, text flips pale→ink as its background crosses ~60% luminance):

| Biome | bg | text | muted | accent |
|---|---|---|---|---|
| 🌲 Forest | `#16281E` | `#EAF1EA` | `#9DB3A4` | `#7FB069` |
| 🟤 Earth | `#2C2017` | `#F3EADF` | `#BBA891` | `#C8873F` |
| 🌊 Water | `#184A5A` → `#CFE8EE` | `#E9F6FA` / `#123038` | `#9DBEC7` | `#3AA6B9` |

**Dark theme** (toggle; also the default when the OS prefers dark):

| Biome | bg | text | muted | accent |
|---|---|---|---|---|
| 🌲 Forest | `#0C140F` | `#DCE7DD` | `#7E9384` | `#8FBF79` |
| 🟤 Earth | `#15100B` | `#ECE1D4` | `#A08D77` | `#D8954A` |
| 🌊 Water | `#0B1E25` | `#DCEAEE` | `#7FA0A9` | `#49B6C9` |

Numbers/metrics: mono font, `tabular-nums`, in the biome's accent.

## Typography

- **Display (headings):** a serif with full Vietnamese diacritics — Newsreader, Source Serif 4, or Lora.
- **Body:** **Be Vietnam Pro** (purpose-built for Vietnamese) or Inter.
- **Numbers / code / terminal bits:** JetBrains Mono or IBM Plex Mono.
- Self-host the fonts (Fontsource); verify every glyph renders with Vietnamese tone marks.

## Motion (reinforces meaning; never decoration)

- Scroll-driven section reveals; the flow-line "draws" as you scroll.
- **Metrics count up** to their value on first view (97.7%, 86.4%, 24h→<30s).
- Citation superscripts: hover/focus/tap → popover (native HTML `popover`; keyboard + Esc).
- **RAG demo** = the showpiece: Play / Next-step / speed; entry-point similarity bars fill; graph **draws its edges** and flags articles "found via graph"; rerank rows slide to new ranks; the answer streams in; guardrail counters.
- **Honour `prefers-reduced-motion`**: no count-up, no slides — show final state at once.

## Dark mode & accessibility

- Dark-mode toggle, defaulting to the OS preference; persist the choice.
- AA contrast for text vs its biome background in **both** themes (the water zone's light end needs ink text).
- Visible focus rings; popovers and the demo player fully keyboard-operable; `alt`/`aria-label` on images and SVGs; respect reduced motion.

## Non-negotiables

Every number on the page must keep its citation (`[[c:id]]` → superscript + References). That "measured, not claimed" honesty **is** the brand — do not drop citations for visual cleanliness.
