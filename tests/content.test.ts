import { describe, it, expect } from 'vitest';
import {
  getProfile,
  getAbout,
  getSkills,
  getExperience,
  getProjects,
  getMoreProjects,
  getSources,
  getSections,
  getUiStrings,
  getReplayTraces,
} from '../src/lib/content';
import { CitationManager, renderRichText, renderBodyLines } from '../src/lib/citations';

describe('Content loader', () => {
  it('loads profile correctly', () => {
    const profile = getProfile();
    expect(profile.name).toBe('Khang Nguyen');
    expect(profile.role.en).toBe('AI / RAG Engineer');
  });

  it('loads about, skills, experience, projects', () => {
    const about = getAbout();
    expect(about.metrics.length).toBeGreaterThan(0);

    const skills = getSkills();
    expect(skills.groups.length).toBeGreaterThan(0);

    const exp = getExperience();
    expect(exp.roles.length).toBeGreaterThan(0);

    const projects = getProjects();
    expect(projects.length).toBe(3);
    expect(projects[0].id).toBe('graph-rag-legal-qa');

    const more = getMoreProjects();
    expect(more.length).toBeGreaterThan(0);

    const sources = getSources();
    expect(Object.keys(sources).length).toBeGreaterThan(5);

    const sections = getSections();
    expect(sections.order.length).toBe(8);

    const enStrings = getUiStrings('en');
    const viStrings = getUiStrings('vi');
    expect(enStrings['site.title']).toBeDefined();
    expect(viStrings['site.title']).toBeDefined();

    const traces = getReplayTraces(true);
    expect(traces.length).toBeGreaterThan(0);
  });
});

describe('Citation manager and renderer', () => {
  it('numbers citations by order of appearance and deduplicates', () => {
    const manager = new CitationManager();
    const text = 'Testing [[c:ragbot-recall4]] and again [[c:ragbot-recall4]] and next [[c:graphrag-qa-accuracy]].';
    const html = renderRichText(text, 'en', manager);

    expect(html).toContain('cite-popover-1');
    expect(html).toContain('cite-popover-2');
    const citations = manager.getCitations();
    expect(citations.length).toBe(2);
    expect(citations[0].id).toBe('ragbot-recall4');
    expect(citations[0].number).toBe(1);
    expect(citations[1].id).toBe('graphrag-qa-accuracy');
    expect(citations[1].number).toBe(2);
  });

  it('renders body lines into paragraphs and lists', () => {
    const manager = new CitationManager();
    const lines = [
      'First paragraph.',
      '- First bullet with **bold**',
      '- Second bullet with `code` and [[c:graphrag-corpus]]',
      'Second paragraph.',
    ];
    const html = renderBodyLines(lines, 'vi', manager);
    expect(html).toContain('<p class="content-p">First paragraph.</p>');
    expect(html).toContain('<ul class="content-list">');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<p class="content-p">Second paragraph.</p>');
  });
});
