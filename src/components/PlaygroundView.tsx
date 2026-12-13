import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Columns2,
  Copy,
  Download,
  Maximize2,
  PanelTop,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { PlaygroundDraft, PlaygroundLayoutMode } from '../types/code';
import { LivePreviewFrame } from './LivePreviewFrame';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { buildPreviewSrcDoc } from '../utils/previewBuilder';

interface PlaygroundViewProps {
  initialDraft: PlaygroundDraft | null;
  onSaveAsSnippet: (draft: PlaygroundDraft) => void;
}

const STARTER_TEMPLATES: PlaygroundDraft[] = [
  {
    title: 'Interactive Counter Card',
    html: `<main class="card">
  <span class="kicker">Live Sandbox</span>
  <h1>Interactive Counter</h1>
  <p>Edit HTML, CSS, or JavaScript on the left to see real-time updates.</p>
  <div class="controls">
    <button id="dec" type="button">-</button>
    <span id="count" class="value">0</span>
    <button id="inc" type="button">+</button>
  </div>
</main>`,
    css: `body {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 20px;
  background: radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.2), #07080b 65%);
}
.card {
  width: 100%;
  max-width: 360px;
  padding: 24px;
  border-radius: 14px;
  border: 1px solid #222638;
  background: #0e111a;
  text-align: center;
}
.kicker {
  font-size: 11px;
  font-weight: 600;
  color: #a78bfa;
}
h1 {
  margin: 8px 0;
  font-size: 20px;
  color: #ffffff;
}
p {
  margin: 0 0 20px;
  font-size: 13px;
  line-height: 1.5;
  color: #94a3b8;
}
.controls {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}
button {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  border: 1px solid #2f364d;
  background: #171c2b;
  color: #ffffff;
  font-size: 18px;
  cursor: pointer;
}
button:hover {
  border-color: #7c3aed;
}
.value {
  min-width: 36px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 22px;
  font-weight: 700;
  color: #60a5fa;
}`,
    js: `let count = 0;
const valueEl = document.getElementById('count');

document.getElementById('inc').addEventListener('click', () => {
  count++;
  valueEl.textContent = String(count);
  console.log('Incremented count to', count);
});

document.getElementById('dec').addEventListener('click', () => {
  count--;
  valueEl.textContent = String(count);
  console.log('Decremented count to', count);
});`,
  },
  {
    title: 'Animated Progress Bar',
    html: `<section class="box">
  <div class="row">
    <span>Bundle Optimization</span>
    <span id="pct">64%</span>
  </div>
  <div class="track">
    <div id="fill" class="fill" style="width: 64%"></div>
  </div>
  <div class="actions">
    <button id="boost" type="button">Optimize +12%</button>
    <button id="resetBar" type="button" class="sec">Reset</button>
  </div>
</section>`,
    css: `body {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 20px;
}
.box {
  width: 100%;
  max-width: 380px;
  border: 1px solid #212638;
  border-radius: 12px;
  background: #0d1018;
  padding: 20px;
}
.row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
}
.track {
  height: 10px;
  border-radius: 999px;
  background: #181c2a;
  overflow: hidden;
  margin-bottom: 16px;
}
.fill {
  height: 100%;
  background: linear-gradient(90deg, #7c3aed, #3b82f6);
  transition: width 0.25s ease;
}
.actions {
  display: flex;
  gap: 8px;
}
button {
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  background: #7c3aed;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
button.sec {
  background: #171c2b;
  border: 1px solid #2b3247;
}`,
    js: `let pct = 64;
const pctEl = document.getElementById('pct');
const fillEl = document.getElementById('fill');
function sync() {
  pctEl.textContent = pct + '%';
  fillEl.style.width = pct + '%';
}
document.getElementById('boost').addEventListener('click', () => {
  pct = Math.min(100, pct + 12);
  sync();
  console.log('Optimization:', pct + '%');
});
document.getElementById('resetBar').addEventListener('click', () => {
  pct = 20;
  sync();
});`,
  },
  {
    title: 'Isometric 3D Layer Stack',
    html: `<div class="stage">
  <div class="stack">
    <div class="layer l1">Storage Engine</div>
    <div class="layer l2">Edge Worker</div>
    <div class="layer l3">Client Interface</div>
  </div>
</div>`,
    css: `.stage { min-height: 100vh; display: grid; place-items: center; perspective: 900px; }
.stack { position: relative; width: 200px; height: 120px; transform: rotateX(52deg) rotateZ(-32deg); transform-style: preserve-3d; cursor: pointer; }
.layer { position: absolute; inset: 0; border-radius: 12px; display: grid; place-items: center; font-size: 12px; font-weight: 600; color: #fff; transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.l1 { background: #0d111b; border: 1px solid #2b3248; transform: translateZ(0px); }
.l2 { background: rgba(23, 28, 48, 0.92); border: 1px solid rgba(59, 130, 246, 0.55); transform: translateZ(14px); }
.l3 { background: linear-gradient(135deg, rgba(124, 58, 237, 0.88), rgba(37, 99, 235, 0.88)); border: 1px solid rgba(196, 181, 253, 0.65); transform: translateZ(28px); }
.stack:hover .l2 { transform: translateZ(36px); }
.stack:hover .l3 { transform: translateZ(72px); }`,
    js: `console.log('Hover the 3D stack to inspect depth layers');`,
  },
];

