# User Workflows

Developer reference for every end-to-end workflow in THALAM, including triggers, state transitions, validation guards, and edge cases. All application state lives in `src/App.tsx`; screen components receive data and callbacks as props.

## 1. Gig Discovery and City Grounding

- **Entry screen:** `#home` (`HomeDiscoveryView`), default `selectedCityId` is `kochi` (loaded from `localStorage` key `thalam_selected_city`, falling back to `kochi` if missing or invalid).
- **Opening the city picker:** Tapping the city button in the header (`THALAM | <City>`) opens `CityPickerSheet`. Pressing `Escape`, clicking the backdrop, or firing `popstate` closes it.
- **Selecting a city:** Choosing one of the 6 cities (`kochi`, `jaipur`, `indore`, `coimbatore`, `chandigarh`, `mysuru`) or `all` persists `selectedCityId` to `localStorage` and closes the sheet.
  - `HomeDiscoveryView` resets `searchQuery` and `selectedGenre` to `All` when `selectedCityId` changes so filters from the previous city do not hide gigs in the new city.
  - If `hasActiveHold` and `hasBookedPass` are both `false` and `cityId !== 'all'`, `handleSelectCity` updates `selectedEventId` and `selectedTierId` to the chosen city's featured gig without starting a hold.
  - Browsing or switching cities never sets `hasActiveHold` to `true`.
- **GPS location detection:** Clicking "Use my current location" calls `navigator.geolocation.getCurrentPosition`, maps coordinates via `findNearestCity`, selects that city, and closes the sheet.
  - Missing `navigator.geolocation` or denied permission displays an inline fallback message.
  - If the user closes `CityPickerSheet` before geolocation resolves, `isOpenRef` drops the late callback.
- **Search, genre filter, and empty state:** Keyword search matches artist, title, venue, city, or genre. Genre tabs filter to `All Gigs`, `Hip-Hop`, `Indie & Folk`, or `Electronic`. When zero gigs match, an empty state renders `"Show All in <City>"` and `"Switch City"`. Clicking the `THALAM` wordmark resets both search and genre filter.

- **Concept-demo notice:** The Home footer includes a subtle disclaimer noting sample concert listings and simulated UPI checkout (no real tickets or payments).
- **Root resilience and code splitting:** `ErrorBoundary` (`src/components/ErrorBoundary.tsx`) wraps `<App />`, and secondary screens (`ConcertDetailView`, `SplitSquadView`, `BookedQrPassView`) load lazily via `React.lazy` and `Suspense`.

Reference captures: `demo/screenshots/mobile/01-home-discovery.webp` through `05-home-dark-mode.webp`.

## 2. Pass Selection and Concert Detail

- **Entering concert detail:** Tapping `"Pick Passes"` on the featured hero or `"Select Passes"` on any grid card invokes `handleSelectEvent(eventId)`.
  - If the chosen event differs from `selectedEventId`, `resetEventBookingState` (via `resetSplitDraftState`) resets `ticketCount` (`4`), `hasActiveHold` (`false`), `hasBookedPass` (`false`), `splitMode` (`equal`), `selectedUpi` (`GPay`), `useCustomUpi` (`false`), `customUpiId` (`''`), `removedMember` (`null`), and default `members` (`paid: false`, `customAmount: undefined`), and clears `thalam_hold_expires_at` (`countdownSeconds` back to `15 * 60`). Any previously confirmed `bookedPass` stays saved in `localStorage` until a replacement payment confirms.
- **Tier and pass count selection:** `ConcertDetailView` displays gig-specific tiers (`selectedEvent.tiers`) and a quantity stepper bounded to `1` through `8` (`Decrease pass count` disabled at `1`, `Increase pass count` disabled at `8`).
  - Changing the tier (`onSelectTier`) or ticket count (`onChangeTicketCount`) sets `hasBookedPass = false` (keeping any prior `bookedPass` intact until re-paying), resets `splitMode` to `equal`, clears `customAmount`, and resets friend `paid` flags so stale custom amounts cannot mismatch the new total.
