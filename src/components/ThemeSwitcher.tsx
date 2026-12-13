import React from 'react';
import { Palette } from 'lucide-react';
import { ThemeMode } from '../types/code';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
}

const THEMES: { id: ThemeMode; label: string; swatch: string }[] = [
  { id: 'carbon', label: 'Figma Carbon', swatch: '#0d99ff' },
  { id: 'cobalt', label: 'Blueprint', swatch: '#38bdf8' },
  { id: 'graphite', label: 'Graphite Mint', swatch: '#10b981' },
  { id: 'paper', label: 'Studio Paper', swatch: '#f4f4f6' },
];

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ theme, onChange }) => {
  return (
    <div
      role="group"
      aria-label="Color theme mode"
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
    >
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
        <Palette className="h-3.5 w-3.5" />
        <span>Palette</span>
      </span>
      {THEMES.map((item) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full border border-black/25"
              style={{ backgroundColor: item.swatch }}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
