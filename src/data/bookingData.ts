import { CityInfo, ConcertEvent, PassTier, QuickContact, SquadMember } from '../types';

export const CITIES: CityInfo[] = [
  {
    id: 'kochi',
    name: 'Kochi',
    state: 'Kerala',
    tagline: 'Harbour pits & campus nights',
    lat: 9.9312,
    lng: 76.2673,
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    tagline: 'Sandstone courtyards & forts',
    lat: 26.9124,
    lng: 75.7873,
  },
  {
    id: 'indore',
    name: 'Indore',
    state: 'Madhya Pradesh',
    tagline: 'Campus lawns & bass stages',
    lat: 22.7196,
    lng: 75.8577,
  },
  {
    id: 'coimbatore',
    name: 'Coimbatore',
    state: 'Tamil Nadu',
    tagline: 'Textile mills & folk-rock',
    lat: 11.0168,
    lng: 76.9558,
  },
  {
    id: 'chandigarh',
    name: 'Chandigarh',
    state: 'Chandigarh',
    tagline: 'Sector plazas & foothills live',
    lat: 30.7333,
    lng: 76.7794,
  },
  {
    id: 'mysuru',
    name: 'Mysuru',
    state: 'Karnataka',
    tagline: 'Heritage amphitheatres',
    lat: 12.2958,
    lng: 76.6394,
  },
];

export const PASS_TIERS: PassTier[] = [
  {
    id: 'squad-standing',
    name: 'Squad Standing',
    pricePerPass: 449,
    tagline: 'Pit floor access · Squad split eligible',
    perks: [
      'Direct Pit floor entry',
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
      'Signed tour risograph print',
    ],
  },
];

const PASS_ARTWORK = '/src/assets/images/thalam_pass_artwork_1796220922469.jpg';

