export type Locale = 'en' | 'vi';

export type L10n<T = string> = {
  en: T;
  vi: T;
};

export interface Profile {
  name: string;
  role: L10n;
  location: L10n;
  eyebrow: L10n;
  tagline: L10n;
  intro: L10n;
  availability: L10n;
  cv: L10n;
  links: {
    github: string;
    linkedin: string;
    email: string | null;
  };
}

export interface MetricItem {
  value: string;
  label: L10n;
  cite: string | null;
}

export interface About {
  bio: L10n;
  currentlyBuilding: L10n;
  metrics: MetricItem[];
}

export interface EvidenceTarget {
  type: 'project' | 'section' | 'external';
  id?: string;
  url?: string;
}

export interface EvidenceItem {
  label: L10n;
  target: EvidenceTarget;
}

export interface SkillItem {
  name: string;
  evidence: string[];
}

export interface SkillGroup {
  title: L10n;
  skills: SkillItem[];
}

export interface SkillsData {
  evidence: Record<string, EvidenceItem>;
  groups: SkillGroup[];
}

export interface ExperienceRole {
  company: string;
  title: L10n;
  period: L10n;
  location: string;
  cite: string | null;
  summary: L10n;
  highlights: L10n[];
}

export interface ExperienceData {
  roles: ExperienceRole[];
}

export interface ChartBar {
  label: L10n;
  value: number;
}

export interface ProjectChart {
  title: L10n;
  cite: string | null;
  unit: string;
  bars: ChartBar[];
}

export interface ProjectSection {
  heading: L10n;
  body: L10n<string[]>;
}

export interface Project {
  id: string;
  order: number;
  title: L10n;
  summary: L10n;
  repo: string;
  stack: string[];
  pipeline: L10n<string[]>;
  metric: MetricItem;
  chart?: ProjectChart;
  sections: ProjectSection[];
}

export interface MoreProject {
  name: string;
  url: string;
  stack: string;
  description: L10n;
}

export interface Source {
  kind: 'benchmark' | 'report' | 'repo' | 'external';
  url: string;
  label: L10n;
}

export type Biome = 'forest' | 'earth' | 'water';

export interface SectionMeta {
  biome: Biome;
  title: L10n;
}

export interface SectionsData {
  order: string[];
  sections: Record<string, SectionMeta>;
}

export type UiStrings = Record<string, string>;

export interface ReplayTrace {
  schema_version: number;
  id: string;
  kind: 'lookup' | 'multi_hop' | 'out_of_scope' | 'temporal';
  fixture?: boolean;
  question: {
    vi: string;
    en: string;
  };
  run: {
    date: string;
    source_commit: string;
    embedder: string;
    reranker: string | null;
    model: string;
    hardware: string;
  };
  steps: {
    embed: { ms: number };
    entry_points: {
      ms: number;
      items: Array<{ article_id: string; score: number }>;
    };
    traversal: null | {
      ms: number;
      edges: Array<{
        from_article_id: string;
        to_id: string;
        relationship_type: string;
      }>;
      added_ids: string[];
    };
    rerank: null | {
      ms: number;
      before: string[];
      after: Array<{ article_id: string; score: number }>;
    };
    answer: {
      ms: number;
      text_vi: string;
      summary_en: string;
    };
    guardrails: {
      hallucinated_citations: string[];
      temporal_warnings: Array<{ so_hieu: string; message: string }>;
    };
  };
  articles: Record<
    string,
    {
      title: string;
      excerpt: string;
      url: string | null;
      is_external: boolean;
    }
  >;
}
