import { ComponentCategory, DifficultyLevel, ProgrammingLanguage } from '../types/code';

export interface CategoryMeta {
  name: ComponentCategory;
  slug: string;
  description: string;
}

export interface LanguageMeta {
  name: ProgrammingLanguage;
  slug: string;
  extension: string;
  tagline: string;
  runtimeType: 'ui' | 'script';
  accentClass: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    name: 'Navbar',
    slug: 'navbar',
    description: 'Responsive top navigation bars, command headers, and sticky glass menus.',
  },
  {
    name: 'Login & Signup Forms',
    slug: 'login-signup-forms',
    description: 'Accessible authentication cards, password toggles, and OTP verification flows.',
  },
  {
    name: 'Buttons',
    slug: 'buttons',
    description: 'Tactile action buttons, magnetic borders, loading states, and split triggers.',
  },
  {
    name: 'Cards',
    slug: 'cards',
    description: 'Feature showcases, developer profile cards, metric tiles, and bento layouts.',
  },
  {
    name: 'Animations',
    slug: 'animations',
    description: 'Keyframe reveals, interactive hover tilts, marquee strips, and scroll triggers.',
  },
  {
    name: 'Loaders',
    slug: 'loaders',
    description: 'Skeleton shimmers, orbital spinners, progress bars, and pulse indicators.',
  },
  {
    name: 'Footers',
    slug: 'footers',
    description: 'Multi-column product footers, newsletter captures, and compact site maps.',
  },
  {
    name: 'Sidebars',
    slug: 'sidebars',
    description: 'Collapsible workspace rails, nested tree navigation, and account panels.',
  },
  {
    name: 'Pricing Tables',
    slug: 'pricing-tables',
    description: 'Billing cycle toggles, comparison tiers, and highlighted plan matrices.',
  },
  {
    name: 'Dashboards',
    slug: 'dashboards',
    description: 'KPI strips, real-time data tables, chart panels, and operational overviews.',
  },
  {
    name: 'Modals',
    slug: 'modals',
    description: 'Command palettes, confirmation dialogs, and keyboard-accessible overlays.',
  },
  {
    name: 'Background Effects',
    slug: 'background-effects',
    description: 'Architectural grid meshes, radial spotlights, and subtle noise shaders.',
  },
  {
    name: 'Landing Pages',
    slug: 'landing-pages',
    description: 'Full hero sections, split feature bands, and developer launch templates.',
  },
  {
    name: 'Navigation Components',
    slug: 'navigation-components',
    description: 'Breadcrumbs, segmented tabs, pagination controls, and step indicators.',
  },
];

export const LANGUAGES: LanguageMeta[] = [
  {
    name: 'HTML',
    slug: 'html',
    extension: 'html',
    tagline: 'Semantic markup and accessible native web primitives.',
    runtimeType: 'ui',
    accentClass: 'text-orange-400',
  },
  {
    name: 'CSS',
    slug: 'css',
    extension: 'css',
    tagline: 'Modern Grid, Flexbox, custom properties, and keyframe motion.',
    runtimeType: 'ui',
    accentClass: 'text-sky-400',
  },
  {
    name: 'JavaScript',
    slug: 'javascript',
    extension: 'js',
    tagline: 'Vanilla ES2024 DOM utilities, observers, and interactive state.',
    runtimeType: 'ui',
    accentClass: 'text-amber-300',
  },
  {
    name: 'React',
    slug: 'react',
    extension: 'tsx',
    tagline: 'Composable TypeScript hooks and interactive UI components.',
    runtimeType: 'ui',
    accentClass: 'text-cyan-400',
  },
  {
    name: 'Next.js',
    slug: 'nextjs',
    extension: 'tsx',
    tagline: 'App Router client/server patterns, layouts, and API handlers.',
    runtimeType: 'ui',
    accentClass: 'text-slate-200',
  },
  {
    name: 'Tailwind CSS',
    slug: 'tailwind-css',
    extension: 'html',
    tagline: 'Utility-first responsive components with zero custom CSS overhead.',
    runtimeType: 'ui',
    accentClass: 'text-teal-400',
  },
  {
    name: 'Python',
    slug: 'python',
    extension: 'py',
    tagline: 'FastAPI HTMLResponse UI views and server-rendered interface components.',
    runtimeType: 'ui',
    accentClass: 'text-blue-400',
  },
  {
    name: 'PHP',
    slug: 'php',
    extension: 'php',
    tagline: 'Modern PHP 8.3 strict-typed UI component classes and HTML templates.',
    runtimeType: 'ui',
    accentClass: 'text-indigo-400',
  },
  {
    name: 'Java',
    slug: 'java',
    extension: 'java',
    tagline: 'Java 21 record-based UI component builders with clean HTML output.',
    runtimeType: 'ui',
    accentClass: 'text-rose-400',
  },
  {
    name: 'Kotlin',
    slug: 'kotlin',
    extension: 'kt',
    tagline: 'Kotlin multi-line string builders for declarative UI components.',
    runtimeType: 'ui',
    accentClass: 'text-violet-400',
  },
  {
    name: 'C++',
    slug: 'cpp',
    extension: 'cpp',
    tagline: 'Modern C++20 widget classes rendering styled UI markup strings.',
    runtimeType: 'ui',
    accentClass: 'text-blue-300',
  },
];

export const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function getLanguageMeta(language: ProgrammingLanguage): LanguageMeta {
  return LANGUAGES.find((l) => l.name === language) ?? LANGUAGES[0];
}
