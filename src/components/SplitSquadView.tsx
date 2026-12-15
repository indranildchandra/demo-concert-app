import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  UserPlus,
  X,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import {
  AvatarTone,
  ConcertEvent,
  PassTier,
  SplitMode,
  SquadMember,
  UpiAppId,
} from '../types';
import { formatCountdown, formatINR } from '../data/bookingData';

interface SplitSquadViewProps {
  event: ConcertEvent;
  selectedTier: PassTier;
  ticketCount: number;
  members: SquadMember[];
  shares: Record<string, number>;
  splitMode: SplitMode;
  selectedUpi: UpiAppId;
  customUpiId: string;
  useCustomUpi: boolean;
  countdownSeconds: number;
  hasBookedPass: boolean;
  paidMethodLabel: string;
  removedMember: SquadMember | null;
  backTarget: 'home' | 'concert';
  onBack: () => void;
  onGoToConcert: () => void;
  onGoToHome: () => void;
  onGoToPass: () => void;
  onOpenAddFriend: () => void;
  onRemoveMember: (id: string) => void;
  onUndoRemove: () => void;
  onChangeSplitMode: (mode: SplitMode) => void;
  onChangeCustomAmount: (id: string, amount: number) => void;
  onSelectUpi: (upi: UpiAppId) => void;
  onToggleCustomUpi: (useCustom: boolean) => void;
  onChangeCustomUpiId: (val: string) => void;
  onResetTimer: () => void;
  onConfirmPay: () => void;
}

const AVATAR_TONE_CLASSES: Record<AvatarTone, string> = {
  primary:
    'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary',
  secondary:
    'bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary',
  tertiary:
    'bg-light-tertiary text-light-on-tertiary dark:bg-dark-tertiary dark:text-dark-on-tertiary',
  variant:
    'bg-light-surface-variant text-light-on-surface-variant border border-light-outline-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant dark:border-dark-outline-variant',
};

const UPI_OPTIONS: { id: UpiAppId; label: string; subtitle: string }[] = [
  { id: 'GPay', label: 'GPay', subtitle: 'Google Pay' },
  { id: 'PhonePe', label: 'PhonePe', subtitle: 'UPI Intent' },
  { id: 'Paytm', label: 'Paytm', subtitle: 'Wallet & UPI' },
];

