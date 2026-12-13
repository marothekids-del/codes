import React, { useMemo, useState } from 'react';
import { Grid, Monitor, Moon, RotateCw, Smartphone, Sun, Tablet } from 'lucide-react';
import { PreviewBackdrop, ViewportMode } from '../types/code';
import { buildPreviewSrcDoc } from '../utils/previewBuilder';

interface LivePreviewFrameProps {
  html: string;
  css: string;
  js: string;
  title: string;
  heightClass?: string;
  showViewportControls?: boolean;
  captureConsole?: boolean;
  channelId?: string;
}

const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
  desktop: 'w-full',
  tablet: 'w-full max-w-[768px]',
  mobile: 'w-full max-w-[375px]',
};

const VIEWPORT_PX: Record<ViewportMode, string> = {
  desktop: '100% × Auto',
  tablet: '768 × Auto',
  mobile: '375 × Auto',
};

export const LivePreviewFrame: React.FC<LivePreviewFrameProps> = ({
  html,
  css,
  js,
  title,
  heightClass = 'h-[360px]',
  showViewportControls = true,
  captureConsole = false,
  channelId,
}) => {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('dark');
  const [reloadNonce, setReloadNonce] = useState(0);

  const srcDoc = useMemo(
    () =>
      buildPreviewSrcDoc({
        html,
        css,
        js,
        backdrop,
        captureConsole,
        channelId,
      }),
    [html, css, js, backdrop, captureConsole, channelId]
  );

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {showViewportControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-primary)]">Artboard</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] tabular-nums">{VIEWPORT_PX[viewport]}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Canvas Backdrop Modes */}
            <div
              role="group"
              aria-label="Preview backdrop mode"
              className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1"
            >
              <button
                type="button"
                onClick={() => setBackdrop('dark')}
                aria-label="Dark preview backdrop"
                className={`rounded-md p-1.5 transition-colors ${
                  backdrop === 'dark'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBackdrop('light')}
                aria-label="Light preview backdrop"
                className={`rounded-md p-1.5 transition-colors ${
                  backdrop === 'light'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBackdrop('grid')}
                aria-label="Grid preview backdrop"
                className={`rounded-md p-1.5 transition-colors ${
                  backdrop === 'grid'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Responsive Width Modes */}
            <div
              role="group"
              aria-label="Preview viewport width"
              className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1"
            >
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'desktop'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'tablet'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Tablet className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'mobile'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              aria-label="Reload preview"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Reload</span>
            </button>
          </div>
        </div>
      )}

      <div className="studio-dot-grid flex justify-center bg-[#09090c] p-4">
        <div
          className={`relative rounded-lg border-2 border-[#0d99ff]/70 bg-[#07080b] transition-all duration-200 ${VIEWPORT_WIDTHS[viewport]}`}
        >
          <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-[#0d99ff]" />
          <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-[#0d99ff]" />
          <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#0d99ff]" />
          <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#0d99ff]" />

          <iframe
            key={reloadNonce}
            title={`Live preview of ${title}`}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className={`block w-full rounded-md border-0 bg-[#07080b] ${heightClass}`}
          />
        </div>
      </div>
    </div>
  );
};
