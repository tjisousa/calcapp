# Deployment

## Build

```bash
npm run build
```

Produces `dist/` with optimized static assets. TypeScript is compiled, CSS is bundled, and code splitting generates separate chunks for lazy-loaded routes.

## Preview Locally

```bash
npm run preview
```

Serves the production build on `http://localhost:4173`.

## Deploy Options

### Netlify
1. Connect GitHub repo
2. Build command: `npm run build`
3. Publish directory: `dist`

### Vercel
1. Import project
2. Framework preset: Vite
3. Builds automatically on push

### GitHub Pages
1. Add to `vite.config.ts`: `base: '/repo-name/'`
2. Use the CI workflow to build and deploy

## PWA

The app is PWA-ready with:
- Service worker (auto-update strategy)
- Web manifest with app name and icons
- Installable on mobile and desktop

After deploying over HTTPS, users can install the app via the browser's install prompt.

## Environment Notes

- No server-side rendering — fully static SPA
- No environment variables required
- Exchange rates fetched client-side from Frankfurter API
- All data stored in browser localStorage
