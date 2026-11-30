import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getProjects, getSources } from '../src/lib/content';
import { CitationManager, renderRichText } from '../src/lib/citations';

describe('Site & Content Parity', () => {
  it('has identical project sets in EN and VI', () => {
    const projects = getProjects();
    expect(projects.length).toBe(3);
    for (const p of projects) {
      expect(p.title.en).toBeTruthy();
      expect(p.title.vi).toBeTruthy();
      expect(p.summary.en).toBeTruthy();
      expect(p.summary.vi).toBeTruthy();
      expect(p.sections.length).toBeGreaterThan(0);
      for (const s of p.sections) {
        expect(s.heading.en).toBeTruthy();
        expect(s.heading.vi).toBeTruthy();
        expect(s.body.en.length).toBeGreaterThan(0);
        expect(s.body.vi.length).toBeGreaterThan(0);
      }
    }
  });

  it('resolves every citation token to sources.json', () => {
    const sources = getSources();
    const sourceKeys = new Set(Object.keys(sources));
    const projects = getProjects();

    for (const p of projects) {
      if (p.metric.cite) {
        expect(sourceKeys.has(p.metric.cite)).toBe(true);
      }
      if (p.chart?.cite) {
        expect(sourceKeys.has(p.chart.cite)).toBe(true);
      }
      for (const s of p.sections) {
        for (const line of [...s.body.en, ...s.body.vi]) {
          const matches = line.matchAll(/\[\[c:([a-z0-9-]+)\]\]/g);
          for (const m of matches) {
            expect(sourceKeys.has(m[1])).toBe(true);
          }
        }
      }
    }
  });

  it('generates non-empty references for pages containing citations', () => {
    const manager = new CitationManager();
    const projects = getProjects();
    const p1 = projects[0];

    // Simulate rendering p1 sections
    for (const s of p1.sections) {
      for (const line of s.body.en) {
        renderRichText(line, 'en', manager);
      }
    }

    const citations = manager.getCitations();
    expect(citations.length).toBeGreaterThan(0);
    expect(citations[0].number).toBe(1);
    expect(citations[0].source.url).toMatch(/^https?:\/\//);
  });
});

describe('Static Build Verification', () => {
  const distDir = path.resolve(process.cwd(), 'dist');

  it('dist contains all expected pages', () => {
    expect(fs.existsSync(path.join(distDir, 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'vi', 'index.html'))).toBe(true);

    const projects = getProjects();
    for (const p of projects) {
      expect(fs.existsSync(path.join(distDir, 'work', p.id, 'index.html'))).toBe(true);
      expect(fs.existsSync(path.join(distDir, 'vi', 'work', p.id, 'index.html'))).toBe(true);
    }
  });

  it('dist index.html has valid HTML language and title', () => {
    const enHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    expect(enHtml).toContain('lang="en"');
    expect(enHtml).toContain('Khang Nguyen');

    const viHtml = fs.readFileSync(path.join(distDir, 'vi', 'index.html'), 'utf8');
    expect(viHtml).toContain('lang="vi"');
    expect(viHtml).toContain('Khang Nguyen');
  });

  it('dist case studies contain pipeline and metric', () => {
    const caseHtml = fs.readFileSync(
      path.join(distDir, 'work', 'graph-rag-legal-qa', 'index.html'),
      'utf8'
    );
    expect(caseHtml).toContain('pipeline-track');
    expect(caseHtml).toContain('86.4%');
    expect(caseHtml).toContain('references-section');
  });
});