- **Proceeding to split:** Tapping `"Continue to Squad Split"` calls `navigateTo('split')`, which sets `splitBackTarget = 'concert'`, sets `hasActiveHold = true`, and resets `countdownSeconds` to `15 * 60` if no hold was active.

Reference capture: `demo/screenshots/mobile/07-concert-detail-pass-selection.webp`.

## 3. Squad Hold Lifecycle

- **Hold start:** `hasActiveHold` starts as `false` on `#home` and `#pass`. It becomes `true` only when entering `#split` (via `"Continue to Squad Split"`, `"Split 4-Way"`, `"Start Squad Split"`, nav `"Split Pay"`, or loading `#split` directly).
- **Hold timer:** `countdownSeconds` derives from the persisted deadline `thalam_hold_expires_at` in `localStorage` (defaulting to `15 * 60` / `15:00` when starting a hold or deep-linking to `#split`). An interval ticks once per second while `hasActiveHold || (bookedPass !== null && !isBookedPassAllPaid)` is `true`. Reloading directly on `#split` with a pending `bookedPass` restores its event, tier, pass count, members, split mode, `selectedUpi`, `useCustomUpi`, and `customUpiId`.
- **Home banner:** While `hasActiveHold || hasBookedPass` is `true`, `HomeDiscoveryView` shows the active booking strip above the toolbar. When `!hasBookedPass`, clicking the dismiss (`X`) button calls `handleDismissHold`, clearing `hasActiveHold` and `thalam_hold_expires_at`, and syncing `selectedEventId` back to the currently viewed city's headliner if needed.
- **Hold expiry:** When `countdownSeconds` hits `0` (including after reloading with an expired `thalam_hold_expires_at`), payment is blocked with an inline error message (`role="alert"`) and the `SplitSquadView` header replaces the timer badge with `"Re-hold"`. Clicking `"Re-hold"` writes a fresh 15-minute deadline to `thalam_hold_expires_at`, resets `countdownSeconds` to `15 * 60`, and clears the error.

## 4. Squad Management and Cost Splitting

- **Pass count vs squad size check:** If `ticketCount !== members.length`, `SplitSquadView` renders a non-blocking status banner noting unassigned passes or extra members, with `"Add friend"` and `"Adjust passes"` shortcuts.
- **Adding a friend:** Clicking `"Add friend"` opens `AddFriendSheet`. Users can one-tap from `QUICK_CONTACTS` or submit a custom name (`2` to `40` chars) and handle (`@user` or `name@bank`, no spaces, case-insensitive duplicate check).
  - Handles without `@` are auto-prefixed (`@handle`). UPI IDs containing `@` stay as entered.
  - When `splitMode` is `custom`, new members initialize with `customAmount: 0`.
- **Removing and undoing:** Clicking `X` on any non-self member removes them (`Diya (You)` cannot be removed), sets `hasBookedPass = false` (keeping any prior `bookedPass` saved until re-paying), and displays an inline `"Undo"` banner for the last removed member. Removing down to `1` member hides the split mode control and resets `splitMode` to `equal`.
- **Equal vs custom split:**
  - `equal` uses `computeEqualShares(totalAmount, members.length)`, assigning `Math.floor(total / count)` per member plus any integer rupee remainder to the first member (`isSelf`) so shares sum exactly to `totalAmount`.
  - Switching to `custom` seeds `customAmount` from the current equal shares. When `splitMode === 'custom'` and `members.length > 1`, the header displays `"Balanced"`, `"₹X left"`, or `"₹X over"`, and payment is blocked unless `splitDelta === 0`.

Reference captures: `demo/screenshots/mobile/08-squad-split-equal.webp` through `10-squad-split-custom.webp`.

## 5. UPI Checkout and Post-Pay Back Guard

