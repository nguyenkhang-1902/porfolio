# Content API — `/content`

All portfolio content lives in `/content` as framework-neutral JSON (+ two i18n string files). The UI (Antigravity) reads these files and renders them. **The UI never hard-codes copy or numbers** — everything comes from here.

Run `node scripts/validate-content.mjs` after any content edit; CI should too.

## Conventions

- **Localized value (`L10n`)** — any bilingual text is `{ "en": "...", "vi": "..." }`. Values may be a string or an array of strings. The validator fails if one locale is filled and the other is empty.
- **Markdown inline** — text may contain inline markdown: `**bold**`, `` `code` ``. Render it. Block-level is expressed as arrays (see *body* below), not raw newlines.
- **Citation token `[[c:source-id]]`** — placed in copy right after a claim. The UI replaces it with a superscript number that, on hover/focus/tap, opens a popover showing the source's `label` + a link to `url`. Number by **order of first appearance** within the rendered page; repeated ids keep their number. At the end of a page that has citations, render a **References** list. `source-id` must exist in `sources.json` (validator enforces).
- **Explicit `cite` fields** (not tokens) — `metric.cite`, `chart.cite`, `about.metrics[].cite`, `experience.roles[].cite`. Same source ids; `null` means no citation.

## Files

| File | Shape |
|---|---|
| `profile.json` | `name`, `role`/`location`/`eyebrow`/`tagline`/`intro`/`availability` (L10n), `cv` (L10n paths), `links` (`github`, `linkedin`, `email`\|null) |
| `about.json` | `bio`, `currentlyBuilding` (L10n), `metrics[]` = `{ value, label(L10n), cite\|null }` |
| `skills.json` | `evidence{}` = `{ label(L10n), target }` where target is `{type:"project",id}` \| `{type:"section",id}` \| `{type:"external",url}`; `groups[]` = `{ title(L10n), skills[] = { name, evidence:[evidenceKey] } }`. `name` is a plain string (technical term, same both languages). |
| `experience.json` | `roles[]` = `{ company, title, period, location, summary (L10n), cite, highlights[] (L10n, inline markdown) }` |
| `projects/<id>.json` | one case study — see below. Filename = `id`. |
| `more-projects.json` | `[{ name, url, stack, description(L10n) }]` |
| `sources.json` | `{ "<id>": { kind, url, label(L10n) } }`. `kind` ∈ benchmark \| report \| repo \| external |
| `sections.json` | `order[]` + `sections{ <id>: { biome, title(L10n) } }`. Drives page order & palette — see DESIGN-BRIEF.md |
| `ui-strings/en.json`, `vi.json` | UI chrome strings (nav, buttons, demo step labels…). **Same key set in both.** |
| `replays/<id>.json` | a `ReplayTrace` for the RAG demo — see below |

### `projects/<id>.json`

```
id, order, title(L10n), summary(L10n), repo(url),
stack: string[],                      // technical, not localized
pipeline(L10n of string[]),           // ordered stages, render as A → B → C
metric: { value, label(L10n), cite },
chart?: { title(L10n), cite, unit, bars: [{ label(L10n), value:number }] },  // optional; horizontal bars, 0..100 by `value`
sections: [ { heading(L10n), body(L10n of string[]) } ]   // Problem / Approach / Results / Limits
```

`body` is an **array of lines**. A line starting with `- ` is a bullet; consecutive bullets form one list. Other lines are paragraphs. Lines may contain `[[c:id]]` and inline markdown.

### `replays/<id>.json` (`ReplayTrace`)

The RAG demo replays a real run of the Graph RAG pipeline, step by step. The current file is a **development fixture** (`"fixture": true`) — real traces come later from an exporter in the `graph-rag-legal-qa` repo. Shape (`schema_version: 1`):

```
id, kind: "lookup"|"multi_hop"|"out_of_scope"|"temporal", fixture?:bool,
question:{vi,en}, run:{date,source_commit,embedder,reranker|null,model,hardware},
steps:{
  embed:{ms},
  entry_points:{ms, items:[{article_id,score}]},
  traversal: null | {ms, edges:[{from_article_id,to_id,relationship_type}], added_ids:[]},
  rerank:    null | {ms, before:[article_id], after:[{article_id,score}]},
  answer:{ms, text_vi, summary_en},
  guardrails:{hallucinated_citations:[], temporal_warnings:[{so_hieu,message}]}
},
articles:{ "<article_id>": {title, excerpt, url|null, is_external} }
```

Render order: ① embed ② entry points (similarity bars) ③ graph traversal (`added_ids` = articles **found via graph**, mark them) ④ rerank (rows reorder) ⑤ answer (streams in; `articles` used become citation chips) ⑥ guardrails. A `null` step renders as "skipped". Under `prefers-reduced-motion`, show all steps at once. Hide any `fixture:true` trace in production builds.
