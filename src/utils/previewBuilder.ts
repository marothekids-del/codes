import { PreviewBackdrop } from '../types/code';

export interface BuildPreviewOptions {
  html: string;
  css: string;
  js: string;
  backdrop?: PreviewBackdrop;
  captureConsole?: boolean;
  channelId?: string;
}

/**
 * Generates a fully self-contained HTML document for iframe srcDoc.
 * Includes a lightweight baseline and clean CSS reset so snippets render
 * crisply even in offline or hermetic environments.
 */
export function buildPreviewSrcDoc({
  html,
  css,
  js,
  backdrop = 'dark',
  captureConsole = false,
  channelId = 'codes-playground',
}: BuildPreviewOptions): string {
  const safeChannel = JSON.stringify(channelId);
  const consoleBridge = captureConsole
    ? `<script>
(function() {
  var CHANNEL = ${safeChannel};
  function send(level, args) {
    try {
      var text = Array.prototype.slice.call(args).map(function(a) {
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }
        return String(a);
      }).join(' ');
      window.parent.postMessage({ source: CHANNEL, level: level, message: text }, '*');
    } catch (e) {}
  }
  ['log', 'warn', 'error', 'info'].forEach(function(fn) {
    var orig = console[fn];
    console[fn] = function() {
      send(fn, arguments);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(e) {
    send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
  });
})();
</script>`
    : '';

  const backdropCss =
    backdrop === 'light'
      ? `background: #f1f5f9 !important; color: #0f172a !important;`
      : backdrop === 'grid'
      ? `background-color: #07080b !important;
         background-image: linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px) !important;
         background-size: 24px 24px !important;`
      : `background: #07080b;`;

  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    min-height: 100%;
    ${backdropCss}
  }
  ${css}
</style>
${consoleBridge}
</head>
<body>
${html}
<script>
try {
${safeJs}
} catch (err) {
  console.error(err && err.message ? err.message : String(err));
}
</script>
</body>
</html>`;
}