- **UPI method selection:** Users choose `GPay`, `PhonePe`, `Paytm`, or toggle `"Or enter another UPI ID"`, which validates against `/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/`.
- **Simulated payment and double-click guard:** The checkout summary label reads `"Your pass total"` (solo), `"Your custom share"` (custom split), or `"Your 1/N share"` (equal split), paired with a demo disclaimer (`"No money is charged."`). Tapping `"Pay ₹X & Send Links"` (or `"Pay ₹X & Lock Pass"` for a solo 1-member pass) disables the Pay CTA (`isPaying = true`) for 650 ms, saves a `bookedPass` snapshot (including `useCustomUpi` and `customUpiId`) for `My Passes`, and navigates to `#pass`.
  - If all squad shares are already settled (for example, a single-member pass), the Split Pay draft state resets immediately (`resetSplitDraftState`).
  - While friend shares remain pending, `hasBookedPass` stays `true` on the Split Pay draft so pressing browser back renders `SplitSquadView` in its confirmed state:
    - Header badge shows `"Paid"` instead of the hold timer.
    - UPI selector is hidden and replaced with `"Paid ₹X via <method>"`.
    - Primary CTA becomes `"View Booked QR Pass"` instead of allowing a second payment.
    - Checkout re-enables only if the user edits the squad, tier, or pass count (which sets `hasBookedPass = false` while leaving the saved `bookedPass` intact until re-paying).
    - Reopening `"Edit Squad"` from `BookedQrPassView` restores the saved `useCustomUpi` and `customUpiId` fields alongside the squad and split mode.
  - Reference capture: `demo/screenshots/mobile/13-split-after-payment.webp`.
- **Theme switch scope and modal accessibility:** Light and dark mode switching is available only on `#home` (`HomeDiscoveryView`), persists in `localStorage` under `thalam_theme`, and syncs `<meta name="theme-color">` (`#141311` dark / `#FDF9F5` light). Modal sheets (`CityPickerSheet`, `AddFriendSheet`) share `useModalDialog` for background scroll locking, `Escape` dismissal, `Tab`/`Shift+Tab` focus trapping, and focus restoration to the opening trigger.

## 6. QR Gate Pass and Squad Settlement

- **Unbooked `My Passes` state:** Visiting `#pass` when `bookedPass` is `null` shows either:
  - `"Your QR Pass Is Waiting"` with `"Pay ₹X & Unlock Pass"` (when `hasActiveHold` is `true`), or
  - `"No Squad Passes Yet"` with `"Discover Gigs in <City>"` (when `hasActiveHold` is `false`).
- **Booked QR pass (`bookedPass !== null`):** Renders booking reference `THLM-<CITY>-<COUNT>X-<TIER>`, a deterministic 21x21 SVG QR visual preview (labeled `not scannable`), pass artwork (with icon fallback on image error), two-line title wrapping (`line-clamp-2`) for tablet readability, progress bar, and per-member settlement rows (`flex-wrap` layout to prevent overlap on tablet and truncation on desktop). `bookedPass` is persisted to `localStorage` under `thalam_booked_pass` so confirmed passes survive page refreshes.
- **Sharing, settling shares, and Split Pay reset:** Pending friend rows offer `"Copy Link"` (demo link on `https://thalam.example/pay/...`), `"WhatsApp"` (`navigator.share` with clipboard fallback), and `"Mark Paid"` / `"Mark Pending"` toggle, plus `"Edit Squad"` while shares remain pending. Once all members are marked paid, `"Edit Squad"` hides, the header updates to `"Squad Passes Confirmed"` (`N/N Paid`), the Split Pay draft resets (`4` default members, `equal` split, `GPay`, `15:00` timer, `hasActiveHold = false`, `thalam_hold_expires_at` cleared) for the next booking, and `My Passes` retains the confirmed `bookedPass`.

Reference captures: `demo/screenshots/mobile/06-my-passes-before-booking.webp`, `11-booked-qr-pass.webp`, `12-booked-qr-pass-full.webp`, `14-qr-pass-all-settled.webp`.

## 7. Hash Navigation and History Sync

- Every screen change calls `navigateTo(nextView)`, which updates `#home`, `#concert`, `#split`, or `#pass` via `window.history.pushState` and records `splitBackTarget` / `passBackTarget`.
- A `popstate` listener syncs `view`, closes open sheets (`AddFriendSheet`, `CityPickerSheet`), and scrolls to top.
