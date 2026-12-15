/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CITIES,
  CONCERT_CATALOG,
  INITIAL_SQUAD_MEMBERS,
  QUICK_CONTACTS,
  computeEqualShares,
} from './data/bookingData';
import {
  AppView,
  SplitMode,
  SquadMember,
  UpiAppId,
} from './types';

interface BookedPassState {
  eventId: string;
  tierId: string;
  ticketCount: number;
  members: SquadMember[];
  shares: Record<string, number>;
  splitMode: SplitMode;
  selectedUpi: UpiAppId;
  paidMethodLabel: string;
  bookingRef: string;
}
import { HomeDiscoveryView } from './components/HomeDiscoveryView';
import { SplitSquadView } from './components/SplitSquadView';
import { ConcertDetailView } from './components/ConcertDetailView';
import { BookedQrPassView } from './components/BookedQrPassView';
import { AddFriendSheet } from './components/AddFriendSheet';
import { CityPickerSheet } from './components/CityPickerSheet';

const VALID_VIEWS: AppView[] = ['home', 'concert', 'split', 'pass'];
const CITY_STORAGE_KEY = 'thalam_selected_city';
const BOOKED_PASS_STORAGE_KEY = 'thalam_booked_pass';

function getViewFromHash(): AppView {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '') as AppView;
  return VALID_VIEWS.includes(raw) ? raw : 'home';
}

function getInitialBookedPass(): BookedPassState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BOOKED_PASS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BookedPassState> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const event = CONCERT_CATALOG.find((e) => e.id === parsed.eventId);
    if (!event) return null;
    const tierValid = event.tiers.some((t) => t.id === parsed.tierId);
    if (!tierValid) return null;
    if (
      typeof parsed.ticketCount !== 'number' ||
      !Number.isInteger(parsed.ticketCount) ||
      parsed.ticketCount < 1 ||
      parsed.ticketCount > 8
    ) {
      return null;
    }
    if (!Array.isArray(parsed.members) || parsed.members.length === 0) {
      return null;
    }
    const membersValid = parsed.members.every(
      (m) =>
        m &&
        typeof m.id === 'string' &&
        typeof m.name === 'string' &&
        typeof m.handle === 'string' &&
        typeof m.paid === 'boolean' &&
        typeof m.isSelf === 'boolean'
    );
    if (!membersValid) return null;
    if (!parsed.shares || typeof parsed.shares !== 'object') return null;
    if (parsed.splitMode !== 'equal' && parsed.splitMode !== 'custom') return null;
    if (
      parsed.selectedUpi !== 'GPay' &&
      parsed.selectedUpi !== 'PhonePe' &&
      parsed.selectedUpi !== 'Paytm'
    ) {
      return null;
    }
    if (
      typeof parsed.paidMethodLabel !== 'string' ||
      typeof parsed.bookingRef !== 'string'
    ) {
      return null;
    }

    return parsed as BookedPassState;
  } catch {
    return null;
  }
}

