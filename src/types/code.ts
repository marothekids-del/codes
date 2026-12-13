export type ProgrammingLanguage =
  | 'HTML'
  | 'CSS'
  | 'JavaScript'
  | 'React'
  | 'Next.js'
  | 'Python'
  | 'PHP'
  | 'Java'
  | 'Kotlin'
  | 'C++'
  | 'Tailwind CSS';

export type ComponentCategory =
  | 'Navbar'
  | 'Login & Signup Forms'
  | 'Buttons'
  | 'Cards'
  | 'Animations'
  | 'Loaders'
  | 'Footers'
  | 'Sidebars'
  | 'Pricing Tables'
  | 'Dashboards'
  | 'Modals'
  | 'Background Effects'
  | 'Landing Pages'
  | 'Navigation Components';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SnippetKind = 'ui' | 'logic';

export type ThemeMode = 'carbon' | 'cobalt' | 'graphite' | 'paper';

export type PreviewBackdrop = 'dark' | 'light' | 'grid';

export type PlaygroundLayoutMode = 'split' | 'tabs' | 'preview';

export type SortOption = 'random' | 'popular' | 'newest' | 'alphabetical';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface PreviewBundle {
  html: string;
  css: string;
  js: string;
  terminalOutput?: string;
}

export interface CodeSnippet {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ComponentCategory;
  language: ProgrammingLanguage;
  difficulty: DifficultyLevel;
  kind?: SnippetKind;
  popularity: number;
  createdAt: string;
  featured?: boolean;
  tags: string[];
  code: string;
  preview: PreviewBundle;
  usageNote?: string;
  isCustom?: boolean;
}

export interface UserCollection {
  id: string;
  name: string;
  description: string;
  snippetIds: string[];
  createdAt: string;
}

export interface DeveloperProfile {
  name: string;
  handle: string;
  role: string;
  signedIn: boolean;
}

export type AppSection =
  | 'home'
  | 'library'
  | 'languages'
  | 'detail'
  | 'playground'
  | 'workspace';

export interface PlaygroundDraft {
  title: string;
  html: string;
  css: string;
  js: string;
}
