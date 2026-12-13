import { CodeSnippet } from '../types/code';
import { generate3300UiCatalog } from './buildLanguageCatalog';

export const BUILTIN_SNIPPETS: CodeSnippet[] = generate3300UiCatalog();

export function getSnippetKind(_snippet: CodeSnippet): 'ui' | 'logic' {
  return 'ui';
}

export function findSnippetByIdOrSlug(
  snippets: CodeSnippet[],
  idOrSlug: string
): CodeSnippet | undefined {
  return snippets.find((s) => s.id === idOrSlug || s.slug === idOrSlug);
}

export function getRelatedSnippets(
  snippets: CodeSnippet[],
  target: CodeSnippet,
  limit = 3
): CodeSnippet[] {
  return snippets
    .filter((s) => s.id !== target.id)
    .map((s) => {
      let score = 0;
      if (s.category === target.category) score += 3;
      if (s.language === target.language) score += 2;
      const sharedTags = s.tags.filter((t) => target.tags.includes(t)).length;
      score += sharedTags;
      return { snippet: s, score };
    })
    .sort((a, b) => b.score - a.score || b.snippet.popularity - a.snippet.popularity)
    .slice(0, limit)
    .map((entry) => entry.snippet);
}
