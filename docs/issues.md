# Known Issues

Open issues only. When an issue is fixed, delete its entry here. Do not mark it fixed or keep a resolved section; git history and the PR that closed it are the record.

Last full check: 16 Dec 2026, against `main` at `792e6de` plus the lockfile fix. Production build (`vite preview`) in Chromium via `scripts/capture_screenshots.py` at:

- Mobile: 390 x 844 at 2x
- Tablet: 820 x 1180 at 2x
- Desktop: 1440 x 900 at 1x

## What was checked

Every screen and state below was audited at the top, middle and bottom of the page on all three sizes. The check looks for any two visible text or control elements overlapping within the same layer (page, fixed bar, or dialog), and for controls hidden under the fixed header or bottom tab bar at the start or end of the page.

- Home (light and dark), city picker, city switch, genre filter, empty search
- My Passes with no booking, and a booked pass surviving a page reload
- Concert detail and pass selection
- Split with Squad: pass/squad mismatch warning, add friend sheet, equal split, custom split
- QR pass with friends pending, QR pass with all shares settled
- Split with Squad after paying and pressing back (paid state)

Result: no overlapping elements, no controls hidden under fixed bars, no console errors or uncaught exceptions. The only intentional overlap is the search box's clear (X) button, which sits inside the input; the input reserves 40px of right padding for it.

The overlap check now runs every time the screenshots are regenerated, so a layout regression fails the script.

## Open issues

No open user-facing issues.

## Pending enhancements

- **Real QR code encoding (ISO/IEC 18004):** `BookedQrPassView.tsx` currently renders a deterministic visual hash matrix labeled as a preview (`not scannable`). Replace `buildQrPattern` with a real QR code encoder (encoding the demo booking payload) if real phone scanning is needed.
- **Regenerate `demo/screenshots/`:** Re-run `scripts/capture_screenshots.py` (locally with Playwright or via the CI `visual-check` job) so reference screenshots reflect the latest demo disclaimers, QR preview caption, solo/custom split labels, and `axe-core` audit pass.

## Housekeeping (not user-facing)

- `metadata.json` still declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` because the AI Studio platform configuration requires keeping it. The app makes no Gemini calls.
