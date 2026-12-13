# CODES — Developer Component Library & Live UI Playground

CODES is a production-ready static React + TypeScript + Vite web application featuring 3,300 ready-to-use UI components across 11 programming languages and 14 design categories, an interactive HTML/CSS/JavaScript live playground, Dev Mode code inspection, and local workspace persistence.

## Features

- **3,300 UI Components**: 300 randomized, interactive UI frames for each of the 11 languages (`HTML`, `CSS`, `JavaScript`, `React`, `Next.js`, `Tailwind CSS`, `Python`, `PHP`, `Java`, `Kotlin`, `C++`) across 3 visual systems (`Studio Carbon`, `Frost Glass`, `Swiss Grid`).
- **Live Isolated Previews**: Real-time `iframe` sandboxes with Desktop / Tablet / Mobile viewport switching and Dark / Light / Grid backdrops.
- **Dev Mode Code Inspector**: Syntax-highlighted source code viewer and live editor with instant copy, file download, and one-click Live Playground launch.
- **Interactive Live Playground**: Real-time HTML, CSS, and JavaScript editor with Split / Stacked / Preview layouts and captured console output.
- **Zero-Backend Persistence**: Favorites, collections, recently viewed history, custom snippets, and theme preferences persist locally in `localStorage`.

## Local Development

**Requirements:** Node.js `22` (or `>=20`) and `npm`.

```bash
npm ci
npm run dev
```

Available scripts:

- `npm run dev` — Start the Vite development server on port `3000`.
- `npm run build` — Build static production files into `dist/`.
- `npm run preview` — Preview the production `dist/` build locally on port `4173`.
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`).

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which automatically builds and deploys `dist/` whenever you push to `main`:

1. Push the project to a GitHub repository on the `main` branch.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or trigger the workflow manually under **Actions**).

The workflow automatically runs `npm ci`, sets `VITE_BASE_PATH` from your repository base path (`/<repo-name>/`), builds `dist/`, adds `dist/404.html` for subpath refresh compatibility, and deploys via official GitHub Pages actions.

## Deploying to Cloudflare Pages

Cloudflare Pages natively builds and serves the static `dist/` output:

1. Connect your GitHub repository in the **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Use these exact build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node.js version**: `22` (also pinned via `.node-version`)
3. Leave `VITE_BASE_PATH` unset (defaults to `/` for root deployment).

Cloudflare Pages automatically serves `index.html` in SPA fallback mode because `dist/` does not include a static `404.html`, and hash routing (`#library`, `#playground`, `#component/...`) works across refreshes on both platforms.

## Standalone Architecture & Environment Variables

CODES is a **100% standalone static website** with **no API keys, no required environment variables, and no backend server**:

- All 3,300 UI components, live `iframe` previews, Dev Mode code editor, and HTML/CSS/JS playground run directly in the browser.
- Favorites, collections, history, custom snippets, and theme preferences are persisted locally in `localStorage`.
- `VITE_BASE_PATH` is optional and only used automatically during GitHub Actions builds (see `.github/workflows/deploy.yml`). You do not need to configure any environment variables to run locally or deploy on Cloudflare Pages.
