import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  FolderPlus,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CodeSnippet, UserCollection } from '../types/code';
import { getLanguageMeta } from '../data/catalogMeta';
import { getRelatedSnippets, getSnippetKind } from '../data';
import { LivePreviewFrame } from './LivePreviewFrame';
import { SyntaxCodeEditor } from './SyntaxCodeEditor';
import { SnippetCard } from './SnippetCard';

interface DetailViewProps {
  snippet: CodeSnippet;
  allSnippets: CodeSnippet[];
  favorites: string[];
  collections: UserCollection[];
  onBack: () => void;
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onToggleFavorite: (id: string) => void;
  onToggleSnippetInCollection: (collectionId: string, snippetId: string) => void;
  onCreateCollection: (name: string, description: string) => string | undefined;
  onOpenInPlayground: (snippet: CodeSnippet, customPreview: { html: string; css: string; js: string }) => void;
}

type EditorTab = 'source' | 'html' | 'css' | 'js';

export const DetailView: React.FC<DetailViewProps> = ({
  snippet,
  allSnippets,
  favorites,
  collections,
  onBack,
  onSelectSnippet,
  onToggleFavorite,
  onToggleSnippetInCollection,
  onCreateCollection,
  onOpenInPlayground,
}) => {
  const [sourceCode, setSourceCode] = useState(snippet.code);
  const [previewHtml, setPreviewHtml] = useState(snippet.preview.html);
  const [previewCss, setPreviewCss] = useState(snippet.preview.css);
  const [previewJs, setPreviewJs] = useState(snippet.preview.js);
  const [activeTab, setActiveTab] = useState<EditorTab>('source');
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const [newColName, setNewColName] = useState('');

  useEffect(() => {
    setSourceCode(snippet.code);
    setPreviewHtml(snippet.preview.html);
    setPreviewCss(snippet.preview.css);
    setPreviewJs(snippet.preview.js);
    setActiveTab('source');
    setCollectionMenuOpen(false);
  }, [snippet]);

  const langMeta = useMemo(() => getLanguageMeta(snippet.language), [snippet.language]);
  const snippetKind = useMemo(() => getSnippetKind(snippet), [snippet]);
  const isFavorite = favorites.includes(snippet.id);

  const related = useMemo(
    () => getRelatedSnippets(allSnippets, snippet, 3),
    [allSnippets, snippet]
  );

  const isSourceDirty = sourceCode !== snippet.code;
  const isPreviewDirty =
    previewHtml !== snippet.preview.html ||
    previewCss !== snippet.preview.css ||
    previewJs !== snippet.preview.js;

  const handleSourceChange = (next: string) => {
    setSourceCode(next);
    if (snippet.language === 'CSS') {
      setPreviewCss(next);
    } else if (snippet.language === 'HTML' && snippet.preview.html.trim()) {
      setPreviewHtml(next);
    }
  };

  const handleResetAll = () => {
    setSourceCode(snippet.code);
    setPreviewHtml(snippet.preview.html);
    setPreviewCss(snippet.preview.css);
    setPreviewJs(snippet.preview.js);
  };

  const handleQuickCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newColName.trim();
    if (!trimmed) return;
    const createdId = onCreateCollection(trimmed, '');
    if (createdId) {
      onToggleSnippetInCollection(createdId, snippet.id);
    }
    setNewColName('');
  };

  const editorValue =
    activeTab === 'source'
      ? sourceCode
      : activeTab === 'html'
      ? previewHtml
      : activeTab === 'css'
      ? previewCss
      : previewJs;

  const editorLang =
    activeTab === 'source'
      ? snippet.language
      : activeTab === 'html'
      ? 'HTML'
      : activeTab === 'css'
      ? 'CSS'
      : 'JavaScript';

  const handleEditorChange = (next: string) => {
    if (activeTab === 'source') handleSourceChange(next);
    else if (activeTab === 'html') setPreviewHtml(next);
    else if (activeTab === 'css') setPreviewCss(next);
    else setPreviewJs(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Library</span>
        </button>

        <div className="font-mono text-xs text-[var(--text-muted)]">
          <span>{snippet.category}</span>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[var(--text-primary)]">{snippet.title}</span>
        </div>
      </div>

      {/* Header + Dev Mode Actions */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className={`font-semibold ${langMeta.accentClass}`}>{snippet.language}</span>
            <span aria-hidden="true">·</span>
            <span>{snippetKind === 'logic' ? 'Backend & Logic' : snippet.category}</span>
            <span aria-hidden="true">·</span>
            <span>{snippet.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Added {snippet.createdAt}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{snippet.popularity} saves</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
            {snippet.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {snippet.description}
          </p>
          {snippet.usageNote && (
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{snippet.usageNote}</p>
          )}
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(snippet.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#0d99ff] text-[#0d99ff]' : ''}`} />
            <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCollectionMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Save to Collection</span>
            </button>

            {collectionMenuOpen && (
              <div className="absolute right-0 top-11 z-30 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-2xl">
                <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                  Your Collections
                </div>
                <div className="max-h-44 space-y-1 overflow-y-auto">
                  {collections.length === 0 && (
                    <p className="py-2 text-xs text-[var(--text-muted)]">No collections yet.</p>
                  )}
                  {collections.map((col) => {
                    const included = col.snippetIds.includes(snippet.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => onToggleSnippetInCollection(col.id, snippet.id)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                      >
                        <span className="truncate">{col.name}</span>
                        {included && <Check className="h-3.5 w-3.5 shrink-0 text-[#0acf83]" />}
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleQuickCreateCollection}
                  className="mt-3 flex gap-1.5 border-t border-[var(--border-subtle)] pt-3"
                >
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="New collection name..."
                    className="min-w-0 flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
                  >
                    Add
                  </button>
                </form>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenInPlayground(snippet, {
                html: previewHtml,
                css: previewCss,
                js: previewJs,
              })
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Open in Playground</span>
          </button>
        </div>
      </div>

      {/* Figma Dev Mode Split: Left Artboard Canvas, Right Code & Properties Inspector */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          {previewHtml.trim() ? (
            <LivePreviewFrame
              html={previewHtml}
              css={previewCss}
              js={previewJs}
              title={snippet.title}
              heightClass="h-[400px]"
            />
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-muted)]">
              This custom snippet runs as a standalone code artifact. Switch to the HTML, CSS, or JS
              tabs to attach a live browser preview.
            </div>
          )}

          {/* Specs Strip */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <div>
              <div className="text-[var(--text-muted)]">Extension</div>
              <div className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
                .{langMeta.extension}
              </div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Lines</div>
              <div className="mt-1 font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {sourceCode.split('\n').length}
              </div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Type</div>
              <div className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
                {snippetKind === 'logic' ? 'Logic Module' : 'UI Artboard'}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('source')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'source'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Source ({snippet.language})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('html')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'html'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                HTML
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('css')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'css'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                CSS
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('js')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'js'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                JS
              </button>
            </div>

            {(isSourceDirty || isPreviewDirty) && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Original</span>
              </button>
            )}
          </div>

          <SyntaxCodeEditor
            code={editorValue}
            language={editorLang}
            filenameSlug={snippet.slug}
            editable
            onChange={handleEditorChange}
            onReset={handleResetAll}
            isDirty={isSourceDirty || isPreviewDirty}
            maxHeightClass="max-h-[430px]"
          />
        </div>
      </div>

      {/* Topics & Related Components */}
      <div className="mt-12 border-t border-[var(--border-subtle)] pt-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">Topics:</span>
          {snippet.tags.map((tag, idx) => (
            <React.Fragment key={tag}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className="font-mono">{tag}</span>
            </React.Fragment>
          ))}
        </div>

        <h2 className="mb-5 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Related Frames &amp; Modules
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {related.map((item) => (
            <SnippetCard
              key={item.id}
              snippet={item}
              isFavorite={favorites.includes(item.id)}
              onSelect={onSelectSnippet}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
