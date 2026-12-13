import { useCallback, useEffect, useState } from 'react';
import {
  CodeSnippet,
  DeveloperProfile,
  ThemeMode,
  UserCollection,
} from '../types/code';
import { BUILTIN_SNIPPETS } from '../data';

const STORAGE_KEYS = {
  favorites: 'codes_favorites_v2',
  recent: 'codes_recent_v2',
  collections: 'codes_collections_v2',
  customSnippets: 'codes_custom_snippets_v2',
  profile: 'codes_profile_v1',
  theme: 'codes_theme_v2',
};

const STARTER_IDS = BUILTIN_SNIPPETS.slice(0, 3).map((s) => s.id);

const DEFAULT_COLLECTIONS: UserCollection[] = [
  {
    id: 'starter-ui-kit',
    name: 'Starter UI Kit',
    description: 'Essential UI artboards from your CODES library.',
    snippetIds: STARTER_IDS,
    createdAt: '2026-12-12',
  },
];

const DEFAULT_PROFILE: DeveloperProfile = {
  name: '',
  handle: '',
  role: 'Full-Stack Developer',
  signedIn: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useWorkspaceStorage() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.theme, 'carbon')
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, STARTER_IDS.slice(0, 2))
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recent, [])
  );
  const [collections, setCollections] = useState<UserCollection[]>(() =>
    readStorage<UserCollection[]>(STORAGE_KEYS.collections, DEFAULT_COLLECTIONS)
  );
  const [customSnippets, setCustomSnippets] = useState<CodeSnippet[]>(() =>
    readStorage<CodeSnippet[]>(STORAGE_KEYS.customSnippets, [])
  );
  const [profile, setProfile] = useState<DeveloperProfile>(() =>
    readStorage<DeveloperProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'paper') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(collections));
  }, [collections]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customSnippets, JSON.stringify(customSnippets));
  }, [customSnippets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  const toggleFavorite = useCallback((snippetId: string) => {
    setFavorites((prev) =>
      prev.includes(snippetId)
        ? prev.filter((id) => id !== snippetId)
        : [snippetId, ...prev]
    );
  }, []);

  const recordRecent = useCallback((snippetId: string) => {
    setRecentIds((prev) => [snippetId, ...prev.filter((id) => id !== snippetId)].slice(0, 14));
  }, []);

  const clearRecent = useCallback(() => {
    setRecentIds([]);
  }, []);

  const createCollection = useCallback((name: string, description: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: UserCollection = {
      id: `col-${Date.now()}`,
      name: trimmed,
      description: description.trim() || 'Personal code snippet collection.',
      snippetIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCollections((prev) => [item, ...prev]);
    return item.id;
  }, []);

  const deleteCollection = useCallback((collectionId: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
  }, []);

  const toggleSnippetInCollection = useCallback((collectionId: string, snippetId: string) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.snippetIds.includes(snippetId);
        return {
          ...col,
          snippetIds: exists
            ? col.snippetIds.filter((id) => id !== snippetId)
            : [snippetId, ...col.snippetIds],
        };
      })
    );
  }, []);

  const saveCustomSnippet = useCallback((snippet: CodeSnippet) => {
    setCustomSnippets((prev) => {
      const idx = prev.findIndex((s) => s.id === snippet.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = snippet;
        return copy;
      }
      return [snippet, ...prev];
    });
  }, []);

  const deleteCustomSnippet = useCallback((snippetId: string) => {
    setCustomSnippets((prev) => prev.filter((s) => s.id !== snippetId));
    setFavorites((prev) => prev.filter((id) => id !== snippetId));
    setRecentIds((prev) => prev.filter((id) => id !== snippetId));
    setCollections((prev) =>
      prev.map((col) => ({
        ...col,
        snippetIds: col.snippetIds.filter((id) => id !== snippetId),
      }))
    );
  }, []);

  const updateProfile = useCallback((next: DeveloperProfile) => {
    setProfile(next);
  }, []);

  const signOutProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
  }, []);

  return {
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
  };
}
