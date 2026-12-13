import { CodeSnippet, DifficultyLevel, ProgrammingLanguage } from '../types/code';
import { LANGUAGES } from './catalogMeta';
import { UI_BLUEPRINTS_PART_1, UiBlueprint } from './uiBlueprintsPart1';
import { UI_BLUEPRINTS_PART_2 } from './uiBlueprintsPart2';
import { UI_BLUEPRINTS_PART_3 } from './uiBlueprintsPart3';
import { UI_BLUEPRINTS_PART_4 } from './uiBlueprintsPart4';
import { UI_BLUEPRINTS_PART_5 } from './uiBlueprintsPart5';

const ALL_BLUEPRINTS: UiBlueprint[] = [
  ...UI_BLUEPRINTS_PART_1,
  ...UI_BLUEPRINTS_PART_2,
  ...UI_BLUEPRINTS_PART_3,
  ...UI_BLUEPRINTS_PART_4,
  ...UI_BLUEPRINTS_PART_5,
];

const ACCENT_PALETTE = [
  '#0d99ff', // Figma Electric Blue
  '#0acf83', // Studio Mint
  '#ff7262', // Studio Coral
  '#a259ff', // Studio Violet
  '#38bdf8', // Blueprint Sky
  '#f59e0b', // Warm Amber
];

interface DesignVariant {
  key: 'carbon' | 'frost' | 'swiss';
  titleSuffix: string;
  tag: string;
  extraCss: (accent: string) => string;
  difficultyShift: number;
}

const DESIGN_VARIANTS: DesignVariant[] = [
  {
    key: 'carbon',
    titleSuffix: '',
    tag: 'carbon-studio',
    difficultyShift: 0,
    extraCss: (accent: string) => `:root { --accent: ${accent}; }`,
  },
  {
    key: 'frost',
    titleSuffix: ' · Frost Glass',
    tag: 'frost-glass',
    difficultyShift: 1,
    extraCss: (accent: string) =>
      `:root { --accent: ${accent}; }\nbody { background: radial-gradient(circle at 18% 12%, ${accent}22, transparent 58%), #0c0e14 !important; }\nheader, footer, aside, section, form, nav, .card, .box, .tile, .pcard, .tier, .mod, .sh, .auth, .sso, .tk, .pay, .rg, .lg, .km, .pr, .qcard, .ch { backdrop-filter: blur(12px); border-color: ${accent}44 !important; box-shadow: 0 10px 30px -12px ${accent}33; }`,
  },
  {
    key: 'swiss',
    titleSuffix: ' · Swiss Grid',
    tag: 'swiss-grid',
    difficultyShift: 2,
    extraCss: (accent: string) =>
      `:root { --accent: ${accent}; }\nbody { background: #09090c !important; }\nheader, footer, aside, section, form, .card, .box, .tile, .pcard, .tier, .mod, .sh, .auth, .sso, .tk, .pay, .rg, .lg, .km, .pr, .qcard, .ch, .diff { border-radius: 4px !important; border: 1.5px solid ${accent}88 !important; box-shadow: 3px 3px 0 ${accent}44; }`,
  },
];

