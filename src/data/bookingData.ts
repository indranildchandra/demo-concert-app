import { ConcertEvent, PassTier, QuickContact, SquadMember } from '../types';

export const PASS_TIERS: PassTier[] = [
  {
    id: 'squad-standing',
    name: 'Squad Standing',
    pricePerPass: 449,
    tagline: 'Pit floor access · Squad split eligible',
    perks: [
      'Direct Kochi Pit floor entry',
      '15-min pass lock while friends pay via UPI',
      'Instant WhatsApp split-pay links',
    ],
  },
  {
    id: 'early-pit',
    name: 'Frontline Pit',
    pricePerPass: 699,
    tagline: 'Priority barricade lane · Limited',
    perks: [
      'Priority entry lane 30 mins early',
      'Front-of-house soundstage zone',
      'Commemorative wristband at gate',
    ],
  },
  {
    id: 'deck-lounge',
    name: 'Harbour Deck VIP',
    pricePerPass: 1299,
    tagline: 'Elevated deck · Dedicated bar & washrooms',
    perks: [
      'Elevated viewing deck overlooking stage',
      'Express lane check-in & dedicated bar',
      'Signed Kochi tour risograph print',
    ],
  },
];

export const CONCERT_CATALOG: ConcertEvent[] = [
  {
    id: 'hanumankind-kochi',
    title: 'Hanumankind · Kochi Pit',
    artist: 'Hanumankind',
    cityPit: 'Kochi Pit',
    city: 'Kochi',
    genre: 'Hip-Hop',
    venue: 'Bolgatty Palace Event Grounds, Kochi',
    dateLabel: 'Sat, 21 Dec',
    doorsLabel: 'Gates 6:30 PM · Show 8:00 PM',
    heroImage: '/src/assets/images/hanumankind_kochi_concert_1796220922089.jpg',
    passArtwork: '/src/assets/images/thalam_pass_artwork_1796220922469.jpg',
    featured: true,
    tiers: PASS_TIERS,
  },
  {
    id: 'thaikkudam-harbour',
    title: 'Thaikkudam Bridge · Harbour Live',
    artist: 'Thaikkudam Bridge',
    cityPit: 'Marine Drive Amphitheatre',
    city: 'Kochi',
    genre: 'Indie & Folk',
    venue: 'Marine Drive Waterfront Stage, Kochi',
    dateLabel: 'Sun, 29 Dec',
    doorsLabel: 'Gates 5:30 PM · Show 7:00 PM',
    heroImage: '/src/assets/images/thaikkudam_harbour_live_1796221152705.jpg',
    passArtwork: '/src/assets/images/thalam_pass_artwork_1796220922469.jpg',
    tiers: [
      {
        id: 'harbour-squad',
        name: 'Squad Lawn Standing',
        pricePerPass: 599,
        tagline: 'Waterfront lawn · Instant 4-way UPI split',
        perks: [
          'Open-air harbour lawn access',
          '15-min pass lock while squad settles via UPI',
          'Full 14-piece band sunset set',
        ],
      },
      {
        id: 'harbour-stage',
        name: 'Stagefront Pit',
        pricePerPass: 899,
        tagline: 'Front pit enclosure · Limited capacity',
        perks: [
          'Direct stagefront acoustic sweet spot',
          'Dedicated entry lane from Jetty gate',
        ],
      },
    ],
  },
  {
    id: 'avial-courtyard',
    title: 'When Chai Met Toast · Courtyard',
    artist: 'When Chai Met Toast',
    cityPit: 'Durbar Hall Courtyard',
    city: 'Kochi',
    genre: 'Indie & Folk',
    venue: 'Durbar Hall Heritage Grounds, Ernakulam',
    dateLabel: 'Fri, 3 Jan',
    doorsLabel: 'Gates 6:00 PM · Show 7:30 PM',
    heroImage: '/src/assets/images/avial_indie_grounds_1796221153415.jpg',
    passArtwork: '/src/assets/images/thalam_pass_artwork_1796220922469.jpg',
    tiers: [
      {
        id: 'courtyard-squad',
        name: 'Courtyard Squad Pass',
        pricePerPass: 399,
        tagline: 'Intimate acoustic mat & standing zone',
        perks: [
          'Seated reed mat & courtyard standing',
          'Squad UPI link split enabled',
          'Acoustic opening set by local acts',
        ],
      },
      {
        id: 'courtyard-patio',
        name: 'Verandah Seated',
        pricePerPass: 749,
        tagline: 'Shaded heritage verandah seating',
        perks: [
          'Reserved heritage verandah chair',
          'Complimentary artisanal filter kaapi',
        ],
      },
    ],
  },
  {
    id: 'tidal-bass-fort-kochi',
    title: 'Tidal Bass · Laterite Warehouse',
    artist: 'Tidal Bass Collective',
    cityPit: 'Fort Kochi Warehouse',
    city: 'Kochi',
    genre: 'Electronic',
    venue: 'Pepper House Laterite Yard, Fort Kochi',
    dateLabel: 'Sat, 11 Jan',
    doorsLabel: 'Gates 7:30 PM · Late Set till 11:30 PM',
    heroImage: '/src/assets/images/fort_kochi_bass_night_1796221155206.jpg',
    passArtwork: '/src/assets/images/thalam_pass_artwork_1796220922469.jpg',
    tiers: [
      {
        id: 'warehouse-squad',
        name: 'Warehouse Floor Squad',
        pricePerPass: 349,
        tagline: 'Live modular & chenda percussion set',
        perks: [
          'Laterite warehouse floor entry',
          'Instant squad UPI link splitting',
          'Audio-visual projection showcase',
        ],
      },
      {
        id: 'warehouse-booth',
        name: 'Boothside Gallery',
        pricePerPass: 649,
        tagline: 'Side-stage loft behind DJ console',
        perks: [
          'Behind-the-decks loft access',
          'Fast-track ferry pier exit shuttle',
        ],
      },
    ],
  },
];

