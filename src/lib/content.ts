import fs from 'node:fs';
import path from 'node:path';
import type {
  Locale,
  Profile,
  About,
  SkillsData,
  ExperienceData,
  Project,
  MoreProject,
  Source,
  SectionsData,
  UiStrings,
  ReplayTrace,
} from './types';

const CONTENT_DIR = path.resolve(process.cwd(), 'content');

function readJson<T>(...segments: string[]): T {
  const filePath = path.join(CONTENT_DIR, ...segments);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

export function getProfile(): Profile {
  return readJson<Profile>('profile.json');
}

export function getAbout(): About {
  return readJson<About>('about.json');
}

export function getSkills(): SkillsData {
  return readJson<SkillsData>('skills.json');
}

export function getExperience(): ExperienceData {
  return readJson<ExperienceData>('experience.json');
}

export function getProjects(): Project[] {
  const projectsDir = path.join(CONTENT_DIR, 'projects');
  if (!fs.existsSync(projectsDir)) return [];
  const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.json'));
  const projects = files.map((f) => readJson<Project>('projects', f));
  return projects.sort((a, b) => a.order - b.order);
}

export function getProject(id: string): Project | undefined {
  const projects = getProjects();
  return projects.find((p) => p.id === id);
}

export function getMoreProjects(): MoreProject[] {
  return readJson<MoreProject[]>('more-projects.json');
}

export function getSources(): Record<string, Source> {
  return readJson<Record<string, Source>>('sources.json');
}

export function getSections(): SectionsData {
  return readJson<SectionsData>('sections.json');
}

export function getUiStrings(locale: Locale): UiStrings {
  return readJson<UiStrings>('ui-strings', `${locale}.json`);
}

export function getReplayTraces(includeFixture = true): ReplayTrace[] {
  const replaysDir = path.join(CONTENT_DIR, 'replays');
  if (!fs.existsSync(replaysDir)) return [];
  const files = fs.readdirSync(replaysDir).filter((f) => f.endsWith('.json'));
  const traces = files.map((f) => readJson<ReplayTrace>('replays', f));
  if (includeFixture) {
    return traces;
  }
  return traces.filter((t) => !t.fixture);
}
