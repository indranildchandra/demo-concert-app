export type AppView = 'home' | 'concert' | 'split' | 'pass';

export type UpiAppId = 'GPay' | 'PhonePe' | 'Paytm';

export type SplitMode = 'equal' | 'custom';

export type AvatarTone = 'primary' | 'secondary' | 'tertiary' | 'variant';

export type GigGenre = 'All' | 'Hip-Hop' | 'Indie & Folk' | 'Electronic';

export interface CityInfo {
  id: string;
  name: string;
  state: string;
  tagline: string;
  lat: number;
  lng: number;
}

export interface SquadMember {
  id: string;
  name: string;
  initial: string;
  handle: string;
  isSelf: boolean;
  avatarTone: AvatarTone;
  paid: boolean;
  customAmount?: number;
}

export interface PassTier {
  id: string;
  name: string;
  pricePerPass: number;
  tagline: string;
  perks: string[];
}

export interface ConcertEvent {
  id: string;
  cityId: string;
  title: string;
  artist: string;
  cityPit: string;
  city: string;
  genre: Exclude<GigGenre, 'All'>;
  venue: string;
  dateLabel: string;
  doorsLabel: string;
  heroImage: string;
  passArtwork: string;
  featured?: boolean;
  tiers: PassTier[];
}

export interface QuickContact {
  id: string;
  name: string;
  handle: string;
  avatarTone: AvatarTone;
}
