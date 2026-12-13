import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Search, Shuffle } from 'lucide-react';
import {
  CodeSnippet,
  ComponentCategory,
  DifficultyLevel,
  ProgrammingLanguage,
  SortOption,
} from '../types/code';
import { CATEGORIES, DIFFICULTIES, LANGUAGES } from '../data/catalogMeta';
import { SnippetCard } from './SnippetCard';

interface LibraryViewProps {
  snippets: CodeSnippet[];
  favorites: string[];
  searchQuery: string;
  selectedLanguage: ProgrammingLanguage | 'All';
  selectedCategory: ComponentCategory | 'All';
  selectedDifficulty: DifficultyLevel | 'All';
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onLanguageChange: (lang: ProgrammingLanguage | 'All') => void;
  onCategoryChange: (cat: ComponentCategory | 'All') => void;
  onDifficultyChange: (diff: DifficultyLevel | 'All') => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onToggleFavorite: (id: string) => void;
}

const PAGE_SIZE = 18;

export const LibraryView: React.FC<LibraryViewProps> = ({
  snippets,
  favorites,
  searchQuery,
  selectedLanguage,
  selectedCategory,
  selectedDifficulty,
  sortBy,
  onSearchChange,
  onLanguageChange,
  onCategoryChange,
  onDifficultyChange,
  onSortChange,
  onResetFilters,
  onSelectSnippet,
  onToggleFavorite,
}) => {
  const [page, setPage] = useState(1);
  const [shuffleSeed, setShuffleSeed] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedLanguage, selectedCategory, selectedDifficulty, sortBy, shuffleSeed]);

  const languageCounts = useMemo(() => {
    const counts = new Map<ProgrammingLanguage, number>();
    for (const lang of LANGUAGES) counts.set(lang.name, 0);
    for (const s of snippets) {
      counts.set(s.language, (counts.get(s.language) ?? 0) + 1);
    }
    return counts;
  }, [snippets]);

  const filteredSnippets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = snippets.filter((snippet) => {
      if (selectedLanguage !== 'All' && snippet.language !== selectedLanguage) return false;
      if (selectedCategory !== 'All' && snippet.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && snippet.difficulty !== selectedDifficulty) return false;
      if (!q) return true;
      return (
        snippet.title.toLowerCase().includes(q) ||
        snippet.description.toLowerCase().includes(q) ||
        snippet.language.toLowerCase().includes(q) ||
        snippet.category.toLowerCase().includes(q) ||
        snippet.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        snippet.code.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'random') {
      const copy = [...matches];
      let seed = shuffleSeed * 48271;
      for (let i = copy.length - 1; i > 0; i--) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        const j = seed % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    return [...matches].sort((a, b) => {
      if (sortBy === 'popular') return b.popularity - a.popularity;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return a.title.localeCompare(b.title);
    });
  }, [
    snippets,
    searchQuery,
    selectedLanguage,
    selectedCategory,
    selectedDifficulty,
    sortBy,
    shuffleSeed,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredSnippets.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedSnippets = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSnippets.slice(start, start + PAGE_SIZE);
  }, [filteredSnippets, safePage]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedLanguage !== 'All' ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All';

  const handleShuffle = () => {
    onSortChange('random');
    setShuffleSeed((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            UI Component Library
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            {Math.round(snippets.length / LANGUAGES.length).toLocaleString()} randomized UI
            components for each of the {LANGUAGES.length} languages (
            {snippets.length.toLocaleString()} total).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <Shuffle className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>Shuffle UI</span>
          </button>

          <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            {filteredSnippets.length.toLocaleString()} matching · Page {safePage}/{totalPages}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-8 space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search UI components, languages, or tags..."
              aria-label="Filter library by keyword"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] pl-10 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value as ComponentCategory | 'All')}
              aria-label="Filter by category"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="All">All Categories (14)</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => onDifficultyChange(e.target.value as DifficultyLevel | 'All')}
              aria-label="Filter by difficulty"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="All">All Levels</option>
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort snippets"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="random">Random UI Mix</option>
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Added</option>
              <option value="alphabetical">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Language Quick Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onLanguageChange('All')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                selectedLanguage === 'All'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({snippets.length.toLocaleString()})
            </button>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.slug}
                type="button"
                onClick={() => onLanguageChange(lang.name)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  selectedLanguage === lang.name
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lang.name} ({languageCounts.get(lang.name) ?? 0})
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {pagedSnippets.length > 0 ? (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pagedSnippets.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                isFavorite={favorites.includes(snippet.id)}
                onSelect={onSelectSnippet}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
              <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                Showing {((safePage - 1) * PAGE_SIZE + 1).toLocaleString()}–
                {Math.min(safePage * PAGE_SIZE, filteredSnippets.length).toLocaleString()} of{' '}
                {filteredSnippets.length.toLocaleString()} UI components
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
                >
                  First
                </button>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                <span className="px-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage(totalPages);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            No matching UI components found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            Adjust your search query or clear active filters to browse all{' '}
            {snippets.length.toLocaleString()} UI components.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Show All UI Code
          </button>
        </div>
      )}
    </div>
  );
};
