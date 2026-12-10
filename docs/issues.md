# Known Issues

Found while capturing the reference screenshots on 10 Dec 2026 against commit `101a95c` (production build served with `vite preview`, Chromium via Playwright).

Viewports used:

- Mobile: 390 x 844 at 2x
- Tablet: 820 x 1180 at 2x
- Desktop: 1440 x 900 at 1x

No console errors, uncaught exceptions or horizontal overflow showed up on any screen at any of the three sizes. The full booking flow (home, city picker, concert detail, squad split, add friend, custom split, UPI pay, QR pass) completes on all three. Everything below is something that works but behaves wrongly or looks broken.

---

## ISSUE-01: Settlement rows overlap on the QR pass screen at tablet width (fixed)

- **Status:** Fixed in `src/components/BookedQrPassView.tsx` by using `flex-wrap` on the settlement rows (`min-w-[200px] flex-1` on member details, wrapping on the action group without `shrink-0`) so actions wrap cleanly onto a second line whenever horizontal space is tight.
- **Severity:** Medium (visual, blocks reading who has paid)
- **Screen:** Booked QR Pass, "Squad Split Status" list
- **Viewport:** Tablet (820px). Desktop is usable but truncates names (see ISSUE-06). Mobile is fine.
- **Evidence:** `demo/screenshots/tablet/11-booked-qr-pass.webp`, `demo/screenshots/tablet/12-booked-qr-pass-full.webp`

**Steps**

1. Open the app at 820px width.
2. Pick Passes, Continue to Squad Split, Pay & Send Links.
3. Look at the per-member rows under "Squad Split Status".

**Actual:** The `Copy Link`, `WhatsApp` and `Mark Paid` buttons are drawn on top of the member name, amount and UPI handle. Names are not readable.

**Expected:** Each row shows the member details and the three actions without overlap.

**Likely cause:** In `src/components/BookedQrPassView.tsx`, each row switches to a horizontal layout at `sm` (640px) via `sm:flex-row`, but from `md` (768px) the list sits in a `md:col-span-7` column of a 12-column grid, so at tablet width the row is only about 420px wide. The action group is `shrink-0` and the details block cannot shrink below its content. Moving the row breakpoint to `lg:flex-row` (stack until 1024px), or letting the action group wrap, fixes it.

---

## ISSUE-02: Browser back after paying reopens checkout with an active Pay button (fixed)

- **Status:** Fixed in `src/App.tsx` and `src/components/SplitSquadView.tsx`. `SplitSquadView` now receives `hasBookedPass`, `paidMethodLabel`, and `onGoToPass`. When a pass is already confirmed, `#split` shows a `Paid` badge, hides the UPI checkout form, and swaps the primary button to `View Booked QR Pass` until the user edits the squad, tier, or pass count. Covered by regression tests in `src/test/edgeCasesAndFlows.test.tsx`.
- **Severity:** Medium (in a real UPI integration this invites a second payment)
- **Screens:** Booked QR Pass, then Split with Squad
- **Viewport:** All

**Steps**

1. Pick Passes, Continue to Squad Split, Pay & Send Links. The QR pass opens (`#pass`).
2. Press the browser back button (or Android system back).

**Actual:** The app returns to `#split`. The hold timer is still running and the primary CTA still reads "Pay ₹X & Send Links". Tapping it runs checkout again.

**Expected:** Once a pass is booked, the split screen should show the booked state (for example "Paid via GPay, view pass") and not offer to pay again. Alternatively, back from a confirmed pass should go to home.

**Notes:** `hasBookedPass` is already tracked in `src/App.tsx` and is used to route the Split Pay tab to the pass. `SplitSquadView` does not receive it, so it cannot render a paid state.

---

## ISSUE-03: Pass count and squad size are independent, so passes can go unassigned (fixed)

- **Status:** Fixed in `src/components/SplitSquadView.tsx`. When `ticketCount !== members.length`, an inline warning banner states the mismatch (unassigned passes or members needing passes) and provides `Add friend` and `Adjust passes` buttons. Covered by regression tests in `src/test/edgeCasesAndFlows.test.tsx`.
- **Severity:** Low (logic gap, no crash)
- **Screens:** Concert Detail, Split with Squad
- **Evidence:** `demo/screenshots/mobile/07-concert-detail-pass-selection.webp` (5 passes, "~₹561 / friend"), `demo/screenshots/mobile/08-squad-split-equal.webp` (5x Squad Standing split across 4 members)

**Steps**

1. On Concert Detail, increase the pass count from 4 to 5 and continue.
2. The squad still has 4 members.

