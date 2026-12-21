# User Flows

Each flow below lists the screens in order and the reference screenshot for each step. Every screenshot exists in three sizes under `demo/screenshots/mobile/`, `demo/screenshots/tablet/` and `demo/screenshots/desktop/` with the same file name. Mobile paths are shown here.

## 1. Discover a gig in your city

1. **Home, Kochi by default.** Featured gig, "More in Kochi" grid, search, genre tabs. Mobile has a bottom tab bar (Discover, Split Pay, My Passes). Desktop and tablet have a top bar.
   `demo/screenshots/mobile/01-home-discovery.webp`
2. **Pick a city.** Tap the city name in the header. Search cities, use GPS ("Use my current location"), pick "All Non-Metro Cities", or tap one of the six circuit cities. The choice is remembered across visits.
   `demo/screenshots/mobile/02-city-picker.webp`
3. **City switched.** The catalog, featured gig and search placeholder follow the city (Jaipur shown).
   `demo/screenshots/mobile/03-home-city-jaipur.webp`
4. **Filter by genre.** All Gigs, Hip-Hop, Indie & Folk, Electronic. Search matches artist, venue and genre. A query with no results shows recovery actions (Show All, Switch City).
   `demo/screenshots/mobile/04-home-genre-filter.webp`
5. **Dark mode.** Toggle in the header on mobile or next to the genre tabs on desktop. Saved across reloads and synced to `<meta name="theme-color">`.
   `demo/screenshots/mobile/05-home-dark-mode.webp`

## 2. Book passes for a squad and split the cost

1. **Concert detail.** Tap "Pick Passes" on the featured gig or "Select Passes" on a grid card. Choose a tier and a pass count (1 to 8). The footer shows the total and an approximate share per friend.
   `demo/screenshots/mobile/07-concert-detail-pass-selection.webp`
2. **Split with Squad.** "Continue to Squad Split" starts a 15-minute hold. The squad starts with you and three friends. Equal split is the default. If the pass count differs from the squad size, a warning offers "Add friend" or "Adjust passes" (shown: 5 passes for 4 people).
   `demo/screenshots/mobile/08-squad-split-equal.webp`
3. **Add a friend.** "Add friend" opens a sheet with recent contacts or a name plus UPI handle form. Remove a member with the X button. An Undo banner appears.
   `demo/screenshots/mobile/09-add-friend-sheet.webp`
4. **Custom amounts.** Switch to "Custom amounts" to type each share. The header shows "Balanced" or how much is left. Payment is blocked until the shares add up to the total.
   `demo/screenshots/mobile/10-squad-split-custom.webp`
5. **Pay.** Choose GPay, PhonePe, Paytm or a custom UPI ID, then "Pay ₹X & Send Links" (or "Pay ₹X & Lock Pass" for a solo 1-member checkout). The summary reads "Your pass total" (solo), "Your custom share" (custom split), or "Your 1/N share" (equal split), with a demo note clarifying no money is charged.

## 3. Gate pass and settlement

1. **Booked QR pass.** A visual QR preview (explicitly labeled not scannable), booking reference and pass artwork. "Squad Split Status" shows who has paid, with Copy Link (demo `https://thalam.example/pay/...` link), WhatsApp (native share sheet with clipboard fallback) and Mark Paid for each pending friend.
   `demo/screenshots/mobile/11-booked-qr-pass.webp`
   Full page: `demo/screenshots/mobile/12-booked-qr-pass-full.webp`
2. **Back after paying.** Pressing back returns to Split with Squad in a paid state: a "Paid" badge replaces the timer, the UPI picker is replaced by "Paid ₹X via GPay", and the main button is "View Booked QR Pass". There is no second checkout unless the squad, tier or pass count changes.
   `demo/screenshots/mobile/13-split-after-payment.webp`
3. **All shares settled.** Once every friend is marked paid, the header reads "Squad Passes Confirmed" with "N/N Paid" (for example, "5/5 Paid"), "Edit Squad" hides, rows switch to "Mark Pending", and the Split Pay draft resets for the next booking.
   `demo/screenshots/mobile/14-qr-pass-all-settled.webp`
4. **My Passes before booking.** With no hold and no pass, My Passes shows an empty state that links back to discovery. With an active hold it offers "Pay ₹X & Unlock Pass".
   `demo/screenshots/mobile/06-my-passes-before-booking.webp`

## Hold rules

- A hold starts only when the user enters the split screen, never from browsing.
- When the timer reaches zero, the header shows "Re-hold" and payment is blocked until the user re-holds.
- Changing the tier, pass count, or squad clears custom shares and sets `hasBookedPass` to `false`, while preserving the last confirmed `bookedPass` in `localStorage` until a replacement payment confirms. Switching to a different gig resets the Split Pay draft (hold, tier, pass count, UPI method, and custom shares) without wiping the saved `bookedPass`.

Known problems in these flows are tracked in `docs/issues.md`.
