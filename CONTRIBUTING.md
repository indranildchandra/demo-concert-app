# Contributing to THALAM

Thanks for helping improve THALAM. This repository is a front-end-only React 19, TypeScript, Vite 8, and Tailwind CSS v4 concept demo for squad concert booking and UPI split-pay.

## Local Setup

1. Install [Bun](https://bun.sh) 1.4 or newer.
2. Install dependencies: `bun install` (if using npm instead, run `npm install --legacy-peer-deps` because `esbuild` is pinned to `^0.25.0` while Vite 8 declares an optional peer range of `^0.27.0 || ^0.28.0`)
3. Start the dev server: `bun run dev` (runs at `http://localhost:3000`)

## Before Opening a Pull Request

Run the full quality gate:

```bash
bun run check
```

This runs strict TypeScript type-checking (`tsc --noEmit`), Biome lint (`biome lint`), the Vitest suite (including `axe-core` accessibility checks), and the production Vite build.

If you change layout, styles, or copy, also run the Playwright screenshot and accessibility check:

```bash
bun run build
bunx vite preview --port 4173 --strictPort --host 127.0.0.1 &
python scripts/capture_screenshots.py
```

Commit regenerated screenshots from `demo/screenshots/` in the same PR.

## Conventions

- Keep state in `src/App.tsx` and navigate only via `navigateTo`.
- Keep money calculations in whole rupees via `formatINR` and `computeEqualShares`.
- Preserve `44px` minimum touch targets (`48px` for primary CTAs) and check layouts at `390px`, `820px`, and `1440px`.
- Whenever `package.json` changes, run `bun install` and commit the updated `bun.lock` together.
- Do not remove the `copy-unbundled-src-assets` plugin or `DISABLE_HMR` handling in `vite.config.ts`.
- Read `AGENTS.md` and `docs/architecture.md` for full architecture notes.

## License

By contributing, you agree that your contributions will be licensed under the [Apache License 2.0](LICENSE).
