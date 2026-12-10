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
import { HomeDiscoveryView } from './components/HomeDiscoveryView';
import { SplitSquadView } from './components/SplitSquadView';
import { ConcertDetailView } from './components/ConcertDetailView';
import { BookedQrPassView } from './components/BookedQrPassView';
import { AddFriendSheet } from './components/AddFriendSheet';
import { CityPickerSheet } from './components/CityPickerSheet';

const VALID_VIEWS: AppView[] = ['home', 'concert', 'split', 'pass'];
const CITY_STORAGE_KEY = 'thalam_selected_city';

function getViewFromHash(): AppView {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '') as AppView;
  return VALID_VIEWS.includes(raw) ? raw : 'home';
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

  const [selectedEventId, setSelectedEventId] = useState<string>(() => {
    const cityId = getInitialCityId();
    if (cityId !== 'all') {
      const cityMatch = CONCERT_CATALOG.find((e) => e.cityId === cityId);
      if (cityMatch) return cityMatch.id;
    }
    return CONCERT_CATALOG[0].id;
  });

  const selectedEvent =
    CONCERT_CATALOG.find((e) => e.id === selectedEventId) ?? CONCERT_CATALOG[0];

  const [selectedTierId, setSelectedTierId] = useState<string>(
    selectedEvent.tiers[0].id
  );
  const [ticketCount, setTicketCount] = useState<number>(4);
  const [members, setMembers] = useState<SquadMember[]>(INITIAL_SQUAD_MEMBERS);
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [selectedUpi, setSelectedUpi] = useState<UpiAppId>('GPay');
  const [useCustomUpi, setUseCustomUpi] = useState<boolean>(false);
  const [customUpiId, setCustomUpiId] = useState<string>('');
  const [confirmedPaymentLabel, setConfirmedPaymentLabel] = useState<string>('GPay');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(7 * 60 + 45);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState<boolean>(false);
  const [removedMember, setRemovedMember] = useState<SquadMember | null>(null);
  const [hasActiveHold, setHasActiveHold] = useState<boolean>(
    () => getViewFromHash() === 'split'
  );
  const hasActiveHoldRef = useRef<boolean>(hasActiveHold);
  hasActiveHoldRef.current = hasActiveHold;
  const [hasBookedPass, setHasBookedPass] = useState<boolean>(false);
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

  // Live hold timer ticking every second only while a squad hold is active
  useEffect(() => {
    if (!hasActiveHold) return;
    const timer = window.setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasActiveHold]);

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

  const resetEventBookingState = (nextEventId: string, nextTierId: string) => {
    setSelectedEventId(nextEventId);
    setSelectedTierId(nextTierId);
    hasActiveHoldRef.current = false;
    setHasActiveHold(false);
    setHasBookedPass(false);
    setSplitMode('equal');
    setRemovedMember(null);
    setCountdownSeconds(15 * 60);
    setMembers((prev) =>
      prev.map((m) => ({ ...m, paid: false, customAmount: undefined }))
    );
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
    setHasBookedPass(false);
    setSplitMode(mode);
  };

  const handleChangeCustomAmount = (id: string, amount: number) => {
    setHasBookedPass(false);
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, customAmount: amount } : m))
    );
  };

  const handleAddFriend = (newFriend: Omit<SquadMember, 'id' | 'paid'>) => {
    const id = `member-${Date.now()}`;
    setHasBookedPass(false);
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
    setHasBookedPass(false);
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
    setHasBookedPass(false);
    setMembers((prev) => [...prev, removedMember]);
    setRemovedMember(null);
  };

  const handleToggleFriendPaid = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, paid: !m.paid } : m))
    );
  };

  const bookingRef = `THLM-${selectedEvent.city
    .slice(0, 3)
    .toUpperCase()}-${ticketCount}X-${selectedTier.id.slice(0, 3).toUpperCase()}`;

  const currentPaymentLabel = useCustomUpi
    ? customUpiId.trim() || 'UPI ID'
    : selectedUpi;

  return (
    <>
      {view === 'home' && (
        <HomeDiscoveryView
          events={CONCERT_CATALOG}
          cities={CITIES}
          selectedCityId={selectedCityId}
          activeEvent={selectedEvent}
          activeTier={selectedTier}
          ticketCount={ticketCount}
          squadCount={members.length}
          countdownSeconds={countdownSeconds}
          hasActiveHold={hasActiveHold}
          hasBookedPass={hasBookedPass}
          isDark={isDark}
          onOpenCityPicker={() => setIsCityPickerOpen(true)}
          onSelectEvent={handleSelectEvent}
          onQuickSplitEvent={handleQuickSplitEvent}
          onQuickResumeSplit={() =>
            navigateTo(hasBookedPass ? 'pass' : 'split')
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
          isDark={isDark}
          removedMember={removedMember}
          backTarget={splitBackTarget}
          onBack={() => navigateTo(splitBackTarget)}
          onGoToConcert={() => navigateTo('concert')}
          onGoToHome={() => navigateTo('home')}
          onOpenAddFriend={() => setIsAddFriendOpen(true)}
          onRemoveMember={handleRemoveMember}
          onUndoRemove={handleUndoRemove}
          onChangeSplitMode={handleChangeSplitMode}
          onChangeCustomAmount={handleChangeCustomAmount}
          onSelectUpi={setSelectedUpi}
          onToggleCustomUpi={setUseCustomUpi}
          onChangeCustomUpiId={setCustomUpiId}
          onResetTimer={() => setCountdownSeconds(15 * 60)}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onConfirmPay={() => {
            setConfirmedPaymentLabel(currentPaymentLabel);
            setHasBookedPass(true);
            navigateTo('pass');
          }}
        />
      )}

      {view === 'pass' && (
        <BookedQrPassView
          event={selectedEvent}
          selectedTier={selectedTier}
          ticketCount={ticketCount}
          members={members}
          shares={shares}
          paidMethodLabel={confirmedPaymentLabel}
          selectedUpi={selectedUpi}
          bookingRef={bookingRef}
          countdownSeconds={countdownSeconds}
          hasActiveHold={hasActiveHold}
          hasBookedPass={hasBookedPass}
          onToggleFriendPaid={handleToggleFriendPaid}
          onBack={() => navigateTo(passBackTarget)}
          onBackToSplit={() => navigateTo('split')}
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
