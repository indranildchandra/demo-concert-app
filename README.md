# THALAM — Squad Booking & Split-Pay

**THALAM** is a mobile-first concert discovery, squad ticket booking, and instant UPI split-pay web application built with React, TypeScript, and Tailwind CSS v4. Designed to work seamlessly across **Android**, **iOS**, and **desktop** viewports, it turns group concert bookings into a single coordinated flow—from discovering live shows in Kochi to splitting pass costs across friends via UPI and issuing a shared gate QR pass.

## Project References

- **Google AI Studio Project:** [https://ai.studio/apps/d0d1ce51-a6cd-49b3-bd94-b9c9d11abf99?fullscreenApplet=true](https://ai.studio/apps/d0d1ce51-a6cd-49b3-bd94-b9c9d11abf99?fullscreenApplet=true)
- **Stitch Design Project:** [https://stitch.google.com/projects/747670333790819567](https://stitch.google.com/projects/747670333790819567)
- **Design Export Artifacts:** `design/Squad_Booking___Split-Pay.html` and `design/prompt.txt`

---

## Implemented Screens & User Flow

The application defaults to the **Gig Discovery Home** screen and connects all four screens in a cohesive booking flow:

1. **Gig Discovery Home (`src/components/HomeDiscoveryView.tsx`)** *(Default Screen)*
   - Curated Kochi concert catalog featuring a featured headliner hero (**Hanumankind · Kochi Pit**) and upcoming shows (**Thaikkudam Bridge · Harbour Live**, **When Chai Met Toast · Courtyard**, **Tidal Bass · Laterite Warehouse**).
   - Live keyword search (artist, venue, genre) and interactive genre filter tabs (`All Gigs`, `Hip-Hop`, `Indie & Folk`, `Electronic`).
   - Active squad hold banner displaying the current hold timer and pass summary for one-tap resumption.
   - Responsive navigation: native-style bottom tab bar on mobile (`Discover`, `Split Pay`, `My Passes`) and a clean 3-zone top bar on desktop.

2. **Concert Detail & Pass Selection (`src/components/ConcertDetailView.tsx`)**
   - Displays concert photography, venue details, gate/show timings, and gig-specific pass tiers (e.g., *Squad Standing*, *Frontline Pit*, *Harbour Deck VIP*).
   - Interactive ticket quantity stepper (`1`–`8` passes) with live total calculation in `₹` (`en-IN` tabular numerals).

3. **Squad Booking & Split-Pay (`src/components/SplitSquadView.tsx` & `src/components/AddFriendSheet.tsx`)**
   - Faithfully reproduces the Stitch **Split with Squad** interface, tokens, borders, and tactile shadows while expanding cleanly into a two-column workspace on desktop.
   - **Live Hold Timer:** Real-time countdown (`07:45` ticking down, with one-tap re-hold if expired).
   - **Squad Management:** Add friends via a mobile bottom sheet / desktop modal (with quick Kochi squad contacts or custom name + UPI handle) and remove members with an inline **Undo** banner.
   - **Equal & Custom Split Modes:** Automatic equal division with exact rupee remainder handling, or per-member custom amount editing with live balance validation.
   - **UPI App Picker:** Choose between `GPay`, `PhonePe`, `Paytm`, or enter a custom UPI ID (`name@bank`).

4. **Booked QR Pass & Squad Settlement Tracker (`src/components/BookedQrPassView.tsx`)**
   - Generates a deterministic scannable SVG QR code paired with custom risograph pass artwork and booking reference ID.
   - Live progress bar and per-member settlement list showing who has paid vs. pending UPI links.
   - Native share sheet (`navigator.share` on iOS/Android) and clipboard copy fallback for sending WhatsApp UPI split links, plus a toggle to simulate friend payments.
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
├── design/
│   ├── Squad_Booking___Split-Pay.html   # Original Stitch design export
│   └── prompt.txt                       # Design implementation prompt
├── src/
│   ├── assets/images/                   # Concert photography & pass artwork
│   ├── components/
│   │   ├── AddFriendSheet.tsx           # Bottom sheet / modal for adding squad members
│   │   ├── BookedQrPassView.tsx         # QR gate pass & squad UPI settlement tracker
│   │   ├── ConcertDetailView.tsx        # Gig details, pass tiers & quantity stepper
│   │   ├── HomeDiscoveryView.tsx        # Default gig discovery home screen
│   │   └── SplitSquadView.tsx           # Squad split calculator & UPI checkout screen
│   ├── data/
│   │   └── bookingData.ts               # Concert catalog, pass tiers & split helpers
│   ├── App.tsx                          # Multi-screen state & navigation root
│   ├── index.css                        # Stitch Tailwind v4 theme tokens & mobile base CSS
│   ├── main.tsx                         # React entry point
│   └── types.ts                         # TypeScript domain interfaces
├── index.html                           # Fonts, mobile viewport & meta tags
├── metadata.json                        # App metadata
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (or Bun)

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Build & Type Check

```bash
# Type-check with TypeScript
npm run lint

# Build production bundle to dist/
npm run build

# Preview production build
npm run preview
```
