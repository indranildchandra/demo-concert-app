# Known Issues

Open issues only. When an issue is fixed, delete its entry here; the fix stays in git history and the PR that closed it.

Last full check: 10 Dec 2026, against `main` at `2a6a5a0` plus the lockfile fix. Production build (`vite preview`) in Chromium via `scripts/capture_screenshots.py` at:

- Mobile: 390 x 844 at 2x
- Tablet: 820 x 1180 at 2x
- Desktop: 1440 x 900 at 1x

## What was checked

Every screen and state below was audited at the top, middle and bottom of the page on all three sizes. The check looks for any two visible text or control elements overlapping within the same layer (page, fixed bar, or dialog), and for controls hidden under the fixed header or bottom tab bar at the start or end of the page.

- Home (light and dark), city picker, city switch, genre filter, empty search
- My Passes with no booking
- Concert detail and pass selection
- Split with Squad: pass/squad mismatch warning, add friend sheet, equal split, custom split
- QR pass with friends pending, QR pass with all shares settled
- Split with Squad after paying and pressing back (paid state)

Result: no overlapping elements, no controls hidden under fixed bars, no console errors or uncaught exceptions. The only intentional overlap is the search box's clear (X) button, which sits inside the input; the input reserves 40px of right padding for it.

To confirm the check is not blind, it was also run against the older build from commit `c5c0392`. It caught the settlement-row overlap that existed at tablet width there (7 overlaps on the QR pass screen).

The overlap check now runs every time the screenshots are regenerated, so a layout regression fails the script.

---

## ISSUE-05: A booked pass is lost on page reload

- **Severity:** Low (demo limitation)
- **Screen:** My Passes (`#pass`)

**Steps**

1. Complete a booking so the QR pass shows.
2. Reload the page.

**Actual:** "No Squad Passes Yet". Only the selected city is persisted (`localStorage` key `thalam_selected_city`). The booked pass snapshot (`bookedPass`), hold, squad and split live in React state in `src/App.tsx`.

**Expected:** Persist `bookedPass` to `localStorage` so My Passes survives a refresh, or say in the UI that passes are not saved in this demo.

---

## ISSUE-08: Pass title truncates on the QR pass card at tablet width

- **Severity:** Low (cosmetic)
- **Screen:** Booked QR Pass, pass card header
- **Viewport:** Tablet (820px). Mobile and desktop show the full title.
- **Evidence:** `demo/screenshots/tablet/11-booked-qr-pass.webp`

**Actual:** "Hanumankind · Kochi Pit" renders as "Hanumankind · Kochi ...". The pass card sits in the narrow left column (`md:col-span-5`) next to the artwork thumbnail, and the title is single-line with `truncate`.

**Expected:** The full gig name is readable on the gate pass. Allow the title to wrap to two lines (`line-clamp-2` instead of `truncate`), or stack the thumbnail above the title between `md` and `lg`.

---

## ISSUE-09: Pass/squad mismatch warning wraps into a narrow column on mobile

- **Severity:** Low (cosmetic)
- **Screen:** Split with Squad, mismatch warning ("5 passes for 4 people: 1 pass is unassigned...")
- **Viewport:** Mobile (390px)
- **Evidence:** `demo/screenshots/mobile/08-squad-split-equal.webp`

**Actual:** The message and the two buttons (`Add friend`, `Adjust passes`) share one row, so the message wraps to five short lines in about 40 percent of the width. It is readable and nothing overlaps, but it is the tallest element above the squad list.

**Expected:** The row already uses `flex-wrap`, but the message block is `flex-1 min-w-0`, so it shrinks instead of pushing the buttons to a new line. Giving the message a minimum width (for example `min-w-[220px]`) or `basis-full sm:basis-auto` moves the buttons under it on mobile and lets the message use the full width.

---

## Housekeeping (not user-facing)

- `package.json` lists `@google/genai`, `express`, `dotenv` and `motion`, but nothing under `src/` imports them. `metadata.json` declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`, but the app makes no Gemini calls. These come from the AI Studio template. Remove them, or keep them if Gemini features are planned.
- `package.json` still has the template name `react-example`.
- `.env.example` documents `GEMINI_API_KEY` and `APP_URL`, but the client code reads neither.