interface ConsoleEntry {
  id: number;
  level: string;
  message: string;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  initialDraft,
  onSaveAsSnippet,
}) => {
  const baseTemplate = initialDraft ?? STARTER_TEMPLATES[0];

  const [title, setTitle] = useState(baseTemplate.title);
  const [html, setHtml] = useState(baseTemplate.html);
  const [css, setCss] = useState(baseTemplate.css);
  const [js, setJs] = useState(baseTemplate.js);

  const [liveCode, setLiveCode] = useState({
    html: baseTemplate.html,
    css: baseTemplate.css,
    js: baseTemplate.js,
  });

  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [layoutMode, setLayoutMode] = useState<PlaygroundLayoutMode>('split');
  const [autoRun, setAutoRun] = useState(true);
  const [copied, setCopied] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);

  const channelId = 'codes-playground-runner';

  useEffect(() => {
    if (initialDraft) {
      setTitle(initialDraft.title);
      setHtml(initialDraft.html);
      setCss(initialDraft.css);
      setJs(initialDraft.js);
      setLiveCode({
        html: initialDraft.html,
        css: initialDraft.css,
        js: initialDraft.js,
      });
      setConsoleLogs([]);
    }
  }, [initialDraft]);

  useEffect(() => {
    if (!autoRun) return;
    const timer = window.setTimeout(() => {
      setLiveCode({ html, css, js });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [html, css, js, autoRun]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== channelId) return;
      setConsoleLogs((prev) => [
        ...prev.slice(-39),
        { id: Date.now() + Math.random(), level: data.level, message: data.message },
      ]);
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleManualRun = () => {
    setConsoleLogs([]);
    setLiveCode({ html, css, js });
  };

  const handleReset = () => {
    const fallback = initialDraft ?? STARTER_TEMPLATES[0];
    setTitle(fallback.title);
    setHtml(fallback.html);
    setCss(fallback.css);
    setJs(fallback.js);
    setLiveCode({ html: fallback.html, css: fallback.css, js: fallback.js });
    setConsoleLogs([]);
  };

  const handleLoadTemplate = (templateIndex: number) => {
    const tpl = STARTER_TEMPLATES[templateIndex];
    if (!tpl) return;
    setTitle(tpl.title);
    setHtml(tpl.html);
    setCss(tpl.css);
    setJs(tpl.js);
    setLiveCode({ html: tpl.html, css: tpl.css, js: tpl.js });
    setConsoleLogs([]);
  };

  const bundledHtml = useMemo(
    () => buildPreviewSrcDoc({ html, css, js }),
    [html, css, js]
  );

  const handleCopyAll = async () => {
    const ok = await copyToClipboard(bundledHtml);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadHtml = () => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'playground';
    downloadTextFile(`${slug}.html`, bundledHtml);
  };

  const currentCode = activeTab === 'html' ? html : activeTab === 'css' ? css : js;
  const setCurrentCode = (val: string) => {
    if (activeTab === 'html') setHtml(val);
    else if (activeTab === 'css') setCss(val);
    else setJs(val);
  };

  const handleTabIndent = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = currentCode.slice(0, start) + '  ' + currentCode.slice(end);
      setCurrentCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Playground Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Live Playground
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Active workspace:{' '}
            <span className="font-medium text-[var(--text-secondary)]">{title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Playground Layout Modes */}
          <div
            role="group"
            aria-label="Playground layout mode"
            className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('split')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layoutMode === 'split'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('tabs')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layoutMode === 'tabs'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PanelTop className="h-3.5 w-3.5" />
              <span>Stacked</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('preview')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layoutMode === 'preview'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
          </div>

          <select
            aria-label="Load starter template"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value !== '') {
                handleLoadTemplate(Number(e.target.value));
              }
            }}
            className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="" disabled>
              Load Template...
            </option>
            {STARTER_TEMPLATES.map((tpl, idx) => (
              <option key={tpl.title} value={idx}>
                {tpl.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAutoRun((prev) => !prev)}
            className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              autoRun
                ? 'border-blue-500/60 bg-blue-600/15 text-blue-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Auto-Run: {autoRun ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={handleManualRun}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied HTML' : 'Copy Work'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => onSaveAsSnippet({ title, html, css, js })}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save Snippet</span>
          </button>
        </div>
      </div>

      {/* Workspace Layout Modes */}
      <div
        className={`grid gap-6 ${
          layoutMode === 'split' ? 'lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        {/* Code Editor Pane (hidden in Preview-Only mode) */}
        {layoutMode !== 'preview' && (
          <div
            className={`flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e0e11] ${
              layoutMode === 'split' ? 'lg:col-span-6' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#16161b] px-3 py-2">
              <div className="flex items-center gap-1">
                {(['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium uppercase transition-colors ${
                      activeTab === tab
                        ? 'bg-[#0d99ff]/20 text-sky-300'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {currentCode.split('\n').length} lines
              </span>
            </div>

            <textarea
              value={currentCode}
              onChange={(e) => setCurrentCode(e.target.value)}
              onKeyDown={handleTabIndent}
              spellCheck={false}
              aria-label={`${activeTab.toUpperCase()} editor`}
              className="code-input min-h-[420px] w-full flex-1 resize-none bg-[#0b0b0e] p-4 font-mono text-[13px] leading-6 text-slate-100 focus:outline-none"
            />
          </div>
        )}

        {/* Live Result & Console Pane */}
        <div
          className={`flex flex-col gap-4 ${
            layoutMode === 'split' ? 'lg:col-span-6' : ''
          }`}
        >
          <LivePreviewFrame
            html={liveCode.html}
            css={liveCode.css}
            js={liveCode.js}
            title={title}
            heightClass={layoutMode === 'preview' ? 'h-[480px]' : 'h-[340px]'}
            captureConsole
            channelId={channelId}
          />

          {/* Console Output */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0e0e11]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#16161b] px-4 py-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Terminal className="h-3.5 w-3.5 text-[#0d99ff]" />
                <span>Console Output</span>
                <span className="font-mono text-slate-500 tabular-nums">
                  ({consoleLogs.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setConsoleLogs([])}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="h-28 overflow-y-auto bg-[#0b0b0e] p-3 font-mono text-xs">
              {consoleLogs.length === 0 ? (
                <div className="text-slate-600">
                  Console messages from your JavaScript code appear here.
                </div>
              ) : (
                consoleLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`py-0.5 ${
                      entry.level === 'error'
                        ? 'text-rose-400'
                        : entry.level === 'warn'
                        ? 'text-amber-300'
                        : 'text-sky-300'
                    }`}
                  >
                    <span className="mr-2 text-slate-500">[{entry.level}]</span>
                    <span>{entry.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
