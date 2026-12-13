import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Code2, Play, Search, Shuffle } from 'lucide-react';
import {
  CodeSnippet,
  ComponentCategory,
  ProgrammingLanguage,
  ThemeMode,
} from '../types/code';
import { CATEGORIES, LANGUAGES } from '../data/catalogMeta';
import { buildPreviewSrcDoc } from '../utils/previewBuilder';
import { SnippetCard } from './SnippetCard';
import { ThemeSwitcher } from './ThemeSwitcher';

interface HomeViewProps {
  snippets: CodeSnippet[];
  favorites: string[];
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onToggleFavorite: (id: string) => void;
  onSearchToLibrary: (query: string) => void;
  onBrowseCategory: (category: ComponentCategory) => void;
  onBrowseLanguage: (language: ProgrammingLanguage) => void;
  onOpenPlayground: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  snippets,
  favorites,
  theme,
  onThemeChange,
  onSelectSnippet,
  onToggleFavorite,
  onSearchToLibrary,
  onBrowseCategory,
  onBrowseLanguage,
  onOpenPlayground,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroArtboardIndex, setHeroArtboardIndex] = useState(0);
  const [mixSeed, setMixSeed] = useState(1);

  const instantHits = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return snippets
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.language.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [heroQuery, snippets]);

  const artboardCandidates = useMemo(() => {
    const preferredIds = [
      'css-isometric-3d-stack',
      'react-kanban-sprint-board',
      'javascript-spotlight-metric-card',
    ];
    const resolved = preferredIds
      .map((id) => snippets.find((s) => s.id === id))
      .filter((s): s is CodeSnippet => Boolean(s));
    return resolved.length > 0 ? resolved : snippets.slice(0, 3);
  }, [snippets]);

  const activeArtboard = artboardCandidates[heroArtboardIndex] ?? artboardCandidates[0];

  const artboardSrcDoc = useMemo(() => {
    if (!activeArtboard?.preview.html.trim()) return '';
    return buildPreviewSrcDoc({
      html: activeArtboard.preview.html,
      css: activeArtboard.preview.css,
      js: activeArtboard.preview.js,
    });
  }, [activeArtboard]);

  const featuredSnippets = useMemo(
    () => snippets.filter((s) => s.featured).slice(0, 3),
    [snippets]
  );

  const randomMixSnippets = useMemo(() => {
    const copy = [...snippets];
    let state = (mixSeed * 48271 + 9173) >>> 0;
    for (let i = copy.length - 1; i > 0; i--) {
      state = (1664525 * state + 1013904223) >>> 0;
      const j = state % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 6);
  }, [snippets, mixSeed]);

  const popularSnippets = useMemo(
    () => [...snippets].sort((a, b) => b.popularity - a.popularity).slice(0, 3),
    [snippets]
  );

  const recentSnippets = useMemo(
    () => [...snippets].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    [snippets]
  );

  const perLanguageCount = useMemo(() => {
    if (LANGUAGES.length === 0) return 0;
    return Math.round(snippets.length / LANGUAGES.length);
  }, [snippets.length]);

  const categoryCounts = useMemo(() => {
    const map = new Map<ComponentCategory, number>();
    for (const cat of CATEGORIES) map.set(cat.name, 0);
    for (const s of snippets) {
      map.set(s.category, (map.get(s.category) ?? 0) + 1);
    }
    return map;
  }, [snippets]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchToLibrary(heroQuery.trim());
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Figma Studio Asymmetric Split Hero */}
      <section className="studio-dot-grid relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Search & Studio Controls */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="mb-3 text-xs font-semibold tracking-wide text-[var(--accent-primary)]">
                Design-to-Code Studio System
              </p>
              <h1
                className="max-w-xl font-bold tracking-tight text-[var(--text-primary)] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 3.6vw, 3.4rem)', lineHeight: 1.12 }}
              >
                Inspectable UI frames across every stack, ready to ship.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
                Browse {snippets.length.toLocaleString()} live UI components—
                {perLanguageCount.toLocaleString()} randomized designs for each of the{' '}
                {LANGUAGES.length} supported languages. Edit live and copy clean code.
              </p>

              {/* Hero Search Bar */}
              <div className="relative mt-7 max-w-xl">
                <form onSubmit={handleHeroSearchSubmit} className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search UI frames or languages (e.g. Kanban, Navbar, React, Kotlin)..."
                    aria-label="Search UI code library"
                    className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-11 pr-28 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Search
                  </button>
                </form>

                {instantHits.length > 0 && (
                  <div className="absolute left-0 right-0 top-14 z-30 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left shadow-2xl">
                    {instantHits.map((hit) => (
                      <button
                        key={hit.id}
                        type="button"
                        onClick={() => onSelectSnippet(hit)}
                        className="flex w-full items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-3 text-left last:border-b-0 hover:bg-[var(--bg-elevated)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {hit.title}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {hit.language} · {hit.category} · {hit.difficulty}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSearchToLibrary('')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#0d99ff]" />
                  <span>Browse All {snippets.length.toLocaleString()} UI Frames</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMixSeed((s) => s + 1)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
                >
                  <Shuffle className="h-3.5 w-3.5 text-[#0acf83]" />
                  <span>Shuffle Random UI</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPlayground}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-coral)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5 text-[#ff7262]" />
                  <span>Live Playground</span>
                </button>
              </div>

              {/* Palette Mode Switcher */}
              <div className="mt-5">
                <ThemeSwitcher theme={theme} onChange={onThemeChange} />
              </div>
            </div>

            {/* Right Column: Interactive Figma Live Artboard Canvas */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  Artboard · <span className="text-[var(--accent-primary)]">{activeArtboard?.title}</span>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
                  {artboardCandidates.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHeroArtboardIndex(idx)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        idx === heroArtboardIndex
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.language}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selection Frame with 4 Figma Corner Anchor Handles */}
              <div className="relative flex-1 rounded-xl border-2 border-[#0d99ff]/80 bg-[#07080b] p-1">
                <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-[#0d99ff]" />
                <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-[#0d99ff]" />
                <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#0d99ff]" />
                <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#0d99ff]" />

                {artboardSrcDoc && (
                  <iframe
                    title={`Interactive preview of ${activeArtboard?.title}`}
                    srcDoc={artboardSrcDoc}
                    sandbox="allow-scripts"
                    className="h-[260px] w-full rounded-lg border-0 bg-[#07080b]"
                  />
                )}
              </div>

              {activeArtboard && (
                <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono text-[var(--text-muted)] tabular-nums">
                    {activeArtboard.category} · {activeArtboard.difficulty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSnippet(activeArtboard)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
                  >
                    Inspect in Dev Mode <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column Studio Strip Below Hero Split */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-4">
            <div>
              <div className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {snippets.length.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">UI Component Frames</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {perLanguageCount.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">UI Frames Per Language</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {LANGUAGES.length}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">Supported Languages</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {CATEGORIES.length}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">UI Categories</div>
            </div>
          </div>
        </div>
      </section>

      {/* Random UI Mix */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Random UI Mix
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Randomized UI components drawn live across all 11 programming languages.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMixSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              Shuffle 6 UI Frames
            </button>
            <button
              type="button"
              onClick={() => onSearchToLibrary('')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              View all {snippets.length.toLocaleString()} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {randomMixSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorite={favorites.includes(snippet.id)}
              onSelect={onSelectSnippet}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>

      {/* Featured UI Artboards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Featured UI Artboards
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Interactive interfaces with live sandbox previews and instant code export.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearchToLibrary('')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            Open library <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorite={favorites.includes(snippet.id)}
              onSelect={onSelectSnippet}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>

      {/* Popular & Recently Added */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Most Saved UI Frames
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Top-performing UI patterns ready to drop into your repository.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearchToLibrary('')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            Browse all <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorite={favorites.includes(snippet.id)}
              onSelect={onSelectSnippet}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Recently Added
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Fresh UI frames across HTML, CSS, React, Next.js, Tailwind, Python, PHP, Java, Kotlin, and C++.
            </p>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recentSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorite={favorites.includes(snippet.id)}
              onSelect={onSelectSnippet}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>

      {/* Asymmetric Bento Categories Overview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Categories Overview
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              14 UI component categories organized like a Figma design system.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.slug}
                type="button"
                onClick={() => onBrowseLanguage(lang.name)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category, index) => {
            const count = categoryCounts.get(category.name) ?? 0;
            const isWide = index === 0 || index === 5;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onBrowseCategory(category.name)}
                className={`group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition-colors hover:border-[var(--accent-primary)] ${
                  isWide ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {category.name}
                    </h3>
                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {category.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)]">
                  Open category <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
