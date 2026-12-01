// Zero-dependency content integrity check. Run: node scripts/validate-content.mjs
// Verifies: valid JSON, every [[c:id]] / cite resolves to a source, EN/VI parity,
// skill evidence + section refs, biome order, and replay-trace invariants.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'content');
const errors = [];
const err = (m) => errors.push(m);
const rel = (f) => relative(ROOT, f).replace(/\\/g, '/');

function listJson(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listJson(p));
    else if (name.endsWith('.json')) out.push(p);
  }
  return out;
}

const files = listJson(CONTENT);
const data = {};
for (const f of files) {
  try { data[f] = JSON.parse(readFileSync(f, 'utf8')); }
  catch (e) { err(`${rel(f)}: invalid JSON — ${e.message}`); }
}
const at = (...p) => data[join(CONTENT, ...p)];

const sources = at('sources.json') || {};
const sourceIds = new Set(Object.keys(sources));
const checkCite = (id, where) => { if (id != null && !sourceIds.has(id)) err(`${where}: cite "${id}" has no source`); };

const CITE_RE = /\[\[c:([a-z0-9-]+)\]\]|\]\(c:([a-z0-9-]+)\)/g;
function walk(node, f, path) {
  if (typeof node === 'string') {
    for (const m of node.matchAll(CITE_RE)) { const cid = m[1] || m[2]; if (!sourceIds.has(cid)) err(`${rel(f)} ${path}: citation c:${cid} has no source`); }
    return;
  }
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, f, `${path}[${i}]`));
  if (node && typeof node === 'object') {
    if ('en' in node || 'vi' in node) {
      if (!('en' in node) || !('vi' in node)) err(`${rel(f)} ${path}: localized value missing en or vi`);
      else {
        const a = node.en, b = node.vi;
        if (typeof a === 'string' && typeof b === 'string') {
          if ((a.trim() === '') !== (b.trim() === '')) err(`${rel(f)} ${path}: one locale empty, the other not`);
        } else if (Array.isArray(a) && Array.isArray(b)) {
          if ((a.length === 0) !== (b.length === 0)) err(`${rel(f)} ${path}: one locale list empty, the other not`);
          [...a, ...b].forEach((s) => { if (typeof s === 'string' && s.trim() === '') err(`${rel(f)} ${path}: empty list item`); });
        }
      }
    }
    for (const [k, v] of Object.entries(node)) walk(v, f, `${path}.${k}`);
  }
}
for (const f of files) if (data[f] && !f.includes('ui-strings')) walk(data[f], f, '');

// ui-strings: en/vi must share the same keys
const uiEn = at('ui-strings', 'en.json'), uiVi = at('ui-strings', 'vi.json');
if (uiEn && uiVi) {
  const ek = Object.keys(uiEn).sort().join(','), vk = Object.keys(uiVi).sort().join(',');
  if (ek !== vk) err('ui-strings: en.json and vi.json have different keys');
}

// explicit cite fields
(at('about.json')?.metrics || []).forEach((m, i) => checkCite(m.cite, `about.json metrics[${i}]`));
(at('experience.json')?.roles || []).forEach((r, i) => checkCite(r.cite, `experience.json roles[${i}]`));

// projects
const projects = files.filter((f) => f.includes(join('content', 'projects'))).map((f) => ({ f, d: data[f] })).filter((x) => x.d);
const projectIds = new Set();
for (const { f, d } of projects) {
  if (!d.id) err(`${rel(f)}: missing id`);
  else { projectIds.add(d.id); if (!f.endsWith(d.id + '.json')) err(`${rel(f)}: id "${d.id}" does not match filename`); }
  checkCite(d.metric?.cite, `${rel(f)} metric`);
  if (d.chart) checkCite(d.chart.cite, `${rel(f)} chart`);
}
const orders = projects.map((x) => x.d.order);
if (new Set(orders).size !== orders.length) err('projects: duplicate order values');

// sections + biome monotonicity
const sections = at('sections.json');
const secMap = sections?.sections || {};
const RANK = { forest: 0, earth: 1, water: 2 };
let prev = -1;
for (const id of sections?.order || []) {
  if (!(id in secMap)) { err(`sections.json: order id "${id}" has no section`); continue; }
  const b = secMap[id].biome;
  if (!(b in RANK)) { err(`sections.json: section "${id}" bad biome "${b}"`); continue; }
  if (RANK[b] < prev) err(`sections.json: biome not monotonic (forest->earth->water) at "${id}"`);
  prev = Math.max(prev, RANK[b]);
}

// skills evidence + targets
const skills = at('skills.json');
const evKeys = new Set(Object.keys(skills?.evidence || {}));
for (const [k, ev] of Object.entries(skills?.evidence || {})) {
  const t = ev.target || {};
  if (t.type === 'project' && !projectIds.has(t.id)) err(`skills.json evidence "${k}": project "${t.id}" not found`);
  if (t.type === 'section' && !(t.id in secMap)) err(`skills.json evidence "${k}": section "${t.id}" not found`);
  if (t.type === 'external' && !t.url) err(`skills.json evidence "${k}": external target missing url`);
}
for (const g of skills?.groups || []) for (const s of g.skills || []) for (const e of s.evidence || []) if (!evKeys.has(e)) err(`skills.json: evidence key "${e}" is not defined`);

// replay traces
for (const f of files.filter((x) => x.includes(join('content', 'replays')))) {
  const t = data[f]; if (!t) continue;
  if (t.schema_version !== 1) err(`${rel(f)}: schema_version must be 1`);
  const s = t.steps || {}, arts = t.articles || {}, refd = new Set();
  (s.entry_points?.items || []).forEach((x) => refd.add(x.article_id));
  if (s.traversal) { (s.traversal.added_ids || []).forEach((x) => refd.add(x)); (s.traversal.edges || []).forEach((e) => refd.add(e.from_article_id)); }
  if (s.rerank) { (s.rerank.before || []).forEach((x) => refd.add(x)); (s.rerank.after || []).forEach((x) => refd.add(x.article_id)); }
  for (const id of refd) if (!Object.hasOwn(arts, id)) err(`${rel(f)}: article "${id}" referenced in steps but missing from articles`);
  if (t.kind === 'multi_hop' && !(s.traversal?.added_ids?.length)) err(`${rel(f)}: multi_hop trace needs a non-empty traversal.added_ids`);
}

if (errors.length) {
  console.error(`✗ ${errors.length} content error(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ content OK — ${files.length} JSON files, ${sourceIds.size} sources, ${projectIds.size} projects`);
