import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppSection,
  CodeSnippet,
  ComponentCategory,
  DifficultyLevel,
  PlaygroundDraft,
  ProgrammingLanguage,
  SortOption,
} from './types/code';
import { BUILTIN_SNIPPETS, findSnippetByIdOrSlug } from './data';
import { useWorkspaceStorage } from './hooks/useWorkspaceStorage';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { LanguagesView } from './components/LanguagesView';
import { DetailView } from './components/DetailView';
import { PlaygroundView } from './components/PlaygroundView';
import { WorkspaceView } from './components/WorkspaceView';
import { CreateSnippetModal } from './components/CreateSnippetModal';
import { Footer } from './components/Footer';

export default function App() {
  const {
    theme,
    setTheme,
    favorites,
    recentIds,
    collections,
    customSnippets,
    profile,
    toggleFavorite,
    recordRecent,
    clearRecent,
    createCollection,
    deleteCollection,
    toggleSnippetInCollection,
    saveCustomSnippet,
    deleteCustomSnippet,
    updateProfile,
    signOutProfile,
  } = useWorkspaceStorage();

  const allSnippets = useMemo(
    () => [...customSnippets, ...BUILTIN_SNIPPETS],
    [customSnippets]
  );

  const [section, setSection] = useState<AppSection>('home');
  const [activeSnippetId, setActiveSnippetId] = useState<string | null>(null);

  // Library Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<ProgrammingLanguage | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'All'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('random');

  // Playground & Modal State
  const [playgroundDraft, setPlaygroundDraft] = useState<PlaygroundDraft | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPlaygroundDraft, setModalPlaygroundDraft] = useState<PlaygroundDraft | null>(null);

  const activeSnippet = useMemo(
    () => (activeSnippetId ? findSnippetByIdOrSlug(allSnippets, activeSnippetId) : undefined),
    [allSnippets, activeSnippetId]
  );

  useEffect(() => {
    const resolveRouteFromLocation = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash) {
        return hash;
      }
      const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
      let path = window.location.pathname;
      if (base && base !== '.' && path.startsWith(base)) {
        path = path.slice(base.length);
      }
      return path.replace(/^\/+|\/+$/g, '');
    };

    const syncFromHash = () => {
      const route = resolveRouteFromLocation();
      if (!route || route === 'home') {
        setSection('home');
        setActiveSnippetId(null);
      } else if (route === 'library') {
        setSection('library');
        setActiveSnippetId(null);
      } else if (route === 'languages') {
        setSection('languages');
        setActiveSnippetId(null);
      } else if (route === 'playground') {
        setSection('playground');
        setActiveSnippetId(null);
      } else if (route === 'workspace') {
        setSection('workspace');
        setActiveSnippetId(null);
      } else if (route.startsWith('component/')) {
        const slug = route.slice('component/'.length);
        setActiveSnippetId(slug);
        setSection('detail');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  useEffect(() => {
    let title = 'CODES – Developer Code Snippet Library & Live UI Playground';
    let desc =
      'Discover, preview, customize, and copy production-ready code snippets and UI components across 11 languages and 14 categories.';

    if (section === 'library') {
      title = 'Code Library – CODES';
      desc = 'Filter 3,300 randomized UI components across 11 programming languages, 14 categories, and 3 difficulty levels.';
    } else if (section === 'languages') {
      title = 'Supported Programming Languages – CODES';
      desc = 'Explore ready-to-use snippets in HTML, CSS, JavaScript, React, Next.js, Tailwind CSS, Python, PHP, Java, Kotlin, and C++.';
    } else if (section === 'playground') {
      title = 'Live HTML, CSS & JS Playground – CODES';
      desc = 'Write, edit, and run HTML, CSS, and JavaScript in real time with responsive previews and console output.';
    } else if (section === 'workspace') {
      title = 'Developer Workspace – CODES';
      desc = 'Manage your favorite components, recently viewed history, personal collections, and custom snippets.';
    } else if (section === 'detail' && activeSnippet) {
      title = `${activeSnippet.title} (${activeSnippet.language}) – CODES`;
      desc = activeSnippet.description;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [section, activeSnippet]);

  const navigateTo = useCallback((nextSection: AppSection, slug?: string) => {
    if (nextSection === 'detail' && slug) {
      window.location.hash = `component/${slug}`;
      setActiveSnippetId(slug);
      setSection('detail');
    } else {
      window.location.hash = nextSection;
      setActiveSnippetId(null);
      setSection(nextSection);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSnippet = useCallback(
    (snippet: CodeSnippet) => {
      recordRecent(snippet.id);
      navigateTo('detail', snippet.slug);
    },
    [navigateTo, recordRecent]
  );

  const handleSearchToLibrary = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setSelectedCategory('All');
      setSelectedLanguage('All');
      setSelectedDifficulty('All');
      navigateTo('library');
    },
    [navigateTo]
  );

  const handleBrowseCategory = useCallback(
    (category: ComponentCategory) => {
      setSelectedCategory(category);
      setSelectedLanguage('All');
      setSearchQuery('');
      navigateTo('library');
    },
    [navigateTo]
  );

  const handleBrowseLanguage = useCallback(
    (language: ProgrammingLanguage) => {
      setSelectedLanguage(language);
      setSelectedCategory('All');
      setSearchQuery('');
      navigateTo('library');
    },
    [navigateTo]
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedLanguage('All');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSortBy('random');
  }, []);

  const handleOpenInPlayground = useCallback(
    (snippet: CodeSnippet, customPreview: { html: string; css: string; js: string }) => {
      setPlaygroundDraft({
        title: snippet.title,
        html: customPreview.html || `<!-- ${snippet.title} -->\n<div class="box">Ready to customize</div>`,
        css: customPreview.css || `.box { padding: 24px; color: #f8fafc; }`,
        js: customPreview.js || '',
      });
      navigateTo('playground');
    },
    [navigateTo]
  );

  const handleOpenNewSnippetModal = useCallback((draft?: PlaygroundDraft) => {
    setModalPlaygroundDraft(draft ?? null);
    setModalOpen(true);
  }, []);

  const handleSaveCustomSnippet = useCallback(
    (snippet: CodeSnippet) => {
      saveCustomSnippet(snippet);
      recordRecent(snippet.id);
      navigateTo('detail', snippet.slug);
    },
    [saveCustomSnippet, recordRecent, navigateTo]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar
        activeSection={section}
        onNavigate={(sec) => navigateTo(sec)}
        onOpenNewSnippet={() => handleOpenNewSnippetModal()}
      />

      <main className="flex-1">
        {section === 'home' && (
          <HomeView
            snippets={allSnippets}
            favorites={favorites}
            theme={theme}
            onThemeChange={setTheme}
            onSelectSnippet={handleSelectSnippet}
            onToggleFavorite={toggleFavorite}
            onSearchToLibrary={handleSearchToLibrary}
            onBrowseCategory={handleBrowseCategory}
            onBrowseLanguage={handleBrowseLanguage}
            onOpenPlayground={() => navigateTo('playground')}
          />
        )}

        {section === 'library' && (
          <LibraryView
            snippets={allSnippets}
            favorites={favorites}
            searchQuery={searchQuery}
            selectedLanguage={selectedLanguage}
            selectedCategory={selectedCategory}
            selectedDifficulty={selectedDifficulty}
            sortBy={sortBy}
            onSearchChange={setSearchQuery}
            onLanguageChange={setSelectedLanguage}
            onCategoryChange={setSelectedCategory}
            onDifficultyChange={setSelectedDifficulty}
            onSortChange={setSortBy}
            onResetFilters={handleResetFilters}
            onSelectSnippet={handleSelectSnippet}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {section === 'languages' && (
          <LanguagesView
            snippets={allSnippets}
            onBrowseLanguage={handleBrowseLanguage}
            onSelectSnippet={handleSelectSnippet}
          />
        )}

        {section === 'detail' && activeSnippet && (
          <DetailView
            snippet={activeSnippet}
            allSnippets={allSnippets}
            favorites={favorites}
            collections={collections}
            onBack={() => navigateTo('library')}
            onSelectSnippet={handleSelectSnippet}
            onToggleFavorite={toggleFavorite}
            onToggleSnippetInCollection={toggleSnippetInCollection}
            onCreateCollection={createCollection}
            onOpenInPlayground={handleOpenInPlayground}
          />
        )}

        {section === 'detail' && !activeSnippet && (
          <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Component not found</h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              The requested snippet may have been removed from your local workspace.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('library')}
              className="mt-5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Return to Library
            </button>
          </div>
        )}

        {section === 'playground' && (
          <PlaygroundView
            initialDraft={playgroundDraft}
            onSaveAsSnippet={(draft) => handleOpenNewSnippetModal(draft)}
          />
        )}

        {section === 'workspace' && (
          <WorkspaceView
            allSnippets={allSnippets}
            customSnippets={customSnippets}
            favorites={favorites}
            recentIds={recentIds}
            collections={collections}
            profile={profile}
            theme={theme}
            onThemeChange={setTheme}
            onSelectSnippet={handleSelectSnippet}
            onToggleFavorite={toggleFavorite}
            onClearRecent={clearRecent}
            onCreateCollection={createCollection}
            onDeleteCollection={deleteCollection}
            onToggleSnippetInCollection={toggleSnippetInCollection}
            onDeleteCustomSnippet={deleteCustomSnippet}
            onOpenNewSnippet={() => handleOpenNewSnippetModal()}
            onUpdateProfile={updateProfile}
            onSignOutProfile={signOutProfile}
          />
        )}
      </main>

      <Footer
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(sec) => navigateTo(sec)}
        onBrowseLanguage={handleBrowseLanguage}
      />

      <CreateSnippetModal
        isOpen={modalOpen}
        initialPlaygroundDraft={modalPlaygroundDraft}
        onClose={() => {
          setModalOpen(false);
          setModalPlaygroundDraft(null);
        }}
        onSave={handleSaveCustomSnippet}
      />
    </div>
  );
}