export const CONCERT_EVENT: ConcertEvent = CONCERT_CATALOG[0];

export const INITIAL_SQUAD_MEMBERS: SquadMember[] = [
  {
    id: 'diya-self',
    name: 'Diya (You)',
    initial: 'D',
    handle: 'Paying your share now',
    isSelf: true,
    avatarTone: 'primary',
    paid: false,
  },
  {
    id: 'arjun-nair',
    name: 'Arjun Nair',
    initial: 'A',
    handle: '@arjun.koc',
    isSelf: false,
    avatarTone: 'secondary',
    paid: false,
  },
  {
    id: 'meera-varma',
    name: 'Meera Varma',
    initial: 'M',
    handle: '@meera.v',
    isSelf: false,
    avatarTone: 'tertiary',
    paid: false,
  },
  {
    id: 'rohan-menon',
    name: 'Rohan Menon',
    initial: 'R',
    handle: '@rohan_07',
    isSelf: false,
    avatarTone: 'variant',
    paid: false,
  },
];

export const QUICK_CONTACTS: QuickContact[] = [
  {
    id: 'kiran-dev',
    name: 'Kiran Dev',
    handle: '@kiran.upi',
    avatarTone: 'secondary',
  },
  {
    id: 'neha-thomas',
    name: 'Neha Thomas',
    handle: '@neha.t',
    avatarTone: 'tertiary',
  },
  {
    id: 'siddharth-r',
    name: 'Siddharth R',
    handle: '@sid.r',
    avatarTone: 'variant',
  },
  {
    id: 'ananya-iyer',
    name: 'Ananya Iyer',
    handle: '@ananya.koc',
    avatarTone: 'secondary',
  },
];

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeEqualShares(total: number, count: number): number[] {
  const n = Math.max(1, count);
  const base = Math.floor(total / n);
  const remainder = total - base * n;
  return Array.from({ length: n }, (_, index) =>
    index === 0 ? base + remainder : base
  );
}
