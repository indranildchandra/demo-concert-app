# Testing

## Automated checks

```bash
npm run lint     # tsc --noEmit
npm test         # vitest run (jsdom + Testing Library)
npm run check    # lint + test + production build
```

CI (`.github/workflows/ci.yml`) runs `bun install --frozen-lockfile` and `bun run check` on every push and pull request to `main`.

Test files:

- `src/test/bookingData.test.ts`: catalog integrity (6 cities, unique IDs, valid image assets), nearest-city mapping, equal-split rounding, INR and countdown formatting
- `src/test/appRegression.test.tsx`: default state, city switching, GPS success, failure and stale callbacks, My Passes empty state, hold lifecycle, custom split resets, add/remove/Undo, UPI validation, timer expiry and Re-hold, popstate history, theme toggle
- `src/test/edgeCasesAndFlows.test.tsx`: search and genre empty states, missing geolocation, non-featured gigs and the 1 to 8 pass bounds, Add Friend validation, pass preservation across cities, back navigation, broken image fallback, timer not ticking before a hold, 15:00 deep-link timer, unassigned pass warning, post-pay back guard, modal scroll locking, custom-split row alignment, home-only theme toggle, and read-only lock when all squad shares settle
- `src/test/setup.ts`: jest-dom matchers, a `window.scrollTo` stub, and per-test cleanup of localStorage, URL hash and theme

These tests run in jsdom, so they do not catch layout problems directly. Use the screenshot run below to verify visual layout across mobile, tablet and desktop.

## Screenshot run (visual check and smoke test)

`scripts/capture_screenshots.py` drives a real Chromium through the main flow at three sizes and writes `demo/screenshots/<device>/*.webp`. It exits non-zero if any step cannot be completed or the page throws.

```bash
npm run build
npx vite preview --port 4173 --strictPort --host 127.0.0.1 &
pip install playwright pillow
python -m playwright install chromium
python scripts/capture_screenshots.py
```

Sizes:

- Mobile: 390 x 844 at 2x (touch)
- Tablet: 820 x 1180 at 2x (touch)
- Desktop: 1440 x 900 at 1x

Set `THALAM_URL` to point the script at another server, such as `npm run dev` on port 3000.

Re-run it after any UI change, compare the images in the diff, and commit the updated screenshots in the same pull request.

## Manual checks the scripts do not cover

- Real device safe areas (iPhone notch, Android gesture bar)
- `navigator.share` on iOS Safari and Android Chrome
- GPS permission prompts on real devices