export const CONCERT_CATALOG: ConcertEvent[] = [
  // Kochi
  {
    id: 'hanumankind-kochi',
    cityId: 'kochi',
    title: 'Hanumankind · Kochi Pit',
    artist: 'Hanumankind',
    cityPit: 'Kochi Pit',
    city: 'Kochi',
    genre: 'Hip-Hop',
    venue: 'Bolgatty Palace Event Grounds, Kochi',
    dateLabel: 'Sat, 21 Dec',
    doorsLabel: 'Gates 6:30 PM · Show 8:00 PM',
    heroImage: '/src/assets/images/hanumankind_kochi_concert_1796220922089.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: PASS_TIERS,
  },
  {
    id: 'thaikkudam-harbour',
    cityId: 'kochi',
    title: 'Thaikkudam Bridge · Harbour Live',
    artist: 'Thaikkudam Bridge',
    cityPit: 'Marine Drive Amphitheatre',
    city: 'Kochi',
    genre: 'Indie & Folk',
    venue: 'Marine Drive Waterfront Stage, Kochi',
    dateLabel: 'Sun, 29 Dec',
    doorsLabel: 'Gates 5:30 PM · Show 7:00 PM',
    heroImage: '/src/assets/images/thaikkudam_harbour_live_1796221152705.jpg',
    passArtwork: PASS_ARTWORK,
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
    cityId: 'kochi',
    title: 'When Chai Met Toast · Courtyard',
    artist: 'When Chai Met Toast',
    cityPit: 'Durbar Hall Courtyard',
    city: 'Kochi',
    genre: 'Indie & Folk',
    venue: 'Durbar Hall Heritage Grounds, Ernakulam',
    dateLabel: 'Fri, 3 Jan',
    doorsLabel: 'Gates 6:00 PM · Show 7:30 PM',
    heroImage: '/src/assets/images/avial_indie_grounds_1796221153415.jpg',
    passArtwork: PASS_ARTWORK,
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
    cityId: 'kochi',
    title: 'Tidal Bass · Laterite Warehouse',
    artist: 'Tidal Bass Collective',
    cityPit: 'Fort Kochi Warehouse',
    city: 'Kochi',
    genre: 'Electronic',
    venue: 'Pepper House Laterite Yard, Fort Kochi',
    dateLabel: 'Sat, 11 Jan',
    doorsLabel: 'Gates 7:30 PM · Late Set till 11:30 PM',
    heroImage: '/src/assets/images/fort_kochi_bass_night_1796221155206.jpg',
    passArtwork: PASS_ARTWORK,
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

  // Jaipur
  {
    id: 'seedhe-maut-jaipur',
    cityId: 'jaipur',
    title: 'Seedhe Maut · Pink City Pit',
    artist: 'Seedhe Maut',
    cityPit: 'Sandstone Courtyard Pit',
    city: 'Jaipur',
    genre: 'Hip-Hop',
    venue: 'Birla Auditorium Lawns, Jaipur',
    dateLabel: 'Sat, 28 Dec',
    doorsLabel: 'Gates 6:00 PM · Show 7:45 PM',
    heroImage: '/src/assets/images/jaipur_palace_hiphop_1796908748381.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: [
      {
        id: 'jaipur-squad',
        name: 'Squad Courtyard Pit',
        pricePerPass: 499,
        tagline: 'Main pit floor · Squad split eligible',
        perks: [
          'Full pit access under the sandstone stage',
          '15-min pass lock while friends pay via UPI',
          'Instant WhatsApp split-pay links',
        ],
      },
      {
        id: 'jaipur-balcony',
        name: 'Jharokha VIP Deck',
        pricePerPass: 1099,
        tagline: 'Elevated sandstone gallery view',
        perks: [
          'Reserved gallery sightline',
          'Express entry lane & tour poster',
        ],
      },
    ],
  },
  {
    id: 'parvaaz-jaipur',
    cityId: 'jaipur',
    title: 'Parvaaz & Lifafa · JKK Open Stage',
    artist: 'Parvaaz & Lifafa',
    cityPit: 'JKK Open Amphitheatre',
    city: 'Jaipur',
    genre: 'Indie & Folk',
    venue: 'Jawahar Kala Kendra Courtyard, Jaipur',
    dateLabel: 'Sun, 5 Jan',
    doorsLabel: 'Gates 5:30 PM · Show 7:00 PM',
    heroImage: '/src/assets/images/avial_indie_grounds_1796221153415.jpg',
    passArtwork: PASS_ARTWORK,
    tiers: [
      {
        id: 'jkk-squad',
        name: 'Amphitheatre Squad',
        pricePerPass: 449,
        tagline: 'Open-air stone steps & lawn',
        perks: [
          'Unreserved amphitheatre seating',
          'Instant squad UPI link split',
        ],
      },
      {
        id: 'jkk-front',
        name: 'Stage Floor Standing',
        pricePerPass: 699,
        tagline: 'Close-up acoustic & synth zone',
        perks: [
          'Direct floor access in front of stage',
          'Priority gate entry',
        ],
      },
    ],
  },

  // Indore
  {
    id: 'ritviz-indore',
    cityId: 'indore',
    title: 'Ritviz · Malwa Bass Night',
    artist: 'Ritviz',
    cityPit: 'Festival Grounds Pit',
    city: 'Indore',
    genre: 'Electronic',
    venue: 'Brilliant Convention Grounds, Indore',
    dateLabel: 'Sat, 4 Jan',
    doorsLabel: 'Gates 6:30 PM · Show 8:15 PM',
    heroImage: '/src/assets/images/indore_electronic_stage_1796908749092.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: [
      {
        id: 'indore-squad',
        name: 'Squad Dance Floor',
        pricePerPass: 549,
        tagline: 'Main festival lawn · Squad split eligible',
        perks: [
          'Full festival floor entry',
          '15-min pass lock while friends settle via UPI',
          'Opening set by Malwa synth collective',
        ],
      },
      {
        id: 'indore-fanpit',
        name: 'Front Console Pit',
        pricePerPass: 949,
        tagline: 'Barricade zone · Fast-track gate',
        perks: [
          'Front-of-stage barricade access',
          'Dedicated check-in lane',
        ],
      },
    ],
  },
  {
    id: 'local-train-indore',
    cityId: 'indore',
    title: 'The Local Train · Campus Echoes',
    artist: 'The Local Train',
    cityPit: 'Campus Amphitheatre',
    city: 'Indore',
    genre: 'Indie & Folk',
    venue: 'Daly College Open Grounds, Indore',
    dateLabel: 'Fri, 10 Jan',
    doorsLabel: 'Gates 5:45 PM · Show 7:30 PM',
    heroImage: '/src/assets/images/thaikkudam_harbour_live_1796221152705.jpg',
    passArtwork: PASS_ARTWORK,
    tiers: [
      {
        id: 'campus-squad',
        name: 'Campus Squad Standing',
        pricePerPass: 399,
        tagline: 'Student-friendly group pricing',
        perks: [
          'Main amphitheatre standing zone',
          'Zero-fee UPI squad split links',
        ],
      },
    ],
  },

  // Coimbatore
  {
    id: 'agam-coimbatore',
    cityId: 'coimbatore',
    title: 'Agam · Kovai Mill Courtyard',
    artist: 'Agam',
    cityPit: 'Heritage Mill Yard',
    city: 'Coimbatore',
    genre: 'Indie & Folk',
    venue: 'Kasthuri Textile Mill Yard, Coimbatore',
    dateLabel: 'Sat, 28 Dec',
    doorsLabel: 'Gates 6:00 PM · Show 7:30 PM',
    heroImage: '/src/assets/images/coimbatore_rock_mill_1796908747670.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: [
      {
        id: 'kovai-squad',
        name: 'Mill Yard Squad Pass',
        pricePerPass: 499,
        tagline: 'Brick-arch courtyard · Squad split eligible',
        perks: [
          'Converted textile courtyard entry',
          '15-min pass lock while friends pay via UPI',
          'Full progressive carnatic-rock set',
        ],
      },
      {
        id: 'kovai-loft',
        name: 'Mezzanine Loft',
        pricePerPass: 899,
        tagline: 'Elevated iron-balcony viewing',
        perks: [
          'Shaded upper mill gallery access',
          'Signed setlist print',
        ],
      },
    ],
  },
  {
    id: 'arivu-coimbatore',
    cityId: 'coimbatore',
    title: 'Arivu & The Ambassa · Mill Pit',
    artist: 'Arivu',
    cityPit: 'Codissia Open Pit',
    city: 'Coimbatore',
    genre: 'Hip-Hop',
    venue: 'Codissia Open Air Grounds, Coimbatore',
    dateLabel: 'Sun, 12 Jan',
    doorsLabel: 'Gates 6:15 PM · Show 7:45 PM',
    heroImage: '/src/assets/images/hanumankind_kochi_concert_1796220922089.jpg',
    passArtwork: PASS_ARTWORK,
    tiers: [
      {
        id: 'arivu-squad',
        name: 'Squad Floor Standing',
        pricePerPass: 399,
        tagline: 'Open-air pit · UPI split enabled',
        perks: [
          'General standing pit access',
          'Live parai & hip-hop ensemble',
        ],
      },
    ],
  },

  // Chandigarh
  {
    id: 'prabh-deep-chandigarh',
    cityId: 'chandigarh',
    title: 'Prabh Deep · Sector 17 Plaza',
    artist: 'Prabh Deep',
    cityPit: 'Concrete Plaza Pit',
    city: 'Chandigarh',
    genre: 'Hip-Hop',
    venue: 'Tagore Open Amphitheatre Plaza, Chandigarh',
    dateLabel: 'Sat, 4 Jan',
    doorsLabel: 'Gates 6:00 PM · Show 7:30 PM',
    heroImage: '/src/assets/images/chandigarh_plaza_live_1796908750227.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: [
      {
        id: 'chd-squad',
        name: 'Squad Plaza Pit',
        pricePerPass: 449,
        tagline: 'Main concrete plaza · Squad split eligible',
        perks: [
          'Open plaza standing pit',
          '15-min pass lock while friends pay via UPI',
          'Support sets from Tricity MCs',
        ],
      },
      {
        id: 'chd-terrace',
        name: 'Upper Terrace Pass',
        pricePerPass: 799,
        tagline: 'Elevated concrete gallery',
        perks: [
          'Unobstructed upper terrace view',
          'Express entry gate',
        ],
      },
    ],
  },
  {
    id: 'nucleya-chandigarh',
    cityId: 'chandigarh',
    title: 'Nucleya · Foothills Soundstage',
    artist: 'Nucleya',
    cityPit: 'Leisure Valley Pit',
    city: 'Chandigarh',
    genre: 'Electronic',
    venue: 'Leisure Valley Grounds, Sector 10, Chandigarh',
    dateLabel: 'Sat, 11 Jan',
    doorsLabel: 'Gates 6:30 PM · Show 8:00 PM',
    heroImage: '/src/assets/images/indore_electronic_stage_1796908749092.jpg',
    passArtwork: PASS_ARTWORK,
    tiers: [
      {
        id: 'valley-squad',
        name: 'Squad Bass Lawn',
        pricePerPass: 599,
        tagline: 'Main lawn · Instant 4-way UPI split',
        perks: [
          'Festival lawn standing access',
          'Instant WhatsApp UPI split links',
        ],
      },
    ],
  },

  // Mysuru
  {
    id: 'raghu-dixit-mysuru',
    cityId: 'mysuru',
    title: 'The Raghu Dixit Project · Courtyard',
    artist: 'The Raghu Dixit Project',
    cityPit: 'Kalamandira Amphitheatre',
    city: 'Mysuru',
    genre: 'Indie & Folk',
    venue: 'Kalamandira Open Amphitheatre, Mysuru',
    dateLabel: 'Sun, 29 Dec',
    doorsLabel: 'Gates 5:45 PM · Show 7:15 PM',
    heroImage: '/src/assets/images/coimbatore_rock_mill_1796908747670.jpg',
    passArtwork: PASS_ARTWORK,
    featured: true,
    tiers: [
      {
        id: 'mys-squad',
        name: 'Squad Courtyard Pass',
        pricePerPass: 449,
        tagline: 'Open amphitheatre · Squad split eligible',
        perks: [
          'Main courtyard standing & stone steps',
          '15-min pass lock while friends pay via UPI',
          'High-energy folk-rock sunset set',
        ],
      },
    ],
  },
  {
    id: 'brodha-v-mysuru',
    cityId: 'mysuru',
    title: 'Brodha V · Heritage Grounds',
    artist: 'Brodha V',
    cityPit: 'Chamundi Vihar Pit',
    city: 'Mysuru',
    genre: 'Hip-Hop',
    venue: 'Chamundi Vihar Grounds, Mysuru',
    dateLabel: 'Sat, 11 Jan',
    doorsLabel: 'Gates 6:30 PM · Show 8:00 PM',
    heroImage: '/src/assets/images/fort_kochi_bass_night_1796221155206.jpg',
    passArtwork: PASS_ARTWORK,
    tiers: [
      {
        id: 'brodha-squad',
        name: 'Squad Pit Standing',
        pricePerPass: 399,
        tagline: 'Open ground pit · UPI split enabled',
        perks: [
          'Ground floor standing access',
          'Zero-fee UPI squad splitting',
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
    handle: '@arjun.upi',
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
    handle: '@ananya.gigs',
    avatarTone: 'secondary',
  },
];

export function findNearestCity(lat: number, lng: number): CityInfo {
  let best = CITIES[0];
  let minDistSq = Infinity;
  for (const city of CITIES) {
    const dLat = city.lat - lat;
    const dLng = city.lng - lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < minDistSq) {
      minDistSq = distSq;
      best = city;
    }
  }
  return best;
}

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
