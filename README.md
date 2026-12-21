# THALAM: Squad Booking & Split-Pay

**THALAM** is a concert booking app for Gen Z and Gen Alpha music fans in the non-metro cities of India. Squads can discover local gigs, lock group passes together, split costs over UPI, and enter venue gates with shared QR passes.

![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-972C02.svg)
![React 19](https://img.shields.io/badge/React-19-0051D5.svg)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-005588.svg)
[![Google AI Studio](https://img.shields.io/badge/Google_AI_Studio-Open_App-4285F4.svg?logo=google&logoColor=white)](https://ai.studio/apps/d0d1ce51-a6cd-49b3-bd94-b9c9d11abf99?fullscreenApplet=true)
[![Stitch Design](https://img.shields.io/badge/Stitch-Design_Project-34A853.svg?logo=google&logoColor=white)](https://stitch.google.com/projects/747670333790819567)

## Project References

- **Google AI Studio Project:** [https://ai.studio/apps/d0d1ce51-a6cd-49b3-bd94-b9c9d11abf99?fullscreenApplet=true](https://ai.studio/apps/d0d1ce51-a6cd-49b3-bd94-b9c9d11abf99?fullscreenApplet=true)
- **Stitch Design Project:** [https://stitch.google.com/projects/747670333790819567](https://stitch.google.com/projects/747670333790819567)
- **Design Export Artifacts:** `design/Squad_Booking___Split-Pay.html` and `design/prompt.txt`

---

## Screenshots

Reference captures of the full booking flow at three device sizes. The full list of screens is in [demo/screenshots/README.md](demo/screenshots/README.md).

- Mobile (390 x 844): [demo/screenshots/mobile](demo/screenshots/mobile)
- Tablet (820 x 1180): [demo/screenshots/tablet](demo/screenshots/tablet)
- Desktop (1440 x 900): [demo/screenshots/desktop](demo/screenshots/desktop)

**Mobile: discover, pick passes, split with squad, gate pass**

<p>
  <img src="demo/screenshots/mobile/01-home-discovery.webp" width="200" alt="Home and gig discovery on mobile" />
  <img src="demo/screenshots/mobile/07-concert-detail-pass-selection.webp" width="200" alt="Concert detail and pass selection on mobile" />
  <img src="demo/screenshots/mobile/08-squad-split-equal.webp" width="200" alt="Squad split on mobile" />
  <img src="demo/screenshots/mobile/11-booked-qr-pass.webp" width="200" alt="Booked QR pass on mobile" />
</p>

**Tablet: home and squad split**

<p>
  <img src="demo/screenshots/tablet/01-home-discovery.webp" width="400" alt="Home on tablet" />
  <img src="demo/screenshots/tablet/08-squad-split-equal.webp" width="400" alt="Squad split on tablet" />
</p>

**Desktop: home and QR pass with settlement status**

<p>
  <img src="demo/screenshots/desktop/01-home-discovery.webp" width="820" alt="Home on desktop" />
</p>
<p>
  <img src="demo/screenshots/desktop/11-booked-qr-pass.webp" width="820" alt="Booked QR pass on desktop" />
</p>

Regenerate them with `scripts/capture_screenshots.py` (see [docs/testing.md](docs/testing.md)).

## Documentation

- [CONTRIBUTING.md](CONTRIBUTING.md): local setup, checks, and PR guidelines
- [SECURITY.md](SECURITY.md): demo scope and vulnerability reporting
- [AGENTS.md](AGENTS.md): working rules for coding agents in this repo
- [docs/architecture.md](docs/architecture.md): screens, hash routing, state model, money rules
- [docs/user-workflows.md](docs/user-workflows.md): end-to-end user workflows, state transitions and edge cases
- [docs/user-flows.md](docs/user-flows.md): step-by-step screens and reference screenshots
- [docs/testing.md](docs/testing.md): strict type-check, Biome, Vitest, axe-core, CI, and screenshot run
- [docs/issues.md](docs/issues.md): known issues, pending enhancements, and housekeeping notes

---

## Implemented Screens & User Flow

The application defaults to the **Gig Discovery Home** screen and connects four screens in one booking flow:

1. **Gig Discovery Home (`src/components/HomeDiscoveryView.tsx` & `src/components/CityPickerSheet.tsx`)** *(Default Screen)*
   - **District-Style City Grounding:** Tappable city selector directly in the top header bar so users can switch between 6 non-metro Indian circuits (**Kochi**, **Jaipur**, **Indore**, **Coimbatore**, **Chandigarh**, **Mysuru**), browse **All Non-Metro Cities**, search cities, or detect the nearest city via browser GPS.
   - City-filtered concert catalog featuring per-city headliners (**Hanumankind · Kochi Pit**, **Seedhe Maut · Pink City Pit**, **Ritviz · Malwa Bass Night**, **Agam · Kovai Mill Courtyard**, **Prabh Deep · Sector 17 Plaza**, and **The Raghu Dixit Project · Courtyard**) alongside local indie, hip-hop, and electronic gigs.
   - Live keyword search (artist, venue, genre) and interactive genre filter tabs (`All Gigs`, `Hip-Hop`, `Indie & Folk`, `Electronic`).
   - Active squad hold banner shown once a hold starts, displaying the countdown timer and pass summary for one-tap resumption.
   - Responsive navigation: bottom tab bar on mobile (`Discover`, `Split Pay`, `My Passes`) and a 3-zone top bar on desktop.
   - Subtle concept-demo note clarifying sample listings and simulated UPI checkout, with theme preference persisted in `localStorage` and synced to `<meta name="theme-color">`.

2. **Concert Detail & Pass Selection (`src/components/ConcertDetailView.tsx`)**
   - Displays concert photography, venue details, gate/show timings, and gig-specific pass tiers (for example, *Squad Standing*, *Frontline Pit*, *Harbour Deck VIP*).
   - Ticket quantity stepper (`1` to `8` passes) with live total calculation in `₹` (`en-IN` tabular numerals).

3. **Squad Booking & Split-Pay (`src/components/SplitSquadView.tsx` & `src/components/AddFriendSheet.tsx`)**
   - Implements the **Split with Squad** interface, theme tokens, borders, and shadows from `design/`, expanding into a two-column layout on desktop.
   - **Live Hold Timer:** Real-time countdown (`15:00` ticking down, persisted in `localStorage` across reloads, with one-tap re-hold if expired).
   - **Squad Size Check:** Inline warning notice when pass count and squad member count differ, with shortcuts to add a friend or adjust passes.
   - **Squad Management:** Add friends via a mobile bottom sheet or desktop modal (quick squad contacts or custom name + UPI handle) and remove members with an inline **Undo** banner.
   - **Equal & Custom Split Modes:** Equal division with exact rupee remainder handling, or per-member custom amount editing with live balance validation. Summary labels match mode (`Your pass total`, `Your custom share`, or `Your 1/N share`).
   - **UPI App Picker:** Choose between `GPay`, `PhonePe`, `Paytm`, or enter a custom UPI ID (`name@bank`). Solo checkouts read `"Pay ₹X & Lock Pass"`; squad checkouts read `"Pay ₹X & Send Links"`. Pressing back after confirming payment displays the confirmed paid state instead of allowing duplicate checkout, and reopening **Edit Squad** restores any custom UPI ID.

4. **Booked QR Pass & Squad Settlement Tracker (`src/components/BookedQrPassView.tsx`)**
   - Generates a deterministic 21x21 SVG QR visual preview (explicitly labeled not scannable) paired with pass artwork and a booking reference ID.
   - Live progress bar and per-member settlement list showing who has paid vs. pending UPI links (`https://thalam.example/pay/...`).
   - Native share sheet (`navigator.share` on iOS/Android) and clipboard copy fallback for sending WhatsApp UPI split links, plus a toggle to mark friend shares paid or pending.
   - Includes a dedicated **My Passes** empty/pending state when visited before completing payment.

---

## Design System & Native Mobile Support

- **Palette & Dual Theme:** Warm daylight surface (`#FDF9F5`), crisp ink borders (`#1C1C19`), burnt terracotta primary (`#972C02`), cobalt secondary (`#0051D5`), and full dark mode support (`#141311`, `#E5E2DE`, `#FFB59E`) toggled via Tailwind v4 `@custom-variant dark`.
- **Typography:** `Red Hat Display` (display & headings), `Commissioner` (body & labels), and `Red Hat Mono` (`tabular-nums` for INR pricing, UPI handles, and countdown timers).
- **Android & iOS Ergonomics:**
  - `viewport-fit=cover` and CSS `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` padding utilities.
  - Minimum `44px × 44px` (`48px` for primary CTAs) interactive touch targets, `touch-action: manipulation`, and `overscroll-behavior-y: contain`.
  - Respects `prefers-reduced-motion`.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`

---

## Project Structure

```text
├── .github/
│   ├── ISSUE_TEMPLATE/                  # Bug report & feature request forms
│   ├── dependabot.yml                   # Automated npm & Actions updates
│   ├── pull_request_template.md         # PR checklist
│   └── workflows/ci.yml                 # Type-check, Biome lint, tests, build & Playwright visual check
├── demo/screenshots/                    # Reference screenshots: mobile/, tablet/, desktop/
├── design/
│   ├── Squad_Booking___Split-Pay.html   # Original Stitch design export
│   ├── bharat_beat_concert_app_design_mocks.zip  # Stitch export: 5 screens + design system
│   └── prompt.txt                       # Design implementation prompt
├── docs/                                # Architecture, user flows, testing, known issues
├── public/
│   ├── favicon.svg                      # Brand favicon
│   └── og-share.jpg                     # Open Graph / Twitter share card (1200x630)
├── scripts/capture_screenshots.py       # Playwright screenshot, overlap & axe-core audit script
├── src/
│   ├── assets/images/                   # Optimized WebP concert photography & pass artwork
│   ├── components/
│   │   ├── AddFriendSheet.tsx           # Bottom sheet / modal for adding squad members
│   │   ├── BookedQrPassView.tsx         # QR preview pass & squad UPI settlement tracker
│   │   ├── CityPickerSheet.tsx          # District-style city selector & GPS city grounding
│   │   ├── ConcertDetailView.tsx        # Gig details, pass tiers & quantity stepper
│   │   ├── ErrorBoundary.tsx            # Root runtime error fallback screen
│   │   ├── HomeDiscoveryView.tsx        # Default city-grounded gig discovery home screen
│   │   └── SplitSquadView.tsx           # Squad split calculator & UPI checkout screen
│   ├── data/
│   │   └── bookingData.ts               # Multi-city concert catalog, pass tiers & split helpers
│   ├── hooks/
│   │   └── useModalDialog.ts            # Scroll lock, Escape close, focus trap & restoration
│   ├── test/                            # Vitest unit, regression & axe-core suites
│   ├── App.tsx                          # Multi-screen state, persistence, lazy routes & navigation root
│   ├── index.css                        # Stitch Tailwind v4 theme tokens & mobile base CSS
│   ├── main.tsx                         # React entry point wrapped in ErrorBoundary
│   └── types.ts                         # TypeScript domain interfaces
├── AGENTS.md                            # Instructions for coding agents
├── biome.json                           # Biome linter & formatter configuration
├── CONTRIBUTING.md                      # Contribution and verification guide
├── index.html                           # Fonts, mobile viewport, favicon & OG/Twitter meta tags
├── LICENSE                              # Apache License 2.0
├── metadata.json                        # App metadata
├── package.json
├── SECURITY.md                          # Security policy and demo scope
├── tsconfig.json                        # Strict TypeScript compiler options
└── vite.config.ts                       # Vite 8 config, asset copy plugin & vendor chunking
```

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.4+ (CI uses Bun; `bun.lock` is the lockfile)

### Installation & Local Development

```bash
# Install dependencies (CI runs the same command with --frozen-lockfile)
bun install

# Start the development server on http://localhost:3000
bun run dev
```

> **Using npm instead of Bun?** Run `npm install --legacy-peer-deps`. `esbuild` is pinned to `^0.25.0` to match the synced lockfile, which conflicts with Vite 8's optional peer range (`^0.27.0 || ^0.28.0`) under npm's strict peer resolution.

### Build, Type Check & Regression Tests

```bash
# Strict TypeScript type-check
bun run lint

# Biome lint check
bun run lint:biome

# Biome format check
bun run format:check

# Run the full unit, regression, and axe-core test suite
bun run test

# Run type-check, Biome lint, regression tests, and production build together
bun run check

# Preview production build
bun run preview
```

---

## License

Licensed under the [Apache License 2.0](LICENSE).
