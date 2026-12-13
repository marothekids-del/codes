import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Clock,
  Code2,
  Download,
  Folder,
  FolderPlus,
  LogOut,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import {
  CodeSnippet,
  DeveloperProfile,
  ThemeMode,
  UserCollection,
} from '../types/code';
import { SnippetCard } from './SnippetCard';
import { ThemeSwitcher } from './ThemeSwitcher';
import { downloadTextFile } from '../utils/clipboard';

interface WorkspaceViewProps {
  allSnippets: CodeSnippet[];
  customSnippets: CodeSnippet[];
  favorites: string[];
  recentIds: string[];
  collections: UserCollection[];
  profile: DeveloperProfile;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onToggleFavorite: (id: string) => void;
  onClearRecent: () => void;
  onCreateCollection: (name: string, description: string) => string | undefined;
  onDeleteCollection: (collectionId: string) => void;
  onToggleSnippetInCollection: (collectionId: string, snippetId: string) => void;
  onDeleteCustomSnippet: (snippetId: string) => void;
  onOpenNewSnippet: () => void;
  onUpdateProfile: (profile: DeveloperProfile) => void;
  onSignOutProfile: () => void;
}

type WorkspaceTab = 'favorites' | 'recent' | 'collections' | 'custom' | 'account';

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  allSnippets,
  customSnippets,
  favorites,
  recentIds,
  collections,
  profile,
  theme,
  onThemeChange,
  onSelectSnippet,
  onToggleFavorite,
  onClearRecent,
  onCreateCollection,
  onDeleteCollection,
  onToggleSnippetInCollection,
  onDeleteCustomSnippet,
  onOpenNewSnippet,
  onUpdateProfile,
  onSignOutProfile,
}) => {
  const [tab, setTab] = useState<WorkspaceTab>('favorites');
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');

  const [nameInput, setNameInput] = useState(profile.name);
  const [handleInput, setHandleInput] = useState(profile.handle);
  const [roleInput, setRoleInput] = useState(profile.role || 'Full-Stack Developer');
  const [accountMessage, setAccountMessage] = useState('');

  const snippetMap = useMemo(() => {
    const map = new Map<string, CodeSnippet>();
    for (const s of allSnippets) map.set(s.id, s);
    return map;
  }, [allSnippets]);

  const favoriteSnippets = useMemo(
    () => favorites.map((id) => snippetMap.get(id)).filter((s): s is CodeSnippet => Boolean(s)),
    [favorites, snippetMap]
  );

  const recentSnippets = useMemo(
    () => recentIds.map((id) => snippetMap.get(id)).filter((s): s is CodeSnippet => Boolean(s)),
    [recentIds, snippetMap]
  );

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    onCreateCollection(colName, colDesc);
    setColName('');
    setColDesc('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateProfile({
      name: nameInput.trim(),
      handle: handleInput.trim() || `@${nameInput.trim().toLowerCase().replace(/\s+/g, '')}`,
      role: roleInput.trim() || 'Developer',
      signedIn: true,
    });
    setAccountMessage('Developer profile updated.');
    window.setTimeout(() => setAccountMessage(''), 2200);
  };

  const handleExportWorkspace = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      theme,
      profile,
      favorites,
      collections,
      customSnippets,
    };
    downloadTextFile('codes-workspace-backup.json', JSON.stringify(payload, null, 2));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Developer Workspace
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            {profile.signedIn
              ? `Signed in as ${profile.name} (${profile.handle}) · ${profile.role}`
              : 'Local browser persistence active. Optional profile available under Account.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ThemeSwitcher theme={theme} onChange={onThemeChange} />

          <button
            type="button"
            onClick={handleExportWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Backup</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewSnippet}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Save Custom Snippet</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 w-fit max-w-full">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'favorites'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Favorites ({favoriteSnippets.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('recent')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'recent'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Recently Viewed ({recentSnippets.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('collections')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'collections'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Folder className="h-3.5 w-3.5" />
          <span>Collections ({collections.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('custom')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'custom'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Custom Snippets ({customSnippets.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('account')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'account'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <User className="h-3.5 w-3.5" />
          <span>Account</span>
        </button>
      </div>

      {tab === 'favorites' && (
        <div>
          {favoriteSnippets.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {favoriteSnippets.map((snippet) => (
                <SnippetCard
                  key={snippet.id}
                  snippet={snippet}
                  isFavorite
                  onSelect={onSelectSnippet}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                No favorites saved yet
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Click the bookmark icon on any component card or detail page to keep it here.
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'recent' && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Viewing History</h2>
            {recentSnippets.length > 0 && (
              <button
                type="button"
                onClick={onClearRecent}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
          {recentSnippets.length > 0 ? (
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
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                No recently viewed components
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Components you open in Code Details are tracked automatically here.
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'collections' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCollection}
            className="h-fit rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4"
          >
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <FolderPlus className="h-4 w-4 text-violet-400" />
              <span>Create Personal Collection</span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Collection Name
                </label>
                <input
                  type="text"
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="e.g. SaaS Auth & Billing"
                  required
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Description
                </label>
                <textarea
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  rows={2}
                  placeholder="Notes on how you use these components..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--accent-primary)] py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Create Collection
              </button>
            </div>
          </form>

          <div className="space-y-4 lg:col-span-8">
            {collections.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center text-sm text-[var(--text-muted)]">
                No collections created yet. Create one to organize snippets by project.
              </div>
            ) : (
              collections.map((col) => {
                const items = col.snippetIds
                  .map((id) => snippetMap.get(id))
                  .filter((s): s is CodeSnippet => Boolean(s));
                return (
                  <div
                    key={col.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">
                          {col.name}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{col.description}</p>
                        <p className="mt-1.5 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                          {items.length} {items.length === 1 ? 'component' : 'components'} · Created{' '}
                          {col.createdAt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCollection(col.id)}
                        aria-label={`Delete ${col.name}`}
                        className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:border-rose-500/50 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {items.length > 0 ? (
                      <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-2.5 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectSnippet(item)}
                              className="min-w-0 text-left hover:text-[var(--accent-primary)]"
                            >
                              <span className="font-medium text-[var(--text-primary)]">
                                {item.title}
                              </span>
                              <span className="ml-2 text-[var(--text-muted)]">
                                {item.language} · {item.category}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSnippetInCollection(col.id, item.id)}
                              className="shrink-0 text-[var(--text-muted)] hover:text-rose-400"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                        Open any component in the library and click &ldquo;Save to Collection&rdquo;
                        to add items here.
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === 'custom' && (
        <div>
          {customSnippets.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {customSnippets.map((snippet) => (
                <div key={snippet.id} className="relative">
                  <SnippetCard
                    snippet={snippet}
                    isFavorite={favorites.includes(snippet.id)}
                    onSelect={onSelectSnippet}
                    onToggleFavorite={onToggleFavorite}
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteCustomSnippet(snippet.id)}
                    aria-label={`Delete custom snippet ${snippet.title}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete Custom Snippet</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                No custom snippets saved yet
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Create reusable snippets from scratch or save directly from the Live Playground.
              </p>
              <button
                type="button"
                onClick={onOpenNewSnippet}
                className="mt-5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Create Custom Snippet
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'account' && (
        <div className="max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Optional Developer Profile
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Personalize your local workspace metadata and JSON backups. No account is required
              to browse, preview, or save code.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Display Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Jordan Taylor"
                required
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Developer Handle
              </label>
              <input
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder="@jtaylor"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Role
              </label>
              <input
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                placeholder="Staff Frontend Engineer"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {accountMessage && <p className="text-xs text-emerald-500">{accountMessage}</p>}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                {profile.signedIn ? 'Update Profile' : 'Sign In Locally'}
              </button>

              {profile.signedIn && (
                <button
                  type="button"
                  onClick={() => {
                    onSignOutProfile();
                    setNameInput('');
                    setHandleInput('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
