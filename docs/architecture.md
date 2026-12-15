# Architecture

THALAM is a single-page React 19 app built with Vite 8 and Tailwind CSS v4. It has no backend: the concert catalog, pass tiers, squad and contacts are static data in `src/data/bookingData.ts`, and all booking state lives in React state inside `src/App.tsx`.

## Screens and routing

There is no router library. `App.tsx` holds a `view` value of type `AppView` (`home | concert | split | pass`) and mirrors it to the URL hash.

- `#home`: `HomeDiscoveryView` (default)
- `#concert`: `ConcertDetailView`
- `#split`: `SplitSquadView`
- `#pass`: `BookedQrPassView`

`navigateTo(view)` is the only way to change screens. It pushes a history entry, scrolls to top, and records where the user came from (`splitBackTarget`, `passBackTarget`) so the in-app back arrow returns to the right screen. A `popstate` listener keeps browser back and forward in sync with `view`.

Two overlays sit on top of any screen:

- `CityPickerSheet`: bottom sheet on mobile, modal on desktop
- `AddFriendSheet`: same pattern

## State model

All state is owned by `App.tsx` and passed down as props. Components do not keep booking state of their own, apart from local UI state such as input drafts and the paying spinner.

- **City:** `selectedCityId`. Persisted in `localStorage` under `thalam_selected_city`. Invalid stored values fall back to `kochi`.
- **Gig selection:** `selectedEventId`, `selectedTierId`, `ticketCount` (1 to 8)
- **Squad:** `members` (seeded from `INITIAL_SQUAD_MEMBERS`), `removedMember` for Undo
- **Split:** `splitMode` (`equal | custom`), per-member `customAmount`
- **Payment:** `selectedUpi`, `useCustomUpi`, `customUpiId`, `confirmedPaymentLabel`
- **Hold:** `hasActiveHold`, `countdownSeconds` (15 minutes). A hold starts only when the user enters `#split`. The timer ticks once a second while a hold is active.
- **Booking:** `hasBookedPass` and `bookedPass`. `hasBookedPass` is set when payment is confirmed and passed to `SplitSquadView`, so navigating back to `#split` shows the paid state instead of a second checkout. Changing the gig, tier, count, or squad resets it. `bookedPass` is a snapshot of the confirmed booking (gig, tier, pass count, members, shares, payment method, booking reference) that backs My Passes and is persisted in `localStorage` under `thalam_booked_pass` so confirmed passes survive page reloads. Settling every share resets the Split Pay draft through `resetSplitDraftState` while `bookedPass` keeps the confirmed pass.
- **Theme:** `isDark`. Not persisted.

Changing the selected gig goes through `resetEventBookingState`, which clears the hold, the booking, custom shares and paid flags so stale numbers never carry across gigs.

## Money

- `formatINR` formats whole rupees with `en-IN` grouping.
- `computeEqualShares(total, count)` splits a total into whole-rupee shares and adds the whole remainder to the first share (the payer, "You"), so shares always add up to the total exactly.
- Custom splits must add up to the total before payment is allowed.

There is no real payment. "Pay & Send Links" waits 650 ms and then confirms. Share links use `navigator.share` when available and fall back to the clipboard.

## Location

`CityPickerSheet` calls `navigator.geolocation.getCurrentPosition` and maps the result to the nearest supported city with `findNearestCity` (smallest squared lat/lng difference). Permission errors and missing geolocation are handled, and late callbacks after the sheet closes are ignored.

## Styling

- Tailwind v4 via `@tailwindcss/vite`. Theme tokens (colors, fonts) are defined in `src/index.css` and mirror the Stitch design system in `design/`.
- Dark mode uses a Tailwind `@custom-variant dark` keyed on a class set by `App.tsx`.
- Fonts: Red Hat Display (headings), Commissioner (body), Red Hat Mono (prices, handles, timers).
- Mobile ergonomics: safe-area padding, 44px minimum touch targets, `prefers-reduced-motion` respected.

## Build notes

- `vite.config.ts` copies `src/assets` into `dist/` after the build, so root-relative image paths keep working in production. Do not remove that plugin.
- HMR and file watching are disabled when `DISABLE_HMR=true`. AI Studio sets this.

## Where this came from

The app was generated and iterated in Google AI Studio from the Stitch design export in `design/`. The AI Studio project syncs to this repo, so commits can arrive from AI Studio as well as from local edits. See `AGENTS.md` for how to work with that.
