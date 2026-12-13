import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CodeSnippet,
  ComponentCategory,
  DifficultyLevel,
  PlaygroundDraft,
  ProgrammingLanguage,
  SnippetKind,
} from '../types/code';
import { CATEGORIES, DIFFICULTIES, LANGUAGES } from '../data/catalogMeta';

interface CreateSnippetModalProps {
  isOpen: boolean;
  initialPlaygroundDraft?: PlaygroundDraft | null;
  onClose: () => void;
  onSave: (snippet: CodeSnippet) => void;
}

export const CreateSnippetModal: React.FC<CreateSnippetModalProps> = ({
  isOpen,
  initialPlaygroundDraft,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<ProgrammingLanguage>('HTML');
  const [category, setCategory] = useState<ComponentCategory>('Cards');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [kind, setKind] = useState<SnippetKind>('ui');
  const [tags, setTags] = useState('');
  const [code, setCode] = useState('');
  const [css, setCss] = useState('');
  const [js, setJs] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialPlaygroundDraft) {
      setTitle(initialPlaygroundDraft.title || 'Custom Playground Component');
      setDescription('Saved directly from the CODES Live Playground.');
      setLanguage('HTML');
      setCategory('Cards');
      setDifficulty('Intermediate');
      setKind('ui');
      setTags('playground, custom');
      setCode(initialPlaygroundDraft.html);
      setCss(initialPlaygroundDraft.css);
      setJs(initialPlaygroundDraft.js);
    } else {
      setTitle('');
      setDescription('');
      setLanguage('React');
      setCategory('Cards');
      setDifficulty('Intermediate');
      setKind('ui');
      setTags('');
      setCode('');
      setCss('');
      setJs('');
    }
  }, [isOpen, initialPlaygroundDraft]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;
    const slugBase = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = `custom-${slugBase || 'snippet'}-${Date.now()}`;

    const isMarkup = language === 'HTML' || language === 'Tailwind CSS';

    const snippet: CodeSnippet = {
      id,
      slug: id,
      title: title.trim(),
      description:
        description.trim() || `Custom ${language} snippet saved to your personal workspace.`,
      category,
      language,
      difficulty,
      kind,
      popularity: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      code,
      preview: {
        html: initialPlaygroundDraft ? code : isMarkup ? code : '',
        css: initialPlaygroundDraft ? css : language === 'CSS' ? code : '',
        js: initialPlaygroundDraft ? js : language === 'JavaScript' ? code : '',
      },
      isCustom: true,
    };

    onSave(snippet);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="newSnippetTitle"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <h2 id="newSnippetTitle" className="text-lg font-semibold text-[var(--text-primary)]">
            Save Custom Code Snippet
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Component / Snippet Name
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Debounced Search Input"
                required
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Type
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as SnippetKind)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="ui">UI Component</option>
                <option value="logic">Backend / Algorithm / Utility</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as ProgrammingLanguage)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.slug} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComponentCategory)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Concise summary of what this code does..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="cache, search, utility"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {initialPlaygroundDraft ? 'HTML Markup' : 'Source Code'}
            </label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={8}
              required
              placeholder="Paste or write your code here..."
              className="code-input w-full rounded-lg border border-slate-700 bg-[#090b11] p-3 font-mono text-xs leading-6 text-slate-100 focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Save to Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
