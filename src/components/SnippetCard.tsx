import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy } from 'lucide-react';
import { CodeSnippet } from '../types/code';
import { getLanguageMeta } from '../data/catalogMeta';
import { getSnippetKind } from '../data';
import { buildPreviewSrcDoc } from '../utils/previewBuilder';
import { copyToClipboard } from '../utils/clipboard';

interface SnippetCardProps {
  snippet: CodeSnippet;
  isFavorite: boolean;
  onSelect: (snippet: CodeSnippet) => void;
  onToggleFavorite: (id: string) => void;
}

export const SnippetCard: React.FC<SnippetCardProps> = ({
  snippet,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = useState(false);
  const langMeta = useMemo(() => getLanguageMeta(snippet.language), [snippet.language]);
  const snippetKind = useMemo(() => getSnippetKind(snippet), [snippet]);

  const previewSrcDoc = useMemo(() => {
    if (!snippet.preview.html.trim()) return '';
    return buildPreviewSrcDoc({
      html: snippet.preview.html,
      css: snippet.preview.css,
      js: snippet.preview.js,
    });
  }, [snippet.preview]);

  const codeExcerpt = useMemo(
    () => snippet.code.split('\n').slice(0, 7).join('\n'),
    [snippet.code]
  );

  const handleQuickCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(snippet.code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(snippet.id);
  };

  return (
    <article
      onClick={() => onSelect(snippet)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(snippet);
        }
      }}
      tabIndex={0}
      role="button"
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-150 hover:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
    >
      {/* Figma Artboard Frame Top Strip */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-[11px]">
        <span className="font-mono text-[var(--text-muted)] truncate">
          {snippetKind === 'logic' ? 'Module' : 'Frame'} ·{' '}
          <span className={langMeta.accentClass}>{snippet.language}</span>
        </span>
        <span className="font-mono text-[var(--text-muted)] tabular-nums shrink-0">
          {snippet.difficulty}
        </span>
      </div>

      {/* Visual Artboard Canvas / Code Preview */}
      <div className="studio-dot-grid relative h-44 w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[#09090c]">
        {snippetKind === 'ui' && previewSrcDoc ? (
          <div className="relative h-full w-full p-2">
            <div className="relative h-full w-full overflow-hidden rounded-lg border border-white/10 transition-colors group-hover:border-[#0d99ff]">
              <iframe
                title={`${snippet.title} preview`}
                srcDoc={previewSrcDoc}
                sandbox="allow-scripts"
                loading="lazy"
                tabIndex={-1}
                className="pointer-events-none h-[260px] w-[133.33%] origin-top-left scale-75 border-0 bg-[#07080b]"
              />
            </div>
          </div>
        ) : (
          <pre className="h-full w-full overflow-hidden p-4 font-mono text-[11px] leading-5 text-slate-300">
            <code>{codeExcerpt}</code>
          </pre>
        )}

        <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={handleQuickCopy}
            aria-label={`Copy ${snippet.title} code`}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-white/15 bg-[#121216]/95 px-2.5 text-[11px] font-medium text-slate-100 hover:border-[#0d99ff]"
          >
            {copied ? <Check className="h-3 w-3 text-[#0acf83]" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFavorite ? `Remove ${snippet.title} from favorites` : `Bookmark ${snippet.title}`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border bg-[#121216]/95 transition-colors ${
              isFavorite
                ? 'border-[#0d99ff] text-[#0d99ff]'
                : 'border-white/15 text-slate-300 hover:border-white/35 hover:text-white'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#0d99ff]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Card Body: Clean unboxed metadata + title + description */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 text-xs text-[var(--text-muted)]">
          {snippetKind === 'logic' ? 'Backend & Algorithms' : snippet.category}
        </div>

        <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
          {snippet.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-muted)]">
          {snippet.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
          <span className="font-mono tabular-nums">{snippet.popularity} saves</span>
          <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)]">
            Open Frame <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