**Actual:** The total for 5 passes (₹2,245) is split four ways (₹562 / ₹561 / ₹561 / ₹561). The 5th pass has no owner and nothing tells the user.

**Expected:** Either the pass count follows the squad size, or the split screen warns when they differ ("5 passes, 4 people: add a friend or reduce passes").

---

## ISSUE-04: Hold timer starts at 07:45 on a deep link but 15:00 in the normal flow (fixed)

- **Status:** Fixed in `src/App.tsx` and `README.md`. `countdownSeconds` now initializes to `15 * 60` (`15:00`) so `#split` deep links match normal navigation. Covered by regression tests in `src/test/edgeCasesAndFlows.test.tsx`.
- **Severity:** Low (inconsistency)
- **Screen:** Split with Squad

**Steps**

1. Open `/#split` directly in a fresh tab: the timer starts at `07:45`.
2. Open `/`, then Pick Passes, then Continue to Squad Split: the timer starts at `15:00`.

**Cause:** `countdownSeconds` is initialised to `7 * 60 + 45` in `src/App.tsx`, while `navigateTo('split')` resets it to `15 * 60`. The README also describes the timer as starting at `07:45`. Pick one value and use it in both places.

---

## ISSUE-05: A booked pass is lost on page reload

- **Severity:** Low (known demo limitation)
- **Screen:** My Passes

**Steps**

1. Complete a booking so the QR pass shows.
2. Reload the page on `#pass`.

**Actual:** "No Squad Passes Yet". Only the selected city is persisted (`localStorage` key `thalam_selected_city`). The hold, squad, split and booking all live in React state.

**Expected for a demo:** Acceptable, but worth stating in the UI or persisting the booked pass to `localStorage` so the "My Passes" tab means something after a refresh.

---

## ISSUE-06: Member names truncate in the settlement list on desktop (fixed)

- **Status:** Fixed alongside ISSUE-01 in `src/components/BookedQrPassView.tsx`. Removed `truncate` from member names and gave the member details block `min-w-[200px] flex-1` with a wrapping action row.
- **Severity:** Low (cosmetic)
- **Viewport:** Desktop (1440px)
- **Evidence:** `demo/screenshots/desktop/11-booked-qr-pass.webp`

Names such as "Meera Varma" and "Rohan Menon" render as "Meera Var..." and "Rohan Me..." because the row gives most of its width to the three action buttons. The same fix as ISSUE-01 (stack or wrap the actions) gives names room.

---

## ISSUE-07: CI fails at `npm install` on main (fixed)

- **Status:** Fixed in `.github/workflows/ci.yml` (`oven-sh/setup-bun@v2`, `bun install --frozen-lockfile`, and `bun run check`) after bumping `esbuild` to `^0.28.0` and updating `bun.lock`.
- **Severity:** Medium (CI was red on every push, so it caught nothing)
- **Where:** `.github/workflows/ci.yml`, job `verify`

**Was:** `npm install` exited with `ERESOLVE could not resolve`. `package.json` pins `esbuild@^0.25.0` as a dev dependency, while `vite@8.4.2` (resolved from `^8.3.0`) declares the peer `esbuild@"^0.27.0 || ^0.28.0"`. `npm run check` never ran. Local installs passed under Bun, which does not enforce peer ranges the same way.

**Resolution:** CI now runs `bun install --frozen-lockfile`, pinning every workflow run to the committed `bun.lock`.

---

## Housekeeping (not user-facing)

- `package.json` lists `@google/genai`, `express`, `dotenv` and `motion`, but nothing under `src/` imports them. `metadata.json` declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`, but the app makes no Gemini calls. These come from the AI Studio template. Remove them, or keep them if Gemini features are planned.
- `package.json` still has the template name `react-example`.
- `.env.example` documents `GEMINI_API_KEY` and `APP_URL`, but the client code reads neither.

---

## Checked and working

These were exercised during capture and behaved correctly:

- City picker: switching cities, GPS "Use my current location" (resolves Kochi from Kochi coordinates)
- Genre tabs and keyword search, including the empty state ("No gigs match ...") with recovery actions
- Dark mode toggle
- My Passes empty state before any hold
- Pass tier selection and the quantity stepper
- Add friend via quick contacts, remove member with Undo
- Custom split guard: an unbalanced split shows "₹X left" and blocks payment with "Adjust custom shares so the split equals ₹Y."
- Custom UPI ID validation: `not-a-upi` is rejected with "Enter a valid UPI ID (for example: diya@okicici)."
- Hold expiry: after 15 minutes the header shows Re-hold and payment is blocked with a clear message
- Deep links to `#home`, `#split` and `#pass`