export const SplitSquadView: React.FC<SplitSquadViewProps> = ({
  event,
  selectedTier,
  ticketCount,
  members,
  shares,
  splitMode,
  selectedUpi,
  customUpiId,
  useCustomUpi,
  countdownSeconds,
  hasBookedPass,
  paidMethodLabel,
  removedMember,
  backTarget,
  onBack,
  onGoToConcert,
  onGoToHome,
  onGoToPass,
  onOpenAddFriend,
  onRemoveMember,
  onUndoRemove,
  onChangeSplitMode,
  onChangeCustomAmount,
  onSelectUpi,
  onToggleCustomUpi,
  onChangeCustomUpiId,
  onResetTimer,
  onConfirmPay,
}) => {
  const [isPaying, setIsPaying] = useState(false);
  const [upiError, setUpiError] = useState('');
  const payTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (payTimeoutRef.current !== null) {
        window.clearTimeout(payTimeoutRef.current);
      }
    };
  }, []);

  const totalAmount = selectedTier.pricePerPass * ticketCount;
  const selfMember = members.find((m) => m.isSelf) ?? members[0];
  const selfShare = selfMember ? (shares[selfMember.id] ?? 0) : 0;

  const assignedTotal = members.reduce(
    (sum, m) => sum + (shares[m.id] ?? 0),
    0
  );
  const splitDelta = totalAmount - assignedTotal;
  const isSplitBalanced = splitDelta === 0;
  const allSquadPaid =
    hasBookedPass && members.every((m) => m.isSelf || m.paid);

  const handlePayClick = () => {
    if (countdownSeconds <= 0) {
      setUpiError('Your pass hold expired. Tap Re-hold in the top right to lock passes again.');
      return;
    }
    if (splitMode === 'custom' && members.length > 1 && !isSplitBalanced) {
      setUpiError(
        `Adjust custom shares so the split equals ${formatINR(totalAmount)}.`
      );
      return;
    }
    if (useCustomUpi) {
      const trimmedUpi = customUpiId.trim();
      const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;
      if (!upiPattern.test(trimmedUpi)) {
        setUpiError('Enter a valid UPI ID (for example: diya@okicici).');
        return;
      }
    }
    setUpiError('');
    setIsPaying(true);
    payTimeoutRef.current = window.setTimeout(() => {
      payTimeoutRef.current = null;
      setIsPaying(false);
      onConfirmPay();
    }, 650);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Sticky Contextual Task Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant safe-pt">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={
              backTarget === 'home'
                ? 'Back to gig discovery'
                : 'Back to pass selection'
            }
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface dark:hover:border-dark-primary transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface truncate">
            Split with Squad
          </span>

          {hasBookedPass ? (
            <span
              aria-label={
                allSquadPaid
                  ? 'All squad shares paid'
                  : 'Booking payment confirmed'
              }
              className="font-mono text-[12px] leading-[16px] font-medium px-2.5 py-1 rounded-full bg-[#DCFCE7] text-success shrink-0"
            >
              {allSquadPaid ? 'All Paid' : 'Paid'}
            </span>
          ) : countdownSeconds > 0 ? (
            <span
              aria-label={`Hold timer ${formatCountdown(countdownSeconds)} remaining`}
              className="font-mono text-[12px] leading-[16px] font-medium px-2.5 py-1 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary tabular-nums shrink-0"
            >
              {formatCountdown(countdownSeconds)}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setUpiError('');
                onResetTimer();
              }}
              className="inline-flex items-center gap-1 font-mono text-[12px] font-medium px-2.5 py-1.5 min-h-[36px] rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-hold</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Left Column (Mobile Full / Desktop 7 cols): Gig Summary + Squad Members */}
          <div className="md:col-span-7 flex flex-col gap-6">
            {/* Gig Summary Strip */}
            <section
              aria-label="Gig summary"
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[16px] border border-light-on-surface dark:border-dark-outline-variant p-3.5 md:p-4 flex items-center justify-between gap-3"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <h1 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                  {event.title}
                </h1>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                  {ticketCount}x {selectedTier.name} · {event.dateLabel}
                </p>
                {!allSquadPaid && (
                  <button
                    type="button"
                    onClick={onGoToConcert}
                    className="self-start inline-flex items-center gap-0.5 font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline py-1"
                  >
                    <span>Change tier or pass count</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <span className="font-mono text-[15px] md:text-[16px] leading-[20px] font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                {formatINR(totalAmount)}
              </span>
            </section>

            {/* Pass count vs Squad size mismatch notice */}
            {!allSquadPaid && ticketCount !== members.length && (
              <div
                role="status"
                className="rounded-[14px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2 min-w-[240px] flex-1">
                  <AlertTriangle
                    className="w-4 h-4 text-warning mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="font-body text-[13px] leading-[18px] text-light-on-surface dark:text-dark-on-surface">
                    {ticketCount > members.length
                      ? `${ticketCount} passes for ${members.length} ${members.length === 1 ? 'person' : 'people'}: ${ticketCount - members.length} ${ticketCount - members.length === 1 ? 'pass is' : 'passes are'} unassigned. Add a friend or reduce passes.`
                      : `${ticketCount} ${ticketCount === 1 ? 'pass' : 'passes'} for ${members.length} people: add passes or remove a member so everyone has a ticket.`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {ticketCount > members.length && (
                    <button
                      type="button"
                      onClick={onOpenAddFriend}
                      className="min-h-[34px] px-2.5 py-1 rounded-[8px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:border-light-on-surface"
                    >
                      Add friend
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onGoToConcert}
                    className="min-h-[34px] px-2.5 py-1 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-on-surface"
                  >
                    Adjust passes
                  </button>
                </div>
              </div>
            )}

            {/* Squad Members List */}
            <section aria-labelledby="squad-heading" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="squad-heading"
                  className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  Your Squad ({members.length})
                </h2>

                {!allSquadPaid && (
                  <button
                    type="button"
                    onClick={onOpenAddFriend}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2 font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap shrink-0"
                  >
                    <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>Add friend</span>
                  </button>
                )}
              </div>

              {/* Split Mode Segmented Control */}
              {!allSquadPaid && members.length > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Split calculation mode"
                    className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <button
                      type="button"
                      onClick={() => onChangeSplitMode('equal')}
                      className={`px-3 py-1.5 min-h-[34px] rounded-[8px] font-label text-[12px] font-semibold whitespace-nowrap transition-colors ${
                        splitMode === 'equal'
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Equal split
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSplitMode('custom')}
                      className={`px-3 py-1.5 min-h-[34px] rounded-[8px] font-label text-[12px] font-semibold whitespace-nowrap transition-colors ${
                        splitMode === 'custom'
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Custom amounts
                    </button>
                  </div>

                  {splitMode === 'custom' && (
                    <span
                      className={`font-mono text-[12px] font-medium tabular-nums ${
                        isSplitBalanced
                          ? 'text-success'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {isSplitBalanced
                        ? 'Balanced'
                        : splitDelta > 0
                        ? `${formatINR(splitDelta)} left`
                        : `${formatINR(Math.abs(splitDelta))} over`}
                    </span>
                  )}
                </div>
              )}

              {/* Undo removed friend notice */}
              {removedMember && (
                <div className="rounded-[12px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    Removed {removedMember.name} from split
                  </span>
                  <button
                    type="button"
                    onClick={onUndoRemove}
                    className="font-label text-[13px] font-semibold text-light-secondary dark:text-dark-secondary min-h-[36px] px-2 whitespace-nowrap shrink-0"
                  >
                    Undo
                  </button>
                </div>
              )}

              {/* Members Stack */}
              <div className="grid grid-cols-1 gap-2">
                {members.map((member) => {
                  const share = shares[member.id] ?? 0;
                  return (
                    <div
                      key={member.id}
                      className={`rounded-[16px] p-3.5 flex items-center justify-between gap-3 transition-colors ${
                        member.isSelf
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-on-surface dark:border-dark-primary'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-[16px] font-bold shrink-0 ${
                            AVATAR_TONE_CLASSES[member.avatarTone]
                          }`}
                        >
                          {member.initial}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-[14px] leading-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {member.name}
                          </span>
                          <span
                            className={`font-mono text-[12px] leading-[16px] font-medium truncate ${
                              member.isSelf
                                ? 'text-light-primary dark:text-dark-primary'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {member.handle}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {splitMode === 'custom' && !allSquadPaid ? (
                          <label className="flex items-center gap-1 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-[8px] px-2 py-1">
                            <span className="font-mono text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              ₹
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={totalAmount}
                              placeholder="0"
                              aria-label={`Custom share for ${member.name}`}
                              value={share === 0 ? '' : share}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === '') {
                                  onChangeCustomAmount(member.id, 0);
                                  return;
                                }
                                const parsed = Math.max(0, parseInt(raw, 10));
                                onChangeCustomAmount(
                                  member.id,
                                  Number.isNaN(parsed) ? 0 : parsed
                                );
                              }}
                              className="w-16 bg-transparent font-mono text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface text-right tabular-nums focus:outline-none"
                            />
                          </label>
                        ) : (
                          <span className="font-mono text-[14px] leading-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                            {formatINR(share)}
                          </span>
                        )}

                        {!allSquadPaid &&
                          (!member.isSelf ? (
                            <button
                              type="button"
                              onClick={() => onRemoveMember(member.id)}
                              aria-label={`Remove ${member.name}`}
                              className="w-[44px] h-[44px] -mr-2 inline-flex items-center justify-center rounded-full text-light-outline dark:text-dark-outline hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
                            >
                              <X className="w-[18px] h-[18px]" />
                            </button>
                          ) : (
                            members.length > 1 && (
                              <span
                                aria-hidden="true"
                                data-align-spacer="true"
                                className="w-[44px] h-[44px] -mr-2 shrink-0"
                              />
                            )
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column (Mobile Stacked / Desktop Sticky 5 cols): UPI Picker + Desktop Checkout */}
          <div className="md:col-span-5 md:sticky md:top-24 flex flex-col gap-5">
            <section
              aria-labelledby="upi-heading"
              className="md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low md:rounded-[16px] md:border md:border-light-outline-variant md:dark:border-dark-outline-variant md:p-5 flex flex-col gap-3.5"
            >
              <h2
                id="upi-heading"
                className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums"
              >
                {hasBookedPass
                  ? `Paid ${formatINR(selfShare)} via ${paidMethodLabel}`
                  : `Pay Your ${formatINR(selfShare)} via UPI`}
              </h2>

              {hasBookedPass ? (
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {allSquadPaid
                    ? 'All squad shares are settled and your gate QR pass is active. Open your pass to scan at the venue gate.'
                    : 'Your share is confirmed and your squad QR pass is active. View your pass or update pending squad members above to book changes.'}
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {UPI_OPTIONS.map((option) => {
                      const isActive = !useCustomUpi && selectedUpi === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => {
                            onToggleCustomUpi(false);
                            onSelectUpi(option.id);
                            setUpiError('');
                          }}
                          className={`min-h-[48px] py-3 px-2 rounded-[16px] font-label text-[14px] leading-[20px] font-semibold text-center whitespace-nowrap transition-all ${
                            isActive
                              ? 'bg-light-surface-variant dark:bg-dark-surface-variant border-2 border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface'
                              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-on-surface dark:hover:border-dark-outline'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Optional manual UPI ID */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleCustomUpi(!useCustomUpi);
                        setUpiError('');
                      }}
                      className="self-start font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline py-1"
                    >
                      {useCustomUpi
                        ? 'Use GPay / PhonePe / Paytm instead'
                        : 'Or enter another UPI ID'}
                    </button>

                    {useCustomUpi && (
                      <input
                        type="text"
                        value={customUpiId}
                        onChange={(e) => {
                          onChangeCustomUpiId(e.target.value);
                          setUpiError('');
                        }}
                        placeholder="yourname@okicici"
                        aria-label="Enter custom UPI ID"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-on-surface dark:border-dark-outline-variant font-mono text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none"
                      />
                    )}
                  </div>

                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    Passes lock for 15 mins while your squad taps their WhatsApp UPI link.
                  </p>

                  {upiError && (
                    <p
                      role="alert"
                      className="text-[13px] font-medium text-light-error dark:text-dark-error"
                    >
                      {upiError}
                    </p>
                  )}
                </>
              )}

              {/* Desktop Checkout Bar inside Card */}
              <div className="hidden md:flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-baseline justify-between">
                  <span className="font-label text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {hasBookedPass ? `Paid via ${paidMethodLabel}` : `Your 1/${members.length} share`}
                  </span>
                  <span className="font-mono text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatINR(selfShare)}
                  </span>
                </div>

                {hasBookedPass ? (
                  <button
                    type="button"
                    onClick={onGoToPass}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap hover:brightness-105 active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    <span>View Booked QR Pass</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isPaying}
                    onClick={handlePayClick}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold tabular-nums whitespace-nowrap hover:brightness-105 active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-75"
                  >
                    {isPaying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          Opening {useCustomUpi ? 'UPI' : selectedUpi}...
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Pay {formatINR(selfShare)} &amp; Send Links</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </section>

            {/* Zero Split Fee & Discover Link Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Zero split fee</span>
              </span>
              <button
                type="button"
                onClick={onGoToHome}
                className="font-semibold text-light-secondary dark:text-dark-secondary hover:underline py-1 whitespace-nowrap"
              >
                All {event.city} Gigs
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom UPI CTA */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-on-surface dark:border-dark-outline-variant px-4 py-3 safe-pb flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-mono text-[18px] leading-[24px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums truncate">
            {formatINR(selfShare)}
          </span>
          <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
            {hasBookedPass ? `Paid via ${paidMethodLabel}` : `Your 1/${members.length} share`}
          </span>
        </div>

        {hasBookedPass ? (
          <button
            type="button"
            onClick={onGoToPass}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] leading-[20px] font-semibold whitespace-nowrap shrink-0 active:translate-y-[1px] active:shadow-none transition-all"
          >
            <span>View Booked QR Pass</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isPaying}
            onClick={handlePayClick}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] leading-[20px] font-semibold tabular-nums whitespace-nowrap shrink-0 active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-75"
          >
            {isPaying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Opening {useCustomUpi ? 'UPI' : selectedUpi}...</span>
              </>
            ) : (
              <span>Pay {formatINR(selfShare)} &amp; Send Links</span>
            )}
          </button>
        )}
      </footer>
    </div>
  );
};