const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  const rand = seededRandom(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toPascalCase(slug: string): string {
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function toSnakeCase(slug: string): string {
  return slug.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase();
}

function formatLanguageCode(
  language: ProgrammingLanguage,
  bp: UiBlueprint,
  variant: DesignVariant,
  accent: string
): string {
  const variantTag = variant.key === 'carbon' ? '' : `-${variant.key}`;
  const pascal = toPascalCase(`${bp.slug}${variantTag}`);
  const snake = toSnakeCase(`${bp.slug}${variantTag}`);
  const displayTitle = `${bp.title}${variant.titleSuffix}`;
  const fullCss = `${variant.extraCss(accent)}\n${bp.css}`;
  const cleanHtml = bp.html.replace(/></g, '>\n  <');

  switch (language) {
    case 'HTML':
      return `<!-- ${displayTitle} (${bp.category}) -->\n${cleanHtml}\n\n<style>\n${fullCss}\n</style>${
        bp.js ? `\n\n<script>\n${bp.js}\n</script>` : ''
      }`;

    case 'CSS':
      return `/* ${displayTitle} — Pure CSS Stylesheet (${variant.tag}) */\n${fullCss.replace(/}/g, '}\n')}`;

    case 'JavaScript':
      return `// ${displayTitle} — Vanilla ES2024 UI Module\nexport function mount${pascal}(container) {\n  container.style.setProperty('--accent', '${accent}');\n  container.dataset.variant = '${variant.key}';\n  container.innerHTML = \`\n    ${bp.html}\n  \`;\n\n  ${
        bp.js
          ? `const document = container.ownerDocument;\n  ${bp.js}`
          : '// Pure CSS interactive states attached via stylesheet.'
      }\n}`;

    case 'React':
      return `import React, { useState } from 'react';\n\nexport function ${pascal}() {\n  const [active, setActive] = useState(false);\n  const variant = '${variant.key}';\n\n  return (\n    <section\n      data-variant={variant}\n      style={{ '--accent': '${accent}' } as React.CSSProperties}\n      className="${
        variant.key === 'swiss'
          ? 'rounded border-2 border-[var(--accent)] bg-[#09090c] p-5 text-slate-100'
          : variant.key === 'frost'
          ? 'rounded-xl border border-white/15 bg-[#161a26]/80 p-5 text-slate-100 backdrop-blur-md'
          : 'rounded-xl border border-[#272730] bg-[#16161b] p-5 text-slate-100'
      }"\n    >\n      <div className="mb-3 flex items-center justify-between">\n        <h3 className="text-sm font-semibold">${displayTitle}</h3>\n        <button\n          type="button"\n          onClick={() => setActive((v) => !v)}\n          className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"\n        >\n          {active ? 'Active' : 'Trigger'}\n        </button>\n      </div>\n      <p className="text-xs text-slate-400">${bp.description}</p>\n    </section>\n  );\n}`;

    case 'Next.js':
      return `'use client';\n\nimport { useState } from 'react';\n\nexport default function ${pascal}Page() {\n  const [selected, setSelected] = useState(0);\n\n  return (\n    <main className="${
        variant.key === 'swiss'
          ? 'mx-auto max-w-xl rounded border-2 border-[#2d3242] bg-[#09090c] p-6 text-white'
          : variant.key === 'frost'
          ? 'mx-auto max-w-xl rounded-xl border border-white/15 bg-[#161a26]/80 p-6 text-white backdrop-blur-md'
          : 'mx-auto max-w-xl rounded-xl border border-[#272730] bg-[#16161b] p-6 text-white'
      }">\n      <div className="mb-4 flex items-center justify-between">\n        <h2 className="text-base font-semibold">${displayTitle}</h2>\n        <button\n          type="button"\n          onClick={() => setSelected((n) => n + 1)}\n          style={{ backgroundColor: '${accent}' }}\n          className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"\n        >\n          Action ({selected})\n        </button>\n      </div>\n      <p className="text-xs text-slate-400">${bp.description}</p>\n    </main>\n  );\n}`;

    case 'Tailwind CSS':
      return `<!-- ${displayTitle} — Tailwind CSS UI Component -->\n<section class="${
        variant.key === 'swiss'
          ? 'rounded border-2 border-zinc-700 bg-[#09090c] p-5 text-zinc-100'
          : variant.key === 'frost'
          ? 'rounded-xl border border-white/15 bg-[#161a26]/75 p-5 text-zinc-100 backdrop-blur-md'
          : 'rounded-xl border border-zinc-800 bg-[#16161b] p-5 text-zinc-100'
      }">\n  <div class="flex items-center justify-between gap-4">\n    <div>\n      <h3 class="text-sm font-semibold text-white">${displayTitle}</h3>\n      <p class="mt-1 text-xs text-zinc-400">${bp.description}</p>\n    </div>\n    <button\n      type="button"\n      style="background-color: ${accent}"\n      class="shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"\n    >\n      Interact\n    </button>\n  </div>\n</section>`;

    case 'Python':
      return `from html import escape\nfrom fastapi import FastAPI\nfrom fastapi.responses import HTMLResponse\n\napp = FastAPI()\n\ndef render_${snake}(accent: str = "${accent}") -> str:\n    title = escape("${displayTitle}")\n    return f"""\n    <div data-variant="${variant.key}" style="--accent: {accent};">\n      <!-- {title} ({bp.category}) -->\n      ${bp.html}\n    </div>\n    <style>${fullCss}</style>\n    """\n\n@app.get("/ui/${bp.slug}${variantTag}", response_class=HTMLResponse)\nasync def ui_view() -> str:\n    return render_${snake}()`;

    case 'PHP':
      return `<?php\ndeclare(strict_types=1);\n\nfinal class ${pascal}View\n{\n    public static function render(string $accent = '${accent}'): string\n    {\n        $title = htmlspecialchars('${displayTitle}', ENT_QUOTES, 'UTF-8');\n        return <<<HTML\n        <section data-component="{$title}" data-variant="${variant.key}" style="--accent: {$accent};">\n          ${bp.html}\n        </section>\n        <style>${fullCss}</style>\n        HTML;\n    }\n}`;

    case 'Java':
      return `package dev.codes.ui;\n\npublic record ${pascal}Component(String accent, String variant) {\n    public ${pascal}Component() {\n        this("${accent}", "${variant.key}");\n    }\n\n    public String renderHtml() {\n        return """\n            <section data-variant="%s" style="--accent: %s;">\n              %s\n            </section>\n            <style>%s</style>\n            """.formatted(\n                variant,\n                accent,\n                """\n                ${bp.html}\n                """,\n                """\n                ${fullCss}\n                """\n            );\n    }\n}`;

    case 'Kotlin':
      return `package dev.codes.ui\n\nfun render${pascal}(accent: String = "${accent}"): String = buildString {\n    appendLine("<section data-variant=\\"${variant.key}\\" style=\\"--accent: $accent;\\">")\n    appendLine("""${bp.html}""")\n    appendLine("</section>")\n    appendLine("<style>${fullCss}</style>")\n}`;

    case 'C++':
      return `#include <string>\n\nclass ${pascal}Widget {\npublic:\n    explicit ${pascal}Widget(std::string accent = "${accent}")\n        : accent_(std::move(accent)) {}\n\n    [[nodiscard]] std::string render() const {\n        return "<section data-variant=\\"${variant.key}\\" style=\\"--accent:" + accent_ + ";\\">"\n               R"(${bp.html})"\n               "</section><style>"\n               R"(${fullCss})"\n               "</style>";\n    }\n\nprivate:\n    std::string accent_;\n};`;
  }
}

export function generate3300UiCatalog(): CodeSnippet[] {
  const all: CodeSnippet[] = [];

  LANGUAGES.forEach((langMeta, langIdx) => {
    // Pick 100 shuffled blueprints per language × 3 design system variants = 300 UI components per language
    const pickedBlueprints = seededShuffle(ALL_BLUEPRINTS, 9017 + langIdx * 7919).slice(0, 100);

    pickedBlueprints.forEach((bp, itemIdx) => {
      DESIGN_VARIANTS.forEach((variant, varIdx) => {
        const accent = ACCENT_PALETTE[(langIdx + itemIdx + varIdx * 2) % ACCENT_PALETTE.length];
        const id = variant.key === 'carbon'
          ? `${langMeta.slug}-${bp.slug}`
          : `${langMeta.slug}-${bp.slug}-${variant.key}`;
        const day = String(((itemIdx + langIdx + varIdx) % 28) + 1).padStart(2, '0');
        const month = (itemIdx + varIdx) % 2 === 0 ? '12' : '11';
        const popularity = 520 + ((langIdx * 73 + itemIdx * 41 + varIdx * 89) % 480);
        const baseDiffIdx = DIFFICULTIES.indexOf(bp.difficulty);
        const difficulty = DIFFICULTIES[(baseDiffIdx + variant.difficultyShift) % DIFFICULTIES.length];

        all.push({
          id,
          slug: id,
          title: `${bp.title}${variant.titleSuffix}`,
          description: bp.description,
          category: bp.category,
          language: langMeta.name,
          difficulty,
          kind: 'ui',
          popularity,
          createdAt: `2026-${month}-${day}`,
          featured: itemIdx < 2 && langIdx < 4 && varIdx === 0,
          tags: [...bp.tags, langMeta.slug, variant.tag, 'ui'],
          code: formatLanguageCode(langMeta.name, bp, variant, accent),
          preview: {
            html: bp.html,
            css: `${variant.extraCss(accent)}\n${bp.css}`,
            js: bp.js,
          },
          usageNote: `Ready-to-use ${langMeta.name} UI component (${variant.tag}) with live interactive preview.`,
        });
      });
    });
  });

  // Shuffle the combined 3,300 UI catalog so languages, categories, and variants are randomly mixed
  return seededShuffle(all, 20261213);
}
