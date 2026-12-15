import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Share2,
  Ticket,
  Compass,
  Users,
} from 'lucide-react';
import {
  AppView,
  ConcertEvent,
  PassTier,
  SquadMember,
  UpiAppId,
} from '../types';
import { formatCountdown, formatINR } from '../data/bookingData';

interface BookedQrPassViewProps {
  event: ConcertEvent;
  selectedTier: PassTier;
  ticketCount: number;
  members: SquadMember[];
  shares: Record<string, number>;
  paidMethodLabel: string;
  selectedUpi: UpiAppId;
  bookingRef: string;
  countdownSeconds: number;
  hasActiveHold: boolean;
  hasBookedPass: boolean;
  onToggleFriendPaid: (id: string) => void;
  onBack: () => void;
  onBackToSplit: () => void;
  onNavigate: (view: AppView) => void;
}

function buildQrPattern(seed: string): boolean[] {
  const size = 21;
  const grid = new Array<boolean>(size * size).fill(false);

  const drawFinder = (startRow: number, startCol: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[(startRow + r) * size + (startCol + c)] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash = (hash * 1664525 + 1013904223) >>> 0;
      grid[r * size + c] = (hash & 1) === 1;
    }
  }

  return grid;
}

export const BookedQrPassView: React.FC<BookedQrPassViewProps> = ({
  event,
  selectedTier,
  ticketCount,
  members,
  shares,
  paidMethodLabel,
  bookingRef,
  countdownSeconds,
  hasActiveHold,
  hasBookedPass,
  onToggleFriendPaid,
  onBack,
  onBackToSplit,
  onNavigate,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [artFailed, setArtFailed] = useState(false);

  const qrCells = useMemo(() => buildQrPattern(bookingRef), [bookingRef]);

  const paidCount = members.filter((m) => m.isSelf || m.paid).length;
  const allPaid = paidCount === members.length;
  const totalAmount = selectedTier.pricePerPass * ticketCount;
  const selfMember = members.find((m) => m.isSelf) ?? members[0];
  const selfShare = selfMember ? (shares[selfMember.id] ?? 0) : 0;

  const buildUpiLink = (member: SquadMember) => {
    const share = shares[member.id] ?? 0;
    const cleanHandle = member.handle.replace(/^@/, '');
    return `https://thalam.live/pay/${bookingRef}?to=${encodeURIComponent(cleanHandle)}&amt=${share}`;
  };

  const handleCopyLink = async (member: SquadMember) => {
    const link = buildUpiLink(member);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Clipboard fallback in restricted iframes
    }
    setCopiedId(member.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === member.id ? null : prev));
    }, 1800);
  };

  const handleShareWhatsApp = async (member: SquadMember) => {
    const share = shares[member.id] ?? 0;
    const link = buildUpiLink(member);
    const message = `Hey ${member.name.split(' ')[0]}, Diya locked ${ticketCount}x ${selectedTier.name} passes for ${event.title} (${event.dateLabel}). Tap to pay your ${formatINR(share)} share via UPI: ${link}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${event.title} · Squad Split`,
          text: message,
          url: link,
        });
        return;
      } catch {
        // User cancelled or Web Share unsupported; fall through to copy
      }
    }

    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Clipboard fallback in restricted iframes
    }
    setSharedId(member.id);
    window.setTimeout(() => {
      setSharedId((prev) => (prev === member.id ? null : prev));
    }, 1800);
  };

  if (!hasBookedPass) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
        <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant safe-pt">
          <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="Back to gig discovery"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <span className="font-headline text-[18px] leading-[24px] font-bold truncate">
              My Passes
            </span>

            <span className="font-mono text-[12px] font-medium px-2.5 py-1 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary tabular-nums shrink-0">
              {hasActiveHold ? formatCountdown(countdownSeconds) : 'No Active Hold'}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-2xl mx-auto px-4 md:px-6 pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12 flex flex-col items-center justify-center">
          <div className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[20px] border border-light-on-surface dark:border-dark-outline-variant p-6 md:p-8 text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
              <Ticket className="w-7 h-7" />
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-[22px] font-bold">
                {hasActiveHold ? 'Your QR Pass Is Waiting' : 'No Squad Passes Yet'}
              </h1>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                {hasActiveHold ? (
                  <>
                    You have an active squad hold for{' '}
                    <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {event.title}
                    </strong>{' '}
                    ({ticketCount}x {selectedTier.name}). Pay your share via UPI to unlock your gate pass and send WhatsApp links to your squad.
                  </>
                ) : (
                  <>
                    Pick a concert in {event.city} or switch cities, choose passes for your squad, and split via UPI to unlock your shared QR gate pass.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
              {hasActiveHold ? (
                <>
                  <button
                    type="button"
                    onClick={onBackToSplit}
                    className="min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold tabular-nums whitespace-nowrap active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    Pay {formatINR(selfShare)} &amp; Unlock Pass
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="min-h-[48px] px-5 py-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-[14px] font-semibold whitespace-nowrap hover:border-light-on-surface transition-colors"
                  >
                    Browse Gigs
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap active:translate-y-[1px] active:shadow-none transition-all"
                >
                  Discover Gigs in {event.city}
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant safe-pb"
        >
          <div className="grid grid-cols-3 items-center h-16">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <Compass className="w-5 h-5" />
              <span className="font-label text-[11px] font-semibold tracking-tight">
                Discover
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('split')}
              className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <Users className="w-5 h-5" />
              <span className="font-label text-[11px] font-semibold tracking-tight">
                Split Pay
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pass')}
              className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-primary dark:text-dark-primary"
            >
              <Ticket className="w-5 h-5" />
              <span className="font-label text-[11px] font-semibold tracking-tight">
                My Passes
              </span>
            </button>
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant safe-pt">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to previous screen"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="font-headline text-[18px] leading-[24px] font-bold truncate">
            {allPaid ? 'Squad Passes Confirmed' : 'Passes Locked · Links Sent'}
          </span>

          <span
            className={`font-mono text-[12px] font-medium px-2.5 py-1 rounded-full tabular-nums shrink-0 ${
              allPaid
                ? 'bg-[#DCFCE7] text-success'
                : 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary'
            }`}
          >
            {allPaid ? `${paidCount}/${members.length} Paid` : formatCountdown(countdownSeconds)}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-5 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Left Column: Gate QR Ticket Card */}
          <div className="md:col-span-5">
            <section
              aria-label="Gate QR Pass"
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[20px] border border-light-on-surface dark:border-dark-outline-variant overflow-hidden shadow-[0_4px_0_0_#1C1C19] dark:shadow-none"
            >
              {/* Pass Header Strip with Risograph Artwork */}
              <div className="p-4 flex items-center gap-3.5 border-b border-dashed border-light-outline-variant dark:border-dark-outline-variant">
                <div className="w-16 h-16 rounded-[12px] overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0 bg-light-surface-container">
                  {!artFailed ? (
                    <img
                      src={event.passArtwork}
                      alt={`THALAM ${event.city} Pass Artwork`}
                      referrerPolicy="no-referrer"
                      onError={() => setArtFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-light-surface-variant text-light-primary">
                      <Ticket className="w-6 h-6" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary uppercase tracking-wider">
                    {bookingRef}
                  </p>
                  <h1 className="font-headline text-[18px] leading-[22px] font-bold line-clamp-2 mt-0.5">
                    {event.title}
                  </h1>
                  <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {ticketCount}x {selectedTier.name} · {event.dateLabel}
                  </p>
                </div>
              </div>

              {/* QR Matrix */}
              <div className="p-6 flex flex-col items-center justify-center gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                <div className="p-3 rounded-[16px] bg-white border border-light-outline-variant">
                  <svg
                    viewBox="0 0 21 21"
                    className="w-44 h-44 text-[#1C1C19]"
                    role="img"
                    aria-label={`Gate pass QR code for booking ${bookingRef}`}
                  >
                    {qrCells.map((filled, idx) => {
                      if (!filled) return null;
                      const x = idx % 21;
                      const y = Math.floor(idx / 21);
                      return (
                        <rect
                          key={idx}
                          x={x}
                          y={y}
                          width={1}
                          height={1}
                          fill="currentColor"
                        />
                      );
                    })}
                  </svg>
                </div>

                <div className="text-center">
                  <p className="font-label text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {allPaid
                      ? 'Active Gate Pass · Ready to Scan'
                      : 'Provisional Hold · Unlocks when squad settles'}
                  </p>
                  <p className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                    {event.doorsLabel}
                  </p>
                </div>
              </div>

              {/* Venue Footer */}
              <div className="px-4 py-3 bg-light-surface-container-low dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 text-[12px]">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {event.venue}
                </span>
                <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                  {formatINR(totalAmount)}
                </span>
              </div>
            </section>
          </div>

          {/* Right Column: Squad Settlement Tracker */}
          <div className="md:col-span-7 flex flex-col gap-5">
            <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[16px] border border-light-outline-variant dark:border-dark-outline-variant p-4 md:p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[20px] font-bold">
                    Squad Split Status
                  </h2>
                  <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                    {paidCount} of {members.length} shares settled
                  </p>
                </div>

                <span className="font-mono text-[14px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                  {Math.round((paidCount / Math.max(1, members.length)) * 100)}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full bg-success transition-all duration-300 ease-out"
                  style={{
                    width: `${(paidCount / Math.max(1, members.length)) * 100}%`,
                  }}
                />
              </div>

              {/* Member Rows */}
              <div className="flex flex-col gap-2.5">
                {members.map((member) => {
                  const share = shares[member.id] ?? 0;
                  const isPaid = member.isSelf || member.paid;
                  const isCopied = copiedId === member.id;

                  return (
                    <div
                      key={member.id}
                      className="rounded-[14px] border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-low/60 dark:bg-dark-surface-container/60"
                    >
                      <div className="flex items-center gap-3 min-w-[200px] flex-1">
                        <div className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container-highest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center font-headline font-bold shrink-0">
                          {member.initial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-label text-[14px] font-semibold">
                              {member.name}
                            </span>
                            <span className="font-mono text-[13px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                              {formatINR(share)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-[12px] mt-0.5">
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1 text-success">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {member.isSelf
                                    ? `Paid via ${paidMethodLabel}`
                                    : 'Paid via UPI link'}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-warning break-all">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                <span>Awaiting {member.handle}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {!member.isSelf && (
                        <div className="flex flex-wrap items-center gap-2">
                          {!isPaid && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyLink(member)}
                                className="min-h-[40px] px-3 py-1.5 rounded-[10px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-[12px] font-semibold inline-flex items-center gap-1.5 hover:border-light-on-surface transition-colors"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-success" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleShareWhatsApp(member)}
                                className="min-h-[40px] px-3 py-1.5 rounded-[10px] bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-[12px] font-semibold inline-flex items-center gap-1.5"
                              >
                                {sharedId === member.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Copied Msg</span>
                                  </>
                                ) : (
                                  <>
                                    <Share2 className="w-3.5 h-3.5" />
                                    <span>WhatsApp</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleFriendPaid(member.id)}
                            className={`min-h-[40px] px-3 py-1.5 rounded-[10px] font-label text-[12px] font-semibold border transition-colors ${
                              isPaid
                                ? 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                : 'border-light-on-surface dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-lowest dark:bg-dark-surface-container'
                            }`}
                          >
                            {isPaid ? 'Mark Pending' : 'Mark Paid'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="flex flex-wrap items-center gap-3">
              {!allPaid && (
                <button
                  type="button"
                  onClick={onBackToSplit}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold hover:border-light-on-surface transition-colors"
                >
                  Edit Squad
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="min-h-[44px] px-4 py-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-label text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant transition-colors"
              >
                Discover More Gigs
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant safe-pb"
      >
        <div className="grid grid-cols-3 items-center h-16">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Compass className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">
              Discover
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('split')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Users className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">
              Split Pay
            </span>
          </button>

          <button
            type="button"
            aria-current="page"
            onClick={() => onNavigate('pass')}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-primary dark:text-dark-primary"
          >
            <Ticket className="w-5 h-5" />
            <span className="font-label text-[11px] font-semibold tracking-tight">
              My Passes
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};
