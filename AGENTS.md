# AGENTS.md

Instructions for coding agents (Claude Code, Gemini in AI Studio, Codex, Cursor and others) working in this repo.

## What this is

THALAM is a front-end-only demo of a concert booking app with squad split-pay over UPI. It uses React 19, TypeScript, Vite 8 and Tailwind CSS v4. There is no backend and no real payment. All data is static in `src/data/bookingData.ts`.

Read these before changing anything:

- `docs/architecture.md`: screens, hash routing, state model, money rules
- `docs/user-workflows.md`: detailed user workflows, state transitions, validation guards and edge cases
- `docs/user-flows.md`: concise screen order and reference screenshots
- `docs/issues.md`: open bugs only. Check here before "fixing" something that may be intended. Add an entry when you find an issue and delete the entry when you fix it. Do not keep fixed issues in the file.

## Commands

```bash
bun install      # CI uses: bun install --frozen-lockfile
bun run dev      # http://localhost:3000
bun run lint     # type-check
bun run test     # vitest
bun run check    # lint + test + build. Must pass before you commit.
```

## Two sources of commits

This repo is synced from a Google AI Studio project, so commits land from AI Studio as well as from local work. Before you start, pull the latest `main`. Keep changes small and in focused commits so they merge cleanly with AI Studio edits.

**Lockfile:** whenever `package.json` dependencies change, run `bun install` and commit the updated `bun.lock` in the same commit. CI installs with `--frozen-lockfile` and fails if the two disagree. This has broken CI twice when an AI Studio sync restored an older `bun.lock`.

**esbuild:** keep `esbuild` at `^0.28.0` in both `package.json` and `bun.lock`. Vite 8.4 requires `esbuild ^0.27 || ^0.28`, so 0.25 breaks `npm install`, and a lockfile on 0.25 against `package.json` on 0.28 fails the frozen install in CI. If a build problem seems to need a different esbuild version, change `package.json` and `bun.lock` together and run `bun run check`.

## Rules

- **State lives in `src/App.tsx`.** Views get data and callbacks as props. Do not add a state library or a router without discussing it first.
- **Navigate only through `navigateTo`.** It handles history, back targets and starting the hold. Never set `view` directly.
- **Money is whole rupees.** Use `formatINR` for display and `computeEqualShares` for splits. Shares must always add up to the total exactly.
- **Reset stale state.** Anything that changes the gig, tier, pass count or squad must clear custom shares and `hasBookedPass`, as the existing handlers do.
- **Mobile first.** Keep touch targets at 44px minimum (48px for primary CTAs) and keep the safe-area padding utilities. Check every layout change at 390px, 820px and 1440px. Tablet width (820px) is where layouts have broken before. The screenshot script fails on overlapping elements, so run it after layout changes.
- **Design tokens.** Colors and fonts come from the theme in `src/index.css`, which mirrors `design/`. Do not hard-code new hex values in components.
- **Do not remove** the `copy-unbundled-src-assets` plugin or the `DISABLE_HMR` handling in `vite.config.ts`. AI Studio and production image paths depend on them.
- **Images** go in `src/assets/images/`. `src/test/bookingData.test.ts` checks that every referenced image exists.
- **Secrets.** `.env.example` documents `GEMINI_API_KEY` and `APP_URL`. Never commit a real `.env`.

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

The script also checks every captured screen for overlapping elements at the top, middle and bottom of the page, and exits non-zero if it finds any. Do not commit screenshots from a failing run. Do not use Playwright's `full_page=True` for new captures: it paints fixed bars mid-page. The script's `shot(..., full=True)` resizes the viewport instead.

Keep the file names stable so links in `README.md` and `docs/user-flows.md` keep working. If you add a screen, add it to the script, `demo/screenshots/README.md` and `docs/user-flows.md`.

## Docs to keep in step

- New screen, flow, or state rule: `README.md`, `docs/user-workflows.md`, `docs/user-flows.md`, `docs/architecture.md`
- Bug found: add it to `docs/issues.md`. Bug fixed: delete its entry from `docs/issues.md`.
- New command or tool: this file and `docs/testing.md`
