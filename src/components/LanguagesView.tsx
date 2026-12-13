import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { CodeSnippet, ProgrammingLanguage } from '../types/code';
import { LANGUAGES } from '../data/catalogMeta';

interface LanguagesViewProps {
  snippets: CodeSnippet[];
  onBrowseLanguage: (language: ProgrammingLanguage) => void;
  onSelectSnippet: (snippet: CodeSnippet) => void;
}

export const LanguagesView: React.FC<LanguagesViewProps> = ({
  snippets,
  onBrowseLanguage,
  onSelectSnippet,
}) => {
  const grouped = useMemo(() => {
    return LANGUAGES.map((lang) => {
      const items = snippets.filter((s) => s.language === lang.name);
      return { meta: lang, items };
    });
  }, [snippets]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Programming Languages
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          CODES provides{' '}
          {Math.round(snippets.length / Math.max(1, grouped.length)).toLocaleString()} randomized UI
          components for each of the {grouped.length} languages—with syntax-highlighted source
          code, live interactive previews, and instant copy &amp; file downloads.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {grouped.map(({ meta, items }) => (
          <div
            key={meta.slug}
            className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--accent-primary)]"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className={`text-lg font-bold ${meta.accentClass}`}>{meta.name}</h2>
                <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  .{meta.extension} · {items.length} UI
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{meta.tagline}</p>

              <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                {items.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSnippet(item)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <span className="truncate font-medium">{item.title}</span>
                    <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                      {item.difficulty}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBrowseLanguage(meta.name)}
              className="mt-5 inline-flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs font-medium text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)]"
            >
              <span>Browse {meta.name} library</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
