import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Compass,
  MapPin,
  Moon,
  Music2,
  Search,
  Sun,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import type React from 'react';
import { useMemo, useState } from 'react';
import { formatCountdown, formatINR } from '../data/bookingData';
import type { AppView, CityInfo, ConcertEvent, GigGenre, PassTier } from '../types';

interface HomeDiscoveryViewProps {
  events: ConcertEvent[];
  cities: CityInfo[];
  selectedCityId: string;
  activeEvent: ConcertEvent;
  activeTier: PassTier;
  ticketCount: number;
  squadCount: number;
  countdownSeconds: number;
  hasActiveHold: boolean;
  hasBookedPass: boolean;
  isDark: boolean;
  onOpenCityPicker: () => void;
  onSelectEvent: (eventId: string) => void;
  onQuickSplitEvent: (eventId: string) => void;
  onQuickResumeSplit: () => void;
  onDismissHold: () => void;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
}

const GENRES: { id: GigGenre; label: string }[] = [
  { id: 'All', label: 'All Gigs' },
  { id: 'Hip-Hop', label: 'Hip-Hop' },
  { id: 'Indie & Folk', label: 'Indie & Folk' },
  { id: 'Electronic', label: 'Electronic' },
];

export const HomeDiscoveryView: React.FC<HomeDiscoveryViewProps> = ({
  events,
  cities,
  selectedCityId,
  activeEvent,
  activeTier,
  ticketCount,
  squadCount,
  countdownSeconds,
  hasActiveHold,
  hasBookedPass,
  isDark,
  onOpenCityPicker,
  onSelectEvent,
  onQuickSplitEvent,
  onQuickResumeSplit,
  onDismissHold,
  onNavigate,
  onToggleTheme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GigGenre>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [prevCityId, setPrevCityId] = useState(selectedCityId);
  if (prevCityId !== selectedCityId) {
    setPrevCityId(selectedCityId);
    setSearchQuery('');
    setSelectedGenre('All');
  }

  const selectedCity = cities.find((c) => c.id === selectedCityId);
  const cityLabel = selectedCity ? selectedCity.name : 'All Cities';

  const cityEvents = useMemo(() => {
    if (selectedCityId === 'all') return events;
    return events.filter((ev) => ev.cityId === selectedCityId);
  }, [events, selectedCityId]);

  const featuredEvent = cityEvents.find((e) => e.featured) ?? cityEvents[0] ?? events[0];

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cityEvents.filter((ev) => {
      const matchesGenre = selectedGenre === 'All' || ev.genre === selectedGenre;
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.artist.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.genre.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }, [cityEvents, searchQuery, selectedGenre]);

  const showHero = selectedGenre === 'All' && searchQuery.trim() === '' && Boolean(featuredEvent);

  const gridEvents = showHero
    ? filteredEvents.filter((ev) => ev.id !== featuredEvent.id)
    : filteredEvents;

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const getLowestPrice = (ev: ConcertEvent) => Math.min(...ev.tiers.map((t) => t.pricePerPass));

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Top Bar: Wordmark + District-style City Selector, Desktop Nav, Action */}
      <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant safe-pt">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Brand Wordmark + Tappable City Selector */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedGenre('All');
                setSearchQuery('');
              }}
              className="font-headline text-[20px] font-extrabold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0"
            >
              THALAM
            </button>

            <span
              aria-hidden="true"
              className="h-4 w-px bg-light-outline-variant dark:bg-dark-outline-variant shrink-0"
            />

            <button
              type="button"
              onClick={onOpenCityPicker}
              aria-label={`Selected city ${cityLabel}. Tap to change city`}
              className="min-h-[40px] px-2 py-1.5 rounded-[10px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container inline-flex items-center gap-1 text-[13px] sm:text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap min-w-0 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-light-primary dark:text-dark-primary shrink-0" />
              <span className="truncate">{cityLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
            </button>
          </div>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-semibold"
          >
            <button
              type="button"
              aria-current="page"
              onClick={() => onNavigate('home')}
              className="text-light-primary dark:text-dark-primary underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => onNavigate('split')}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              Split Pay
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pass')}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              My Passes
            </button>
          </nav>

          {/* Zone 3: Desktop Primary Action / Mobile Theme Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={
                hasBookedPass || hasActiveHold
                  ? onQuickResumeSplit
                  : () => onQuickSplitEvent(featuredEvent.id)
              }
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[13px] font-semibold whitespace-nowrap shrink-0 active:translate-y-[1px] active:shadow-none transition-all"
            >
              <span>
                {hasBookedPass
                  ? 'View Active Pass'
                  : hasActiveHold
                    ? 'Resume Squad Split'
                    : 'Start Squad Split'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-7 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-14 flex flex-col gap-5 md:gap-7">
        {/* Active Hold / Quick Resume Strip — only shown once a hold or pass is active */}
        {(hasActiveHold || hasBookedPass) && (
          <section
            aria-label="Active squad booking"
            className="bg-light-surface-container-low dark:bg-dark-surface-container-high rounded-[16px] border border-light-on-surface dark:border-dark-outline-variant p-3.5 md:px-5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {hasBookedPass
                  ? 'Pass Confirmed · Squad Links Active'
                  : `Squad Hold Active · ${formatCountdown(countdownSeconds)} remaining`}
              </p>
              <p className="font-headline text-[15px] md:text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface truncate mt-0.5">
                {activeEvent.title} · {ticketCount}x {activeTier.name} ({squadCount} in squad)
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate(hasBookedPass ? 'pass' : 'split')}
                className="min-h-[40px] px-3.5 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-on-surface dark:border-dark-primary font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant transition-colors"
              >
                {hasBookedPass ? 'Open Pass' : 'Split Pay'}
              </button>
              {!hasBookedPass && (
                <button
                  type="button"
                  onClick={onDismissHold}
                  aria-label="Release hold"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </section>
        )}

        {/* Search & Genre Filters Toolbar */}
        <section aria-label="Search and filter concerts" className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-light-outline dark:text-dark-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search gigs in ${cityLabel}...`}
                aria-label="Search gigs"
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-on-surface dark:focus:border-dark-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-full text-light-outline hover:text-light-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
              <div
                role="tablist"
                aria-label="Filter gigs by genre"
                className="flex items-center gap-1.5"
              >
                {GENRES.map((genre) => {
                  const active = selectedGenre === genre.id;
                  return (
                    <button
                      key={genre.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedGenre(genre.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-label text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-light-on-surface dark:bg-dark-primary text-light-surface dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {genre.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-on-surface transition-colors shrink-0"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Featured Gig Hero for Selected City */}
        {showHero && (
          <section aria-labelledby="featured-gig-title">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[20px] border border-light-on-surface dark:border-dark-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 md:items-stretch">
              <div className="md:col-span-7 relative aspect-video md:aspect-auto md:min-h-[340px] bg-light-surface-container-high dark:bg-dark-surface-container overflow-hidden">
                {!failedImages[featuredEvent.id] ? (
                  <img
                    src={featuredEvent.heroImage}
                    alt={`${featuredEvent.artist} performing live in ${featuredEvent.city}`}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(featuredEvent.id)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2B201C] to-[#141311] text-[#FDF9F5] p-6">
                    <Music2 className="w-10 h-10 text-[#FFB59E]" />
                    <span className="font-headline text-[20px] font-bold">
                      {featuredEvent.title}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C19]/75 via-transparent to-transparent md:hidden" />
              </div>

              <div className="md:col-span-5 p-5 md:p-7 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-[12px] font-mono font-medium text-light-primary dark:text-dark-primary">
                    <span>Featured in {featuredEvent.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredEvent.genre}</span>
                  </div>

                  <h1
                    id="featured-gig-title"
                    className="font-headline text-[26px] md:text-[32px] leading-[1.12] font-extrabold text-light-on-surface dark:text-dark-on-surface text-balance"
                  >
                    {featuredEvent.title}
                  </h1>

                  <div className="flex flex-col gap-1.5 text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                      <span>
                        {featuredEvent.dateLabel} · {featuredEvent.doorsLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                      <span>{featuredEvent.venue}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-label text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Squad passes from
                    </span>
                    <span className="font-mono text-[20px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      {formatINR(getLowestPrice(featuredEvent))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectEvent(featuredEvent.id)}
                      className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap active:translate-y-[1px] active:shadow-none transition-all"
                    >
                      <span>Pick Passes</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickSplitEvent(featuredEvent.id)}
                      className="min-h-[48px] px-4 py-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap hover:border-light-on-surface transition-colors"
                    >
                      Split {squadCount}-Way
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Upcoming Gigs Grid */}
        <section aria-labelledby="upcoming-gigs-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="upcoming-gigs-heading"
              className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              {showHero
                ? selectedCityId === 'all'
                  ? 'More Shows Across India'
                  : `More in ${cityLabel}`
                : selectedCityId === 'all'
                  ? 'Matching Gigs Across India'
                  : `Matching Gigs in ${cityLabel}`}
            </h2>
            <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              {gridEvents.length} {gridEvents.length === 1 ? 'show' : 'shows'}
            </span>
          </div>

          {gridEvents.length === 0 ? (
            <div className="rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-8 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-[18px] font-bold">
                No {selectedGenre !== 'All' ? `${selectedGenre} ` : ''}gigs match
                {searchQuery ? ` “${searchQuery}”` : ''} in {cityLabel}
              </p>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
                Reset your filters or switch to another city to see more live shows.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedGenre('All');
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
                >
                  Show All in {cityLabel}
                </button>
                <button
                  type="button"
                  onClick={onOpenCityPicker}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold hover:border-light-on-surface"
                >
                  Switch City
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {gridEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface dark:hover:border-dark-primary overflow-hidden flex flex-col transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev.id)}
                    className="text-left flex-1 flex flex-col group focus-visible:outline-none"
                  >
                    <div className="relative aspect-[4/3] w-full bg-light-surface-container-high dark:bg-dark-surface-container overflow-hidden">
                      {!failedImages[ev.id] ? (
                        <img
                          src={ev.heroImage}
                          alt={`${ev.artist} concert in ${ev.city}`}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(ev.id)}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2B201C] to-[#141311] text-[#FDF9F5] p-4">
                          <Music2 className="w-8 h-8 text-[#FFB59E]" />
                          <span className="font-headline text-[16px] font-bold text-center">
                            {ev.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span>{ev.dateLabel}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{ev.city}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{ev.genre}</span>
                        </div>

                        <h3 className="font-headline text-[18px] leading-[23px] font-bold text-light-on-surface dark:text-dark-on-surface">
                          {ev.title}
                        </h3>

                        <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {ev.venue}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                        <span className="font-mono text-[14px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                          From {formatINR(getLowestPrice(ev))}
                        </span>
                        <span className="inline-flex items-center gap-1 font-label text-[13px] font-semibold text-light-secondary dark:text-dark-secondary">
                          <span>Select Passes</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="font-body text-[12px] text-center text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2">
          Concept demo · Sample concert listings &amp; simulated UPI checkout. No real tickets or
          payments.
        </p>
      </main>

      {/* Mobile Native Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant safe-pb"
      >
        <div className="grid grid-cols-3 items-center h-16">
          <button
            type="button"
            aria-current="page"
            onClick={() => onNavigate('home')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-primary dark:text-dark-primary"
          >
            <Compass className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">Discover</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('split')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Users className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">Split Pay</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('pass')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Ticket className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">My Passes</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
