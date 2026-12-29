import type { ReactNode } from 'react';

export type Locale = 'en' | 'ru';

export type ProjectKey =
  | 'racing'
  | 'finance'
  | 'desk'
  | 'buyer'
  | 'todo'
  | 'withdraw'
  | 'catalog'
  | 'tariffs';

export type StackKey = 'react' | 'angular' | 'vue' | 'next' | '3d';

export type FilterKey = 'all' | StackKey;

export interface Project {
  key: ProjectKey;
  stacks: readonly StackKey[];
  demo: string;
  code: string;
  tags: readonly string[];
  preview: string;
  shots: readonly string[];
  chipCode: boolean;
  statTests: number;
}

export interface MetaCopy {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogAlt: string;
  jobTitle: string;
}

export interface CaseCopy {
  kicker: string;
  lead: string;
  points: readonly [string, string, string];
  role: string;
  tests: string | null;
}

export interface ProjectCopy {
  title: string;
  text: string;
  chip: string;
  shotAlt: string;
  case: CaseCopy;
  gallery: readonly string[];
}

export interface ApproachItem {
  title: string;
  text: string;
}

export interface StatLabel {
  years: string;
  demos: string;
  stacks: string;
  tests: string;
  repos: readonly [string, string, string];
  stars: readonly [string, string, string];
}

export interface ContactFact {
  label: string;
  value: string;
}

export interface ContactErrorCopy {
  name: string;
  email: string;
  message: string;
  consent: string;
}

export interface ContactFormCopy {
  title: string;
  lead: string;
  name: string;
  email: string;
  company: string;
  type: string;
  types: readonly [string, string, string];
  message: string;
  messageHint: string;
  consent: string;
  submit: string;
  sending: string;
  successTitle: string;
  successLead: string;
  errorTitle: string;
  errorLead: string;
  byMail: string;
  byTelegram: string;
  note: ReactNode;
  errors: ContactErrorCopy;
}

export interface SiteContent {
  meta: MetaCopy;
  role: string;
  skip: string;
  nav: { label: string; projects: string; stack: string; contact: string };
  hero: { eyebrow: string; tagline: ReactNode; lead: ReactNode };
  cta: { projects: string };
  stats: StatLabel;
  projectsSection: { title: string; lead: string };
  filters: { label: string; all: string; count: string };
  projects: Record<ProjectKey, ProjectCopy>;
  note: ReactNode;
  approach: {
    title: string;
    lead: string;
    items: readonly [ApproachItem, ApproachItem, ApproachItem, ApproachItem];
  };
  contact: {
    title: string;
    lead: string;
    copy: string;
    copied: string;
    facts: readonly [ContactFact, ContactFact, ContactFact];
    form: ContactFormCopy;
  };
  footer: { note: string; built: string; profile: string; source: string };
  actions: { demo: string; code: string; newTab: string; details: string };
  caseDialog: { close: string; prev: string; next: string; role: string; tests: string };
  theme: { toLight: string; toDark: string };
  localeLink: { label: string; href: string; hreflang: Locale; lang: Locale };
}
