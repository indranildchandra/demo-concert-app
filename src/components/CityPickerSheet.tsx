import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Search,
  MapPin,
  LocateFixed,
  Check,
  Loader2,
  Globe,
} from 'lucide-react';
import { CityInfo, ConcertEvent } from '../types';
import { findNearestCity } from '../data/bookingData';

interface CityPickerSheetProps {
  isOpen: boolean;
  cities: CityInfo[];
  events: ConcertEvent[];
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onClose: () => void;
}

export const CityPickerSheet: React.FC<CityPickerSheetProps> = ({
  isOpen,
  cities,
  events,
  selectedCityId,
  onSelectCity,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setIsLocating(false);
      setLocationMessage('');
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isOpen, onClose]);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q)
    );
  }, [cities, query]);

  if (!isOpen) return null;

  const getCityShowCount = (cityId: string) =>
    events.filter((e) => e.cityId === cityId).length;

  const handleDetectLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationMessage(
        'Location detection is unavailable in this browser. Pick your city below.'
      );
      return;
    }
    setIsLocating(true);
    setLocationMessage('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!isOpenRef.current) return;
        const nearest = findNearestCity(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setIsLocating(false);
        onSelectCity(nearest.id);
        onClose();
      },
      () => {
        if (!isOpenRef.current) return;
        setIsLocating(false);
        setLocationMessage(
          'Location access was declined. Select your city manually below.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 overscroll-none touch-none flex items-end md:items-center justify-center bg-[#1C1C19]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] md:max-w-lg max-h-[85vh] flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface rounded-t-[24px] md:rounded-[20px] border-t md:border border-light-on-surface dark:border-dark-outline-variant p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-light-outline-variant dark:bg-dark-outline-variant rounded-full mx-auto mb-4 md:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-3 shrink-0">
          <div>
            <h2
              id="city-picker-title"
              className="font-headline text-[20px] leading-6 font-bold"
            >
              Pick Your City
            </h2>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              See live gigs &amp; squad splits happening near you
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city selector"
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-3 shrink-0">
          <Search
            className="w-4 h-4 text-light-outline dark:text-dark-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kochi, Jaipur, Indore, Mysuru..."
            aria-label="Search cities"
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-on-surface dark:focus:border-dark-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear city search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-full text-light-outline hover:text-light-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Detect Current Location Button */}
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={isLocating}
          className="mb-3 w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface flex items-center justify-between gap-2 text-left transition-colors shrink-0 disabled:opacity-70"
        >
          <span className="inline-flex items-center gap-2.5 font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary">
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <LocateFixed className="w-4 h-4 shrink-0" />
            )}
            <span>
              {isLocating ? 'Detecting nearest city...' : 'Use my current location'}
            </span>
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            GPS
          </span>
        </button>

        {locationMessage && (
          <p
            role="status"
            className="mb-3 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container dark:bg-dark-surface-container rounded-[10px] px-3 py-2 shrink-0"
          >
            {locationMessage}
          </p>
        )}

        {/* Scrollable Cities Grid */}
        <div className="overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0 pr-0.5 flex flex-col gap-3">
          {/* All Cities Option */}
          {!query.trim() && (
            <button
              type="button"
              onClick={() => {
                onSelectCity('all');
                onClose();
              }}
              className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-[14px] flex items-center justify-between gap-3 transition-colors ${
                selectedCityId === 'all'
                  ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-2 border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                <div className="text-left">
                  <div className="font-label text-[14px] font-semibold">
                    All Non-Metro Cities
                  </div>
                  <div className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Explore all {events.length} gigs across India
                  </div>
                </div>
              </div>
              {selectedCityId === 'all' && (
                <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
              )}
            </button>
          )}

          <div>
            <p className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
              {query.trim() ? 'Matching Cities' : 'Popular Circuit Cities'}
            </p>

            {filteredCities.length === 0 ? (
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
                No cities match “{query}”. Try Kochi, Jaipur, Indore, Coimbatore, Chandigarh, or Mysuru.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {filteredCities.map((city) => {
                  const isSelected = selectedCityId === city.id;
                  const count = getCityShowCount(city.id);
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        onSelectCity(city.id);
                        onClose();
                      }}
                      className={`min-h-[68px] p-3 rounded-[14px] text-left flex flex-col justify-between gap-1.5 transition-all ${
                        isSelected
                          ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-2 border-light-primary dark:border-dark-primary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1 font-headline text-[15px] font-bold leading-tight">
                          <MapPin className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" />
                          <span>{city.name}</span>
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {city.state}
                        </span>
                        <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                          {count} {count === 1 ? 'gig' : 'gigs'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
