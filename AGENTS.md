# AGENTS.md

Instructions for coding agents (Claude Code, Gemini in AI Studio, Codex, Cursor and others) working in this repo.

## What this is

THALAM is a front-end-only demo of a concert booking app with squad split-pay over UPI. It uses React 19, TypeScript, Vite 8 and Tailwind CSS v4. There is no backend and no real payment. All data is static in `src/data/bookingData.ts`.

Read these before changing anything:

- `docs/architecture.md`: screens, hash routing, state model, money rules
- `docs/user-workflows.md`: detailed user workflows, state transitions, validation guards and edge cases
- `docs/user-flows.md`: concise screen order and reference screenshots
- `docs/issues.md`: open bugs, pending enhancements, and housekeeping notes. Check here before "fixing" something that may be intended. Add an entry when you find an issue and delete the entry when you fix it. Do not keep fixed issues in the file.
- `docs/testing.md`: automated checks, CI jobs, and Playwright screenshot/axe-core workflow
- `CONTRIBUTING.md` and `SECURITY.md`: contributor workflow and demo security scope

## Commands

```bash
bun install           # CI uses: bun install --frozen-lockfile
bun run dev           # http://localhost:3000
bun run lint          # strict tsc --noEmit
bun run lint:biome    # Biome lint
bun run format:check  # Biome formatting check
bun run test          # vitest run
bun run check         # lint + lint:biome + test + build. Must pass before you commit.
```

## Two sources of commits

This repo is synced from a Google AI Studio project, so commits land from AI Studio as well as from local work. Before you start, pull the latest `main`. Keep changes small and in focused commits so they merge cleanly with AI Studio edits.

**Lockfile:** whenever `package.json` dependencies change, run `bun install` and commit the updated `bun.lock` in the same commit. CI installs with `--frozen-lockfile` and fails if the two disagree. This has broken CI twice when an AI Studio sync restored an older `bun.lock`.

**esbuild:** keep `esbuild` at `^0.25.0` in both `package.json` and `bun.lock` to match what AI Studio's sync writes. Bun does not enforce Vite 8's optional peer range (`esbuild ^0.27.0 || ^0.28.0`), so `bun install --frozen-lockfile` and `bun run check` pass (Vite 8 uses Rolldown by default), though a plain `npm install` will fail peer resolution unless run with `--legacy-peer-deps`. If changing `esbuild` again, update `package.json` and `bun.lock` together and run `bun run check`.

## Rules

- **State lives in `src/App.tsx`.** Views get data and callbacks as props. Do not add a state library or a router without discussing it first. Persisted `localStorage` keys: `thalam_selected_city`, `thalam_booked_pass`, `thalam_theme`, `thalam_hold_expires_at`.
- **Navigate only through `navigateTo`.** It handles history, back targets and starting the hold. Never set `view` directly.
- **Money is whole rupees.** Use `formatINR` for display and `computeEqualShares` for splits. Shares must always add up to the total exactly.
- **Reset stale state.** Anything that changes the gig, tier, pass count or squad must clear custom shares and set `hasBookedPass = false` (keeping the last confirmed `bookedPass` until a replacement payment confirms), as the existing handlers do.
- **Modals & resilience.** Keep modal sheets wired through `src/hooks/useModalDialog.ts` (scroll lock, Escape close, `Tab`/`Shift+Tab` focus trap, focus restoration) and keep `ErrorBoundary` wrapping `<App />` in `src/main.tsx`.
- **Mobile first.** Keep touch targets at 44px minimum (48px for primary CTAs) and keep the safe-area padding utilities. Check every layout change at 390px, 820px and 1440px. Tablet width (820px) is where layouts have broken before. The screenshot script fails on overlapping elements or serious `axe-core` issues, so run it after layout changes.
- **Design tokens.** Colors and fonts come from the theme in `src/index.css`, which mirrors `design/`. Do not hard-code new hex values in components.
- **Do not remove** the `copy-unbundled-src-assets` plugin or the `DISABLE_HMR` handling in `vite.config.ts`. AI Studio and production image paths depend on them.
- **Images** go in `src/assets/images/`. `src/test/bookingData.test.ts` checks that every referenced image exists.
- **Secrets.** The app needs no env vars (`.env.example` documents this). Never commit a real `.env`.

## Tests

- Add or update a test in `src/test/` for every behaviour change. The suites are organised by data helpers, app regression and edge cases.
- The unit tests run in jsdom and cannot see layout. For UI changes, also run the screenshot script (below) and look at the images.

## Screenshots

Reference screenshots live in `demo/screenshots/{mobile,tablet,desktop}/` and are linked from `README.md`. After a UI change, regenerate them:

```bash
bun run build
bunx vite preview --port 4173 --strictPort --host 127.0.0.1 &
python scripts/capture_screenshots.py
```

The script also checks every captured screen for overlapping elements at the top, middle and bottom of the page, and runs `axe-core` for `critical`/`serious` WCAG accessibility violations, exiting non-zero if it finds any. Do not commit screenshots from a failing run. Do not use Playwright's `full_page=True` for new captures: it paints fixed bars mid-page. The script's `shot(..., full=True)` resizes the viewport instead.

Keep the file names stable so links in `README.md` and `docs/user-flows.md` keep working. If you add a screen, add it to the script, `demo/screenshots/README.md` and `docs/user-flows.md`.

## Docs to keep in step

- New screen, flow, or state rule: `README.md`, `docs/user-workflows.md`, `docs/user-flows.md`, `docs/architecture.md`
- Bug found: add it to `docs/issues.md`. Bug fixed: delete its entry from `docs/issues.md`.
- New command or tool: this file and `docs/testing.md`
