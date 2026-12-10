import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Minus,
  Plus,
  Check,
  Music2,
} from 'lucide-react';
import { ConcertEvent, PassTier } from '../types';
import { formatINR } from '../data/bookingData';

interface ConcertDetailViewProps {
  event: ConcertEvent;
  tiers: PassTier[];
  selectedTierId: string;
  ticketCount: number;
  squadCount: number;
  onBackToHome: () => void;
  onSelectTier: (tierId: string) => void;
  onChangeTicketCount: (count: number) => void;
  onContinueToSplit: () => void;
}

export const ConcertDetailView: React.FC<ConcertDetailViewProps> = ({
  event,
  tiers,
  selectedTierId,
  ticketCount,
  squadCount,
  onBackToHome,
  onSelectTier,
  onChangeTicketCount,
  onContinueToSplit,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const selectedTier =
    tiers.find((t) => t.id === selectedTierId) ?? tiers[0];
  const totalAmount = selectedTier.pricePerPass * ticketCount;
  const approxPerFriend = Math.round(totalAmount / Math.max(1, squadCount));

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant safe-pt">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            aria-label="Back to gig discovery"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="font-headline text-[18px] leading-[24px] font-bold truncate">
            THALAM · Select Passes
          </span>

          <span className="font-mono text-[12px] font-medium px-2.5 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
            {event.city}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Concert Hero Visual + Venue Details */}
          <div className="md:col-span-6 flex flex-col gap-4">
            <div className="relative rounded-[16px] overflow-hidden border border-light-on-surface dark:border-dark-outline-variant aspect-video bg-light-surface-container-high dark:bg-dark-surface-container">
              {!heroImgFailed ? (
                <img
                  src={event.heroImage}
                  alt={`${event.artist} live concert at ${event.cityPit}`}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2B201C] to-[#141311] text-[#FDF9F5] p-6 text-center">
                  <Music2 className="w-10 h-10 text-[#FFB59E]" />
                  <span className="font-headline text-[20px] font-bold">
                    {event.title}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C19]/85 via-[#1C1C19]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <p className="font-mono text-[12px] text-[#FFE5DE] mb-1">
                  Live Tour · {event.city} Edition
                </p>
                <h1 className="font-headline text-[22px] sm:text-[26px] md:text-[24px] lg:text-[30px] leading-[1.15] font-extrabold text-balance">
                  {event.title}
                </h1>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2.5">
              <div className="flex items-start gap-2.5 text-[14px]">
                <Calendar className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {event.dateLabel}
                  </p>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {event.doorsLabel}
                  </p>
                </div>
              </div>

              <div className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-2.5 flex items-start gap-2.5 text-[14px]">
                <MapPin className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {event.venue}
                  </p>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Age 16+ · Valid photo ID required at pit gate
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pass Tiers + Quantity Stepper */}
          <div className="md:col-span-6 flex flex-col gap-5">
            <section aria-labelledby="pass-tier-heading" className="flex flex-col gap-3">
              <h2
                id="pass-tier-heading"
                className="font-headline text-[22px] leading-[28px] font-bold"
              >
                Choose Pass Tier
              </h2>

              <div className="flex flex-col gap-2.5">
                {tiers.map((tier) => {
                  const isSelected = tier.id === selectedTier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => onSelectTier(tier.id)}
                      aria-pressed={isSelected}
                      className={`w-full text-left rounded-[16px] p-4 transition-all ${
                        isSelected
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-2 border-light-primary dark:border-dark-primary'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-headline text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface">
                            {tier.name}
                          </div>
                          <div className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {tier.tagline}
                          </div>
                        </div>
                        <span className="font-mono text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                          {formatINR(tier.pricePerPass)}
                        </span>
                      </div>

                      <ul className="mt-3 flex flex-col gap-1.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-2.5">
                        {tier.perks.map((perk) => (
                          <li
                            key={perk}
                            className="flex items-center gap-2 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          >
                            <Check className="w-3.5 h-3.5 text-success shrink-0" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ticket Count Stepper */}
            <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-headline text-[16px] font-bold">
                  Number of Passes
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Split across 1 to 8 squad members
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease pass count"
                  disabled={ticketCount <= 1}
                  onClick={() => onChangeTicketCount(Math.max(1, ticketCount - 1))}
                  className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center hover:border-light-on-surface disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-mono text-[16px] font-semibold tabular-nums">
                  {ticketCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase pass count"
                  disabled={ticketCount >= 8}
                  onClick={() => onChangeTicketCount(Math.min(8, ticketCount + 1))}
                  className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center hover:border-light-on-surface disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center justify-between gap-4 pt-2">
              <div>
                <div className="font-mono text-[20px] font-semibold tabular-nums">
                  {formatINR(totalAmount)}
                </div>
                <div className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {ticketCount}x {selectedTier.name} · ~{formatINR(approxPerFriend)} each ({squadCount}-way)
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueToSplit}
                className="min-h-[48px] px-7 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap active:translate-y-[1px] active:shadow-none transition-all"
              >
                Continue to Squad Split
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-on-surface dark:border-dark-outline-variant px-4 py-3 safe-pb flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-mono text-[18px] leading-[24px] font-semibold tabular-nums truncate">
            {formatINR(totalAmount)}
          </span>
          <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
            ~{formatINR(approxPerFriend)} / friend
          </span>
        </div>

        <button
          type="button"
          onClick={onContinueToSplit}
          className="min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap shrink-0 active:translate-y-[1px] active:shadow-none transition-all"
        >
          Continue to Squad Split
        </button>
      </footer>
    </div>
  );
};
