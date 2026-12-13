import React from 'react';
import { AppSection, ProgrammingLanguage, ThemeMode } from '../types/code';
import { LANGUAGES } from '../data/catalogMeta';
import { ThemeSwitcher } from './ThemeSwitcher';

interface FooterProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onNavigate: (section: AppSection) => void;
  onBrowseLanguage: (language: ProgrammingLanguage) => void;
}

export const Footer: React.FC<FooterProps> = ({
  theme,
  onThemeChange,
  onNavigate,
  onBrowseLanguage,
}) => {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              CODES
            </span>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
              Design-precision UI artboards—300 randomized interface components per language—and a
              live browser workbench crafted for modern engineering teams.
            </p>
            <div>
              <ThemeSwitcher theme={theme} onChange={onThemeChange} />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold text-[var(--text-primary)]">Workspace</h3>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[var(--text-primary)]"
                >
                  Studio Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="hover:text-[var(--text-primary)]"
                >
                  Code Library
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('languages')}
                  className="hover:text-[var(--text-primary)]"
                >
                  Languages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('playground')}
                  className="hover:text-[var(--text-primary)]"
                >
                  Live Playground
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('workspace')}
                  className="hover:text-[var(--text-primary)]"
                >
                  Saved Collections
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold text-[var(--text-primary)]">Languages</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
              {LANGUAGES.map((lang) => (
                <li key={lang.slug}>
                  <button
                    type="button"
                    onClick={() => onBrowseLanguage(lang.name)}
                    className="hover:text-[var(--text-primary)]"
                  >
                    {lang.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
          CODES Developer Studio · 3,300 randomized UI frames across 11 languages.
        </div>
      </div>
    </footer>
  );
};