function getInitialCityId(): string {
  if (typeof window === 'undefined') return 'kochi';
  try {
    const saved = window.localStorage.getItem(CITY_STORAGE_KEY);
    if (saved && (saved === 'all' || CITIES.some((c) => c.id === saved))) {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'kochi';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => getViewFromHash());
  const viewRef = useRef<AppView>(view);
  viewRef.current = view;

  const [selectedCityId, setSelectedCityId] = useState<string>(() =>
    getInitialCityId()
  );
  const [isCityPickerOpen, setIsCityPickerOpen] = useState<boolean>(false);

  const [splitBackTarget, setSplitBackTarget] = useState<'home' | 'concert'>('concert');
  const [passBackTarget, setPassBackTarget] = useState<'home' | 'split'>('split');

  const [bookedPass, setBookedPass] = useState<BookedPassState | null>(() =>
    getInitialBookedPass()
  );
  const initialPendingBookedPass =
    bookedPass && !bookedPass.members.every((m) => m.isSelf || m.paid)
      ? bookedPass
      : null;

  const [selectedEventId, setSelectedEventId] = useState<string>(() => {
    if (getViewFromHash() === 'split' && initialPendingBookedPass) {
      return initialPendingBookedPass.eventId;
    }
    const cityId = getInitialCityId();
    if (cityId !== 'all') {
      const cityMatch = CONCERT_CATALOG.find((e) => e.cityId === cityId);
      if (cityMatch) return cityMatch.id;
    }
    return CONCERT_CATALOG[0].id;
  });

  const selectedEvent =
    CONCERT_CATALOG.find((e) => e.id === selectedEventId) ?? CONCERT_CATALOG[0];

  const [selectedTierId, setSelectedTierId] = useState<string>(() => {
    if (getViewFromHash() === 'split' && initialPendingBookedPass) {
      return initialPendingBookedPass.tierId;
    }
    return selectedEvent.tiers[0].id;
  });
  const [ticketCount, setTicketCount] = useState<number>(() =>
    getViewFromHash() === 'split' && initialPendingBookedPass
      ? initialPendingBookedPass.ticketCount
      : 4
  );
  const [members, setMembers] = useState<SquadMember[]>(() =>
    getViewFromHash() === 'split' && initialPendingBookedPass
      ? initialPendingBookedPass.members
      : INITIAL_SQUAD_MEMBERS
  );
  const [splitMode, setSplitMode] = useState<SplitMode>(() =>
    getViewFromHash() === 'split' && initialPendingBookedPass
      ? initialPendingBookedPass.splitMode
      : 'equal'
  );
  const [selectedUpi, setSelectedUpi] = useState<UpiAppId>(() =>
    getViewFromHash() === 'split' && initialPendingBookedPass
      ? initialPendingBookedPass.selectedUpi
      : 'GPay'
  );
  const [useCustomUpi, setUseCustomUpi] = useState<boolean>(false);
  const [customUpiId, setCustomUpiId] = useState<string>('');
  const [confirmedPaymentLabel, setConfirmedPaymentLabel] = useState<string>(() =>
    initialPendingBookedPass ? initialPendingBookedPass.paidMethodLabel : 'GPay'
  );
  const [countdownSeconds, setCountdownSeconds] = useState<number>(15 * 60);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState<boolean>(false);
  const [removedMember, setRemovedMember] = useState<SquadMember | null>(null);
  const [hasActiveHold, setHasActiveHold] = useState<boolean>(
    () => getViewFromHash() === 'split'
  );
  const hasActiveHoldRef = useRef<boolean>(hasActiveHold);
  hasActiveHoldRef.current = hasActiveHold;
  const [hasBookedPass, setHasBookedPass] = useState<boolean>(() =>
    Boolean(getViewFromHash() === 'split' && initialPendingBookedPass)
  );
  const [isDark, setIsDark] = useState<boolean>(false);

  const selectedTier =
    selectedEvent.tiers.find((t) => t.id === selectedTierId) ??
    selectedEvent.tiers[0];

  const totalAmount = selectedTier.pricePerPass * ticketCount;

  const navigateTo = useCallback((nextView: AppView) => {
    const current = viewRef.current;
    if (nextView === 'split' && (current === 'home' || current === 'concert')) {
      setSplitBackTarget(current);
    } else if (nextView === 'split' && current === 'pass') {
      setSplitBackTarget((prev) =>
        prev === 'concert' ? 'concert' : 'home'
      );
    }
    if (nextView === 'pass' && (current === 'home' || current === 'split')) {
      setPassBackTarget(current);
    }
    if (nextView === 'split') {
      if (!hasActiveHoldRef.current) {
        setCountdownSeconds(15 * 60);
      }
      hasActiveHoldRef.current = true;
      setHasActiveHold(true);
    }
    if (current !== nextView && typeof window !== 'undefined') {
      window.history.pushState({ view: nextView }, '', `#${nextView}`);
    }
    viewRef.current = nextView;
    setView(nextView);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  // Sync browser back/forward history
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialView = getViewFromHash();
    window.history.replaceState({ view: initialView }, '', `#${initialView}`);

    const handlePopState = (event: PopStateEvent) => {
      const stateView = event.state?.view as AppView | undefined;
      const resolved =
        stateView && VALID_VIEWS.includes(stateView)
          ? stateView
          : getViewFromHash();
      setIsAddFriendOpen(false);
      setIsCityPickerOpen(false);
      if (resolved === 'split' && !hasActiveHoldRef.current) {
        setCountdownSeconds(15 * 60);
        hasActiveHoldRef.current = true;
        setHasActiveHold(true);
      }
      viewRef.current = resolved;
      setView(resolved);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist confirmed/in-progress bookedPass snapshot across page reloads
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (bookedPass) {
        window.localStorage.setItem(
          BOOKED_PASS_STORAGE_KEY,
          JSON.stringify(bookedPass)
        );
      } else {
        window.localStorage.removeItem(BOOKED_PASS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, [bookedPass]);

  const isBookedPassAllPaid = Boolean(
    bookedPass && bookedPass.members.every((m) => m.isSelf || m.paid)
  );

  // Live hold timer ticking while a squad hold is active or booked pass still awaits friend shares
  useEffect(() => {
    const needsCountdown =
      hasActiveHold || (bookedPass !== null && !isBookedPassAllPaid);
    if (!needsCountdown) return;
    const timer = window.setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasActiveHold, bookedPass, isBookedPassAllPaid]);

  // Compute current share map for every member
  const shares = useMemo(() => {
    const map: Record<string, number> = {};
    if (splitMode === 'equal' || members.length <= 1) {
      const equalList = computeEqualShares(totalAmount, members.length);
      members.forEach((member, idx) => {
        map[member.id] = equalList[idx] ?? 0;
      });
    } else {
      const equalFallback = computeEqualShares(totalAmount, members.length);
      members.forEach((member, idx) => {
        map[member.id] =
          typeof member.customAmount === 'number'
            ? member.customAmount
            : (equalFallback[idx] ?? 0);
      });
    }
    return map;
  }, [members, splitMode, totalAmount]);

  const resetSplitDraftState = (nextEventId?: string, nextTierId?: string) => {
    if (nextEventId) {
      setSelectedEventId(nextEventId);
    }
    if (nextTierId) {
      setSelectedTierId(nextTierId);
    } else {
      const ev =
        CONCERT_CATALOG.find((e) => e.id === (nextEventId ?? selectedEventId)) ??
        selectedEvent;
      setSelectedTierId(ev.tiers[0].id);
    }
    setTicketCount(4);
    hasActiveHoldRef.current = false;
    setHasActiveHold(false);
    setHasBookedPass(false);
    setSplitMode('equal');
    setSelectedUpi('GPay');
    setUseCustomUpi(false);
    setCustomUpiId('');
    setRemovedMember(null);
    setCountdownSeconds(15 * 60);
    setMembers(
      INITIAL_SQUAD_MEMBERS.map((m) => ({
        ...m,
        paid: false,
        customAmount: undefined,
      }))
    );
  };

  const resetEventBookingState = (nextEventId: string, nextTierId: string) => {
    resetSplitDraftState(nextEventId, nextTierId);
  };

  const handleDismissHold = () => {
    hasActiveHoldRef.current = false;
    setHasActiveHold(false);
    if (selectedCityId !== 'all' && selectedEvent.cityId !== selectedCityId) {
      const cityTop =
        CONCERT_CATALOG.find((e) => e.cityId === selectedCityId && e.featured) ??
        CONCERT_CATALOG.find((e) => e.cityId === selectedCityId);
      if (cityTop) {
        resetEventBookingState(cityTop.id, cityTop.tiers[0].id);
      }
    }
  };

  const handleSelectCity = (cityId: string) => {
    setSelectedCityId(cityId);
    try {
      window.localStorage.setItem(CITY_STORAGE_KEY, cityId);
    } catch {
      // Ignore storage access restrictions
    }
    if (!hasActiveHold && !hasBookedPass && cityId !== 'all') {
      const nextCityTop =
        CONCERT_CATALOG.find((e) => e.cityId === cityId && e.featured) ??
        CONCERT_CATALOG.find((e) => e.cityId === cityId);
      if (nextCityTop && nextCityTop.id !== selectedEventId) {
        resetEventBookingState(nextCityTop.id, nextCityTop.tiers[0].id);
      }
    }
  };

  const handleSelectEvent = (eventId: string) => {
    const nextEvent =
      CONCERT_CATALOG.find((e) => e.id === eventId) ?? CONCERT_CATALOG[0];
    if (nextEvent.id !== selectedEventId) {
      resetEventBookingState(nextEvent.id, nextEvent.tiers[0].id);
    }
    navigateTo('concert');
  };

  const handleQuickSplitEvent = (eventId: string) => {
    const nextEvent =
      CONCERT_CATALOG.find((e) => e.id === eventId) ?? CONCERT_CATALOG[0];
    if (nextEvent.id !== selectedEventId) {
      resetEventBookingState(nextEvent.id, nextEvent.tiers[0].id);
    }
    navigateTo('split');
  };

  const invalidateProvisionalPass = () => {
    setHasBookedPass(false);
    setBookedPass(null);
  };

  const handleChangeSplitMode = (mode: SplitMode) => {
    if (mode === 'custom' && splitMode === 'equal') {
      const equalList = computeEqualShares(totalAmount, members.length);
      setMembers((prev) =>
        prev.map((m, idx) => ({
          ...m,
          customAmount: equalList[idx] ?? 0,
        }))
      );
    }
    invalidateProvisionalPass();
    setSplitMode(mode);
  };

  const handleChangeCustomAmount = (id: string, amount: number) => {
    invalidateProvisionalPass();
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, customAmount: amount } : m))
    );
  };

  const handleAddFriend = (newFriend: Omit<SquadMember, 'id' | 'paid'>) => {
    const id = `member-${Date.now()}`;
    invalidateProvisionalPass();
    setMembers((prev) => [
      ...prev,
      {
        ...newFriend,
        id,
        paid: false,
        customAmount: splitMode === 'custom' ? 0 : undefined,
      },
    ]);
    setRemovedMember(null);
  };

  const handleRemoveMember = (id: string) => {
    const target = members.find((m) => m.id === id);
    if (!target || target.isSelf) return;
    invalidateProvisionalPass();
    setRemovedMember(target);
    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (next.length <= 1) {
        setSplitMode('equal');
      }
      return next;
    });
  };

  const handleUndoRemove = () => {
    if (!removedMember) return;
    invalidateProvisionalPass();
    setMembers((prev) => [...prev, removedMember]);
    setRemovedMember(null);
  };

  const handleToggleFriendPaid = (id: string) => {
    if (!bookedPass) return;
    const nextMembers = bookedPass.members.map((m) =>
      m.id === id ? { ...m, paid: !m.paid } : m
    );
    const nextAllPaid = nextMembers.every((m) => m.isSelf || m.paid);
    setBookedPass({ ...bookedPass, members: nextMembers });

    if (nextAllPaid) {
      // Booking is finished once every squad member has paid -> reset Split Pay draft
      resetSplitDraftState();
    } else if (hasBookedPass) {
      setMembers(nextMembers);
    }
  };

  const bookingRef = `THLM-${selectedEvent.city
    .slice(0, 3)
    .toUpperCase()}-${ticketCount}X-${selectedTier.id.slice(0, 3).toUpperCase()}`;

  const currentPaymentLabel = useCustomUpi
    ? customUpiId.trim() || 'UPI ID'
    : selectedUpi;

  const homeShowsConfirmedPass =
    hasBookedPass || (Boolean(bookedPass) && !hasActiveHold);
  const bookedPassEvent = bookedPass
    ? (CONCERT_CATALOG.find((e) => e.id === bookedPass.eventId) ?? selectedEvent)
    : selectedEvent;
  const bookedPassTier = bookedPass
    ? (bookedPassEvent.tiers.find((t) => t.id === bookedPass.tierId) ??
      bookedPassEvent.tiers[0])
    : selectedTier;

  return (
    <>
      {view === 'home' && (
        <HomeDiscoveryView
          events={CONCERT_CATALOG}
          cities={CITIES}
          selectedCityId={selectedCityId}
          activeEvent={homeShowsConfirmedPass && bookedPass ? bookedPassEvent : selectedEvent}
          activeTier={homeShowsConfirmedPass && bookedPass ? bookedPassTier : selectedTier}
          ticketCount={homeShowsConfirmedPass && bookedPass ? bookedPass.ticketCount : ticketCount}
          squadCount={homeShowsConfirmedPass && bookedPass ? bookedPass.members.length : members.length}
          countdownSeconds={countdownSeconds}
          hasActiveHold={hasActiveHold}
          hasBookedPass={homeShowsConfirmedPass}
          isDark={isDark}
          onOpenCityPicker={() => setIsCityPickerOpen(true)}
          onSelectEvent={handleSelectEvent}
          onQuickSplitEvent={handleQuickSplitEvent}
          onQuickResumeSplit={() =>
            navigateTo(homeShowsConfirmedPass ? 'pass' : 'split')
          }
          onDismissHold={handleDismissHold}
          onNavigate={navigateTo}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
      )}

      {view === 'concert' && (
        <ConcertDetailView
          event={selectedEvent}
          tiers={selectedEvent.tiers}
          selectedTierId={selectedTier.id}
          ticketCount={ticketCount}
          squadCount={members.length}
          onBackToHome={() => navigateTo('home')}
          onSelectTier={(tierId) => {
            setSelectedTierId(tierId);
            setHasBookedPass(false);
            setSplitMode('equal');
            setRemovedMember((prev) =>
              prev ? { ...prev, paid: false, customAmount: undefined } : null
            );
            setMembers((prev) =>
              prev.map((m) => ({ ...m, paid: false, customAmount: undefined }))
            );
          }}
          onChangeTicketCount={(count) => {
            setTicketCount(count);
            setHasBookedPass(false);
            setSplitMode('equal');
            setRemovedMember((prev) =>
              prev ? { ...prev, paid: false, customAmount: undefined } : null
            );
            setMembers((prev) =>
              prev.map((m) => ({ ...m, paid: false, customAmount: undefined }))
            );
          }}
          onContinueToSplit={() => navigateTo('split')}
        />
      )}

      {view === 'split' && (
        <SplitSquadView
          event={selectedEvent}
          selectedTier={selectedTier}
          ticketCount={ticketCount}
          members={members}
          shares={shares}
          splitMode={splitMode}
          selectedUpi={selectedUpi}
          customUpiId={customUpiId}
          useCustomUpi={useCustomUpi}
          countdownSeconds={countdownSeconds}
          hasBookedPass={hasBookedPass}
          paidMethodLabel={confirmedPaymentLabel}
          removedMember={removedMember}
          backTarget={splitBackTarget}
          onBack={() => navigateTo(splitBackTarget)}
          onGoToConcert={() => navigateTo('concert')}
          onGoToHome={() => navigateTo('home')}
          onGoToPass={() => navigateTo('pass')}
          onOpenAddFriend={() => setIsAddFriendOpen(true)}
          onRemoveMember={handleRemoveMember}
          onUndoRemove={handleUndoRemove}
          onChangeSplitMode={handleChangeSplitMode}
          onChangeCustomAmount={handleChangeCustomAmount}
          onSelectUpi={setSelectedUpi}
          onToggleCustomUpi={setUseCustomUpi}
          onChangeCustomUpiId={setCustomUpiId}
          onResetTimer={() => setCountdownSeconds(15 * 60)}
          onConfirmPay={() => {
            const snapshotMembers = members.map((m) => ({ ...m }));
            const allSettled = snapshotMembers.every((m) => m.isSelf || m.paid);
            setBookedPass({
              eventId: selectedEvent.id,
              tierId: selectedTier.id,
              ticketCount,
              members: snapshotMembers,
              shares: { ...shares },
              splitMode,
              selectedUpi,
              paidMethodLabel: currentPaymentLabel,
              bookingRef,
            });
            setConfirmedPaymentLabel(currentPaymentLabel);
            if (allSettled) {
              // Single-member or pre-settled booking finishes immediately -> reset Split Pay
              resetSplitDraftState();
            } else {
              setHasBookedPass(true);
            }
            navigateTo('pass');
          }}
        />
      )}

      {view === 'pass' && (
        <BookedQrPassView
          event={bookedPass ? bookedPassEvent : selectedEvent}
          selectedTier={bookedPass ? bookedPassTier : selectedTier}
          ticketCount={bookedPass ? bookedPass.ticketCount : ticketCount}
          members={bookedPass ? bookedPass.members : members}
          shares={bookedPass ? bookedPass.shares : shares}
          paidMethodLabel={
            bookedPass ? bookedPass.paidMethodLabel : confirmedPaymentLabel
          }
          selectedUpi={bookedPass ? bookedPass.selectedUpi : selectedUpi}
          bookingRef={bookedPass ? bookedPass.bookingRef : bookingRef}
          countdownSeconds={countdownSeconds}
          hasActiveHold={hasActiveHold}
          hasBookedPass={bookedPass !== null}
          onToggleFriendPaid={handleToggleFriendPaid}
          onBack={() => navigateTo(passBackTarget)}
          onBackToSplit={() => {
            if (bookedPass && !hasBookedPass) {
              setSelectedEventId(bookedPass.eventId);
              setSelectedTierId(bookedPass.tierId);
              setTicketCount(bookedPass.ticketCount);
              setMembers(bookedPass.members);
              setSplitMode(bookedPass.splitMode);
              setSelectedUpi(bookedPass.selectedUpi);
              setConfirmedPaymentLabel(bookedPass.paidMethodLabel);
              setHasBookedPass(true);
            }
            navigateTo('split');
          }}
          onNavigate={navigateTo}
        />
      )}

      <AddFriendSheet
        isOpen={isAddFriendOpen}
        existingHandles={members.map((m) => m.handle)}
        quickContacts={QUICK_CONTACTS}
        onClose={() => setIsAddFriendOpen(false)}
        onAddFriend={handleAddFriend}
      />

      <CityPickerSheet
        isOpen={isCityPickerOpen}
        cities={CITIES}
        events={CONCERT_CATALOG}
        selectedCityId={selectedCityId}
        onSelectCity={handleSelectCity}
        onClose={() => setIsCityPickerOpen(false)}
      />
    </>
  );
}
