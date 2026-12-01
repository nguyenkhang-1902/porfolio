import { getSources } from './content';
import type { Locale, Source } from './types';

export interface PageCitation {
  number: number;
  id: string;
  source: Source;
}

export class CitationManager {
  private sources: Record<string, Source>;
  private order: PageCitation[] = [];
  private idToNum = new Map<string, number>();

  constructor(sources?: Record<string, Source>) {
    this.sources = sources || getSources();
  }

  register(id: string): number | null {
    if (!id || !this.sources[id]) {
      return null;
    }
    if (this.idToNum.has(id)) {
      return this.idToNum.get(id)!;
    }
    const num = this.order.length + 1;
    const citation: PageCitation = {
      number: num,
      id,
      source: this.sources[id],
    };
    this.order.push(citation);
    this.idToNum.set(id, num);
    return num;
  }

  getSource(id: string): Source | undefined {
    return this.sources[id];
  }

  getCitations(): PageCitation[] {
    return [...this.order];
  }

  hasCitations(): boolean {
    return this.order.length > 0;
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderInlineMarkdown(str: string): string {
  // First escape basic HTML
  let out = escapeHtml(str);

  // Inline code: `code`
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold: **bold**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Italic: *italic* (not part of **)
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');

  return out;
}

// Each rendered citation popover needs a DOM id that is unique even when the
// same source is cited several times on one page — otherwise every repeated
// superscript's popovertarget resolves to the first match. A module-level
// counter guarantees uniqueness; the displayed [number] still reflects the
// citation's order.
let popoverCounter = 0;

export function renderCitationButton(
  num: number,
  _id: string,
  source: Source,
  locale: Locale,
  viewSourceText: string = 'View source'
): string {
  const label = source.label[locale] || source.label.en;
  const kind = source.kind;
  const popoverId = `cite-popover-${++popoverCounter}`;

  return `<span class="cite-anchor"><button type="button" class="cite-btn" popovertarget="${popoverId}" aria-label="Citation [${num}]: ${escapeHtml(label)}" title="${escapeHtml(label)}"><sup class="cite-sup">[${num}]</sup></button><span id="${popoverId}" popover="auto" class="cite-popover"><span class="cite-popover-meta"><span class="cite-badge ${kind}">${kind}</span><span class="cite-num">[${num}]</span></span><span class="cite-popover-label">${escapeHtml(label)}</span><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer" class="cite-popover-link">${escapeHtml(viewSourceText)} <span aria-hidden="true">&rarr;</span></a></span></span>`;
}

export function renderRichText(
  text: string,
  locale: Locale,
  manager: CitationManager,
  viewSourceText: string = 'View source'
): string {
  // Extract [[c:id]] tokens, replace with citation buttons.
  const CITE_REGEX = /\[\[c:([a-z0-9-]+)\]\]/g;

  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CITE_REGEX.exec(text)) !== null) {
    const before = text.slice(lastIndex, match.index);
    if (before) {
      parts.push(renderInlineMarkdown(before));
    }
    const id = match[1];
    const num = manager.register(id);
    const src = manager.getSource(id);
    if (num !== null && src) {
      parts.push(renderCitationButton(num, id, src, locale, viewSourceText));
    }
    lastIndex = match.index + match[0].length;
  }

  const remainder = text.slice(lastIndex);
  if (remainder) {
    parts.push(renderInlineMarkdown(remainder));
  }

  return parts.join('');
}

export function renderBodyLines(
  lines: string[],
  locale: Locale,
  manager: CitationManager,
  viewSourceText: string = 'View source'
): string {
  const htmlParts: string[] = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      if (!inList) {
        htmlParts.push('<ul class="content-list">');
        inList = true;
      }
      const itemText = trimmed.slice(2);
      const renderedItem = renderRichText(itemText, locale, manager, viewSourceText);
      htmlParts.push(`<li>${renderedItem}</li>`);
    } else {
      if (inList) {
        htmlParts.push('</ul>');
        inList = false;
      }
      if (trimmed.length > 0) {
        const renderedPara = renderRichText(trimmed, locale, manager, viewSourceText);
        htmlParts.push(`<p class="content-p">${renderedPara}</p>`);
      }
    }
  }

  if (inList) {
    htmlParts.push('</ul>');
  }

  return htmlParts.join('\n');
}
