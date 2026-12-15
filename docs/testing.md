# Testing

## Automated checks

```bash
bun install      # CI: bun install --frozen-lockfile
bun run lint     # tsc --noEmit
bun run test     # vitest run (jsdom + Testing Library). Not `bun test`, which is Bun's own runner.
bun run check    # lint + test + production build
```

CI (`.github/workflows/ci.yml`) runs `bun install --frozen-lockfile` and `bun run check` on every push and pull request to `main`. The frozen install fails if `bun.lock` does not match `package.json`, so commit both together.

Test files:

- `src/test/bookingData.test.ts`: catalog integrity (6 cities, unique IDs, valid image assets), nearest-city mapping, equal-split rounding, INR and countdown formatting
- `src/test/appRegression.test.tsx`: default state, city switching, GPS success, failure and stale callbacks, My Passes empty state, hold lifecycle, custom split resets, add/remove/Undo, UPI validation, timer expiry and Re-hold, popstate history, theme toggle
- `src/test/edgeCasesAndFlows.test.tsx`: search and genre empty states, missing geolocation, non-featured gigs and the 1 to 8 pass bounds, Add Friend validation, pass preservation across cities, back navigation, broken image fallback, timer not ticking before a hold, 15:00 deep-link timer, unassigned pass warning (including responsive wrapping), post-pay back guard, modal scroll locking, custom-split row alignment, home-only theme toggle, settled squad Split Pay reset, two-line QR pass card title, and `localStorage` pass persistence across reloads
- `src/test/setup.ts`: jest-dom matchers, a `window.scrollTo` stub, and per-test cleanup of localStorage, URL hash and theme

These tests run in jsdom, so they cannot see layout. The screenshot run below covers that.

## Screenshot run (visual check, layout check and smoke test)

`scripts/capture_screenshots.py` drives a real Chromium through the main flow at three sizes and writes `demo/screenshots/<device>/*.webp`. It exits non-zero if:

- a flow step cannot be completed
- the page throws an error
- any two visible text or control elements overlap within the same layer (page, fixed bar or dialog), checked at the top, middle and bottom of every captured screen
- a control is hidden under the fixed header or bottom tab bar at the start or end of a page

```bash
bun run build
bunx vite preview --port 4173 --strictPort --host 127.0.0.1 &
pip install playwright pillow
python -m playwright install chromium
python scripts/capture_screenshots.py
```

Sizes:

- Mobile: 390 x 844 at 2x (touch)
- Tablet: 820 x 1180 at 2x (touch)
- Desktop: 1440 x 900 at 1x

Set `THALAM_URL` to point the script at another server, such as `bun run dev` on port 3000.

**Full-page captures.** Playwright's `full_page=True` stitches the page together and paints fixed and sticky bars where they sat in the first viewport, so the mobile tab bar appears in the middle of the image on top of content. The live page does not do this. The script avoids it by resizing the viewport to the full page height before capturing, so fixed bars land at the real top and bottom.

Re-run the script after any UI change, compare the images in the diff, and commit the updated screenshots in the same pull request.

## Manual checks the scripts do not cover

- Real device safe areas (iPhone notch, Android gesture bar)
- `navigator.share` on iOS Safari and Android Chrome
- GPS permission prompts on real devices
