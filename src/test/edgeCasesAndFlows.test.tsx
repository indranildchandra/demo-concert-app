import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';

function BrokenChild(): never {
  throw new Error('Boom');
}

describe('THALAM exhaustive edge cases & multi-flow regression suite', () => {
  it('supports search, genre tabs, empty-state recovery, and wordmark filter reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Search for non-existent query -> shows empty state with recovery actions
    const searchInput = screen.getByLabelText('Search gigs');
    await user.type(searchInput, 'metallica-xyz');
    expect(screen.getByText(/No gigs match “metallica-xyz” in Kochi/i)).toBeInTheDocument();

    // Switch City button inside empty state opens CityPickerSheet
    await user.click(screen.getByRole('button', { name: 'Switch City' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Search inside CityPickerSheet by state and tagline, then clear and Escape
    const citySearch = screen.getByLabelText('Search cities');
    await user.type(citySearch, 'Rajasthan');
    expect(within(screen.getByRole('dialog')).getByText('Jaipur')).toBeInTheDocument();
    expect(within(screen.getByRole('dialog')).queryByText('Kochi')).not.toBeInTheDocument();

    await user.clear(citySearch);
    await user.type(citySearch, 'unknown-place');
    expect(screen.getByText(/No cities match “unknown-place”/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // "Show All in Kochi" resets search & genre filters
    await user.click(screen.getByRole('button', { name: /Show All in Kochi/i }));
    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();

    // Apply genre filter, then click THALAM wordmark -> resets back to All Gigs hero
    await user.click(screen.getByRole('tab', { name: 'Indie & Folk' }));
    expect(
      screen.queryByRole('heading', { name: /Hanumankind · Kochi Pit/i }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'THALAM' }));
    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();
  });

  it('handles missing browser geolocation gracefully without crashing', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    await user.click(screen.getByRole('button', { name: /Use my current location/i }));
    expect(
      screen.getByText(/Location detection is unavailable in this browser/i),
    ).toBeInTheDocument();
  });

  it('navigates into a non-featured grid gig with its own pass tiers and enforces 1..8 quantity bounds', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Click secondary card in Kochi grid
    await user.click(screen.getByRole('button', { name: /Thaikkudam Bridge · Harbour Live/i }));
    expect(
      await screen.findByRole('heading', { name: /Thaikkudam Bridge · Harbour Live/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Squad Lawn Standing')).toBeInTheDocument();
    expect(screen.getByText('Stagefront Pit')).toBeInTheDocument();

    const decreaseBtn = screen.getByRole('button', { name: 'Decrease pass count' });
    const increaseBtn = screen.getByRole('button', { name: 'Increase pass count' });

    // Decrease from 4 down to 1 -> button disables at 1
    await user.click(decreaseBtn);
    await user.click(decreaseBtn);
    await user.click(decreaseBtn);
    expect(decreaseBtn).toBeDisabled();
    expect(screen.getAllByText('₹599').length).toBeGreaterThanOrEqual(2);

    // Increase up to 8 -> button disables at 8
    for (let i = 0; i < 7; i++) {
      await user.click(increaseBtn);
    }
    expect(increaseBtn).toBeDisabled();
    // 8 x ₹599 = ₹4,792
    expect(screen.getAllByText('₹4,792').length).toBeGreaterThanOrEqual(1);
  });

  it('handles AddFriendSheet validation (short name, spaced handle, Escape close, custom split zero-init)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    await user.click(await screen.findByRole('button', { name: 'Custom amounts' }));

    // Self row reserves the same 44px trailing slot as friend remove buttons so inputs align uniformly
    const selfInput = screen.getByLabelText(/Custom share for Diya \(You\)/i);
    const selfTrailingGroup = selfInput.closest('label')?.parentElement as HTMLElement;
    const spacer = selfTrailingGroup.querySelector('[data-align-spacer="true"]');
    expect(spacer).toBeInTheDocument();
    expect(spacer?.className).toContain('w-[44px]');

    await user.click(screen.getByRole('button', { name: 'Add friend' }));

    // Too-short name
    await user.type(screen.getByLabelText(/Friend’s Name/i), 'A');
    await user.type(screen.getByLabelText(/UPI Handle/i), 'a@upi');
    await user.click(screen.getByRole('button', { name: 'Add to Squad Split' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/2–40 characters/i);

    // Invalid handle with spaces
    await user.clear(screen.getByLabelText(/Friend’s Name/i));
    await user.type(screen.getByLabelText(/Friend’s Name/i), 'Vikram Shenoy');
    await user.clear(screen.getByLabelText(/UPI Handle/i));
    await user.type(screen.getByLabelText(/UPI Handle/i), 'vikram dev');
    await user.click(screen.getByRole('button', { name: 'Add to Squad Split' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/without spaces/i);

    // Valid UPI handle preserves @ without doubling it and initializes custom amount to 0
    await user.clear(screen.getByLabelText(/UPI Handle/i));
    await user.type(screen.getByLabelText(/UPI Handle/i), 'vikram@okaxis');
    await user.click(screen.getByRole('button', { name: 'Add to Squad Split' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Your Squad (5)')).toBeInTheDocument();
    expect(screen.getByText('vikram@okaxis')).toBeInTheDocument();
    expect(screen.queryByText(/· UPI link/i)).not.toBeInTheDocument();
    expect(
      (screen.getByLabelText('Custom share for Vikram Shenoy') as HTMLInputElement).value,
    ).toBe('');

    // Reopen AddFriendSheet and press Escape
    await user.click(screen.getByRole('button', { name: 'Add friend' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('preserves a confirmed pass when browsing another city, resets when picking a new gig, and supports share/copy/toggle on QR pass', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });

    render(<App />);

    // Book Kochi passes via PhonePe
    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    await user.click(await screen.findByRole('button', { name: 'PhonePe' }));
    const payButtons = screen.getAllByRole('button', {
      name: /Pay ₹449 & Send Links/i,
    });
    await user.click(payButtons[0]);
    // Double-click guard: button is disabled while payment is opening
    expect(payButtons[0]).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(await screen.findByText('Paid via PhonePe')).toBeInTheDocument();

    // Test Copy Link & WhatsApp fallback copy on Booked QR Pass
    await user.click(screen.getAllByRole('button', { name: 'Copy Link' })[0]);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Copied')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'WhatsApp' })[0]);
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Copied Msg')).toBeInTheDocument();

    // Toggle Mark Paid then Mark Pending reverts status cleanly
    await user.click(screen.getAllByRole('button', { name: 'Mark Paid' })[0]);
    expect(screen.getByText(/2 of 4 shares settled/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mark Pending' }));
    expect(screen.getByText(/1 of 4 shares settled/i)).toBeInTheDocument();

    // Return to Discover & switch city to Jaipur -> confirmed Kochi pass remains accessible!
    await user.click(screen.getByRole('button', { name: 'Discover More Gigs' }));
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Jaipur/i }));
    expect(screen.getByText(/Pass Confirmed · Squad Links Active/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View Active Pass' })).toBeInTheDocument();

    // Picking a Jaipur concert resets the prior Kochi pass state for a fresh Jaipur booking
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);
    await user.click(screen.getByRole('button', { name: /All Jaipur Gigs/i }));
    expect(screen.getByText(/Squad Hold Active · 15:00 remaining/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Seedhe Maut · Pink City Pit/i }),
    ).toBeInTheDocument();
  });

  it('keeps back-navigation consistent across Home -> Pass -> Split and handles broken image fallbacks', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Image fallback on Home hero does not throw
    const heroImg = screen.getByAltText(/Hanumankind performing live in Kochi/i);
    fireEvent.error(heroImg);
    expect(screen.queryByAltText(/Hanumankind performing live in Kochi/i)).not.toBeInTheDocument();

    // Home -> Split Pay tab -> Back arrow returns to Home (not Concert)
    await user.click(screen.getAllByRole('button', { name: 'Split Pay' })[0]);
    await user.click(screen.getByRole('button', { name: /Back to gig discovery/i }));
    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();

    // Edit Squad from Pass returns cleanly and invalidates booked state on member removal
    await user.click(screen.getByRole('button', { name: /Resume Squad Split/i }));
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fakeUser = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await fakeUser.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(await screen.findByText('THLM-KOC-4X-SQU')).toBeInTheDocument();

    await fakeUser.click(screen.getByRole('button', { name: 'Edit Squad' }));
    await fakeUser.click(screen.getByRole('button', { name: 'Remove Rohan Menon' }));
    // Navigating to Home shows active hold (3 in squad), NOT confirmed pass
    await fakeUser.click(screen.getByRole('button', { name: /All Kochi Gigs/i }));
    expect(screen.getByText(/Squad Hold Active/i)).toBeInTheDocument();
    expect(screen.getByText(/\(3 in squad\)/i)).toBeInTheDocument();
  });

  it('does not tick countdown timer before a hold is started', () => {
    vi.useFakeTimers();
    render(<App />);

    // Advance 10 minutes on default Home screen with no active hold
    act(() => {
      vi.advanceTimersByTime(600 * 1000);
    });

    // Still no hold banner appears
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();
  });

  it('starts hold timer at 15:00 on direct #split deep link (ISSUE-04)', () => {
    window.location.hash = '#split';
    render(<App />);

    expect(screen.getByText('15:00')).toBeInTheDocument();
  });

  it('warns when pass count and squad size differ (ISSUE-03)', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Select 5 passes on Concert Detail while squad has 4 members
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await user.click(screen.getByRole('button', { name: 'Increase pass count' }));
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);

    expect(screen.getByRole('status')).toHaveTextContent(
      /5 passes for 4 people: 1 pass is unassigned/i,
    );
    expect(screen.getByRole('status').firstElementChild?.className).toContain('min-w-[240px]');
    expect(screen.getByRole('button', { name: 'Adjust passes' })).toBeInTheDocument();

    // Add 2 friends so squad (6) > passes (5)
    await user.click(screen.getAllByRole('button', { name: 'Add friend' })[0]);
    await user.click(screen.getByRole('button', { name: /Kiran Dev/i }));
    await user.click(screen.getAllByRole('button', { name: 'Add friend' })[0]);
    await user.click(screen.getByRole('button', { name: /Neha Thomas/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      /5 passes for 6 people: add passes or remove a member so everyone has a ticket/i,
    );
  });

  it('prevents paying twice when pressing browser back after confirming a pass (ISSUE-02)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();

    // Press browser back -> lands on #split in paid state, not active Pay CTA
    act(() => {
      window.location.hash = '#split';
      fireEvent(window, new PopStateEvent('popstate', { state: { view: 'split' } }));
    });

    expect(screen.getByText('Paid')).toBeInTheDocument();
    expect(screen.getByText(/Paid ₹449 via GPay/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Pay ₹449 & Send Links/i }),
    ).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'View Booked QR Pass' })[0]);
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
  });

  it('enforces non-overlapping wrapping rows, modal scroll bounds, and z-index layering across screens', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    // Home header (z-20) and main scroll clearance stay clear of mobile bottom nav (z-30) and CityPickerSheet modal (z-50)
    const header = document.querySelector('header');
    expect(header?.className).toContain('z-20');
    expect(document.querySelector('main')?.className).toContain(
      'pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]',
    );

    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    const cityDialog = screen.getByRole('dialog');
    expect(cityDialog.className).toContain('z-50');
    expect(cityDialog.className).toContain('overscroll-none');
    expect(cityDialog.className).toContain('touch-none');
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    const cityScrollArea = within(cityDialog)
      .getByText('Popular Circuit Cities')
      .closest('.overflow-y-auto') as HTMLElement;
    expect(cityScrollArea.className).toContain('overscroll-contain');
    expect(cityScrollArea.className).toContain('touch-pan-y');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');

    // Enter split -> main clears sticky footer and AddFriendSheet panel supports vertical scroll while locking background
    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    expect(document.querySelector('main')?.className).toContain(
      'pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))]',
    );
    await user.click(screen.getByRole('button', { name: 'Add friend' }));
    const addDialog = screen.getByRole('dialog');
    expect(addDialog.className).toContain('overscroll-none');
    expect(addDialog.className).toContain('touch-none');
    const sheetPanel = addDialog.firstElementChild as HTMLElement;
    expect(sheetPanel.className).toContain('overflow-y-auto');
    expect(sheetPanel.className).toContain('overscroll-contain');
    expect(sheetPanel.className).toContain('touch-pan-y');
    expect(sheetPanel.className).toContain('max-h-[88vh]');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('');

    // Complete booking -> settlement rows use flex-wrap and untruncated member names (ISSUE-01 & ISSUE-06)
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    const arjunLabel = screen.getByText('Arjun Nair');
    expect(arjunLabel.className).not.toContain('truncate');
    const rowCard = arjunLabel.closest('div.rounded-\\[14px\\]') as HTMLElement;
    expect(rowCard.className).toContain('flex-wrap');
    const copyBtn = screen.getAllByRole('button', { name: 'Copy Link' })[0];
    expect((copyBtn.parentElement as HTMLElement).className).toContain('flex-wrap');
    expect((copyBtn.parentElement as HTMLElement).className).not.toContain('shrink-0');

    // QR pass card title wraps instead of truncating at tablet width (ISSUE-08)
    const qrPassHeading = screen.getByRole('heading', {
      name: /Hanumankind · Kochi Pit/i,
    });
    expect(qrPassHeading.className).toContain('line-clamp-2');
    expect(qrPassHeading.className).not.toContain('truncate');
  });

  it('locks background scroll in modals, aligns custom-split rows, limits theme switch to Home, and locks settled squad edits', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    // 1. Background scroll lock on CityPickerSheet (Escape + backdrop click restore scroll)
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    await user.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');

    // 2. Theme toggle exists on Home, absent on Concert Detail, Split with Squad, and Booked QR Pass
    expect(
      screen.getAllByRole('button', { name: /Switch to dark mode/i }).length,
    ).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    expect(
      screen.queryByRole('button', { name: /Switch to (dark|light)/i }),
    ).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);
    expect(
      screen.queryByRole('button', { name: /Switch to (dark|light)/i }),
    ).not.toBeInTheDocument();

    // 3. Custom amounts row alignment: self row matches 44px trailing slot of friend remove buttons
    await user.click(screen.getByRole('button', { name: 'Custom amounts' }));
    const selfInput = screen.getByLabelText(/Custom share for Diya \(You\)/i);
    const selfTrailing = selfInput.closest('label')?.parentElement as HTMLElement;
    const spacer = selfTrailing.querySelector('[data-align-spacer="true"]');
    expect(spacer).toBeInTheDocument();
    expect(spacer?.className).toContain('w-[44px]');
    expect(spacer?.className).toContain('-mr-2');

    // Removing all friends removes the trailing spacer too
    await user.click(screen.getByRole('button', { name: 'Remove Arjun Nair' }));
    await user.click(screen.getByRole('button', { name: 'Remove Meera Varma' }));
    await user.click(screen.getByRole('button', { name: 'Remove Rohan Menon' }));
    expect(document.querySelector('[data-align-spacer="true"]')).not.toBeInTheDocument();

    // Restore 2-person squad for settlement check
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await user.click(screen.getByRole('button', { name: 'Equal split' }));
    await user.click(screen.getAllByRole('button', { name: /Pay ₹898 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    // Partially paid -> shows "Edit Squad" (never "Edit Squad or UPI App") and no theme switch
    expect(
      screen.queryByRole('button', { name: /Switch to (dark|light)/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Squad' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /UPI App/i })).not.toBeInTheDocument();

    // 4. All members marked paid -> hides Edit Squad and locks Split Pay to read-only All Paid view
    await user.click(screen.getByRole('button', { name: 'Mark Paid' }));
    expect(screen.getByText('2/2 Paid')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Squad/i })).not.toBeInTheDocument();

    // Reverting friend to pending restores Edit Squad if needed
    await user.click(screen.getByRole('button', { name: 'Mark Pending' }));
    expect(screen.getByRole('button', { name: 'Edit Squad' })).toBeInTheDocument();

    // Mark paid again -> booking finishes and Split Pay resets cleanly (4 default members, Equal split, Pay CTA)
    await user.click(screen.getByRole('button', { name: 'Mark Paid' }));
    await user.click(screen.getAllByRole('button', { name: 'Split Pay' })[0]);
    expect(screen.getByText('Your Squad (4)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add friend' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Change tier or pass count/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0],
    ).toBeInTheDocument();

    // Confirmed QR pass remains accessible in My Passes
    await user.click(screen.getByRole('button', { name: /All Kochi Gigs/i }));
    await user.click(screen.getAllByRole('button', { name: 'My Passes' })[0]);
    expect(screen.getByText('Squad Passes Confirmed')).toBeInTheDocument();
    expect(screen.getByText('2/2 Paid')).toBeInTheDocument();
  });

  it('resets Split Pay immediately when a 1-member solo booking completes and restarts hold timer on popstate back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    // Customize tier, pass count, UPI method, and reduce squad to solo (1 member)
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await user.click(screen.getByRole('button', { name: /Frontline Pit/i }));
    await user.click(screen.getByRole('button', { name: 'Decrease pass count' }));
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);

    await user.click(screen.getByRole('button', { name: 'Remove Arjun Nair' }));
    await user.click(screen.getByRole('button', { name: 'Remove Meera Varma' }));
    await user.click(screen.getByRole('button', { name: 'Remove Rohan Menon' }));
    await user.click(screen.getByRole('button', { name: 'Paytm' }));

    // Pay solo (3x ₹699 = ₹2,097) -> solo CTA says Lock Pass, not Send Links
    expect(screen.queryByRole('button', { name: /Send Links/i })).not.toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Pay ₹2,097 & Lock Pass/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.getByText('Squad Passes Confirmed')).toBeInTheDocument();
    expect(screen.getByText('1/1 Paid')).toBeInTheDocument();
    expect(screen.getByText('Paid via Paytm')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Squad/i })).not.toBeInTheDocument();

    // Browser back to #split gets the freshly reset Split Pay (4 members, default ₹449 tier, 15:00 ticking hold)
    act(() => {
      window.location.hash = '#split';
      fireEvent(window, new PopStateEvent('popstate', { state: { view: 'split' } }));
    });
    expect(screen.getByText('Your Squad (4)')).toBeInTheDocument();
    expect(screen.getByText('15:00')).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0],
    ).toBeInTheDocument();

    // Verify timer actively ticks after popstate back
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText('14:55')).toBeInTheDocument();
  });

  it('persists bookedPass to localStorage across page reloads and ignores corrupt storage (ISSUE-05)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const firstRender = render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    await user.click(screen.getByRole('button', { name: 'PhonePe' }));
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
    expect(window.localStorage.getItem('thalam_booked_pass')).toBeTruthy();

    // Unmount and simulate full page reload directly on #pass
    firstRender.unmount();
    window.location.hash = '#pass';
    const reloaded = render(<App />);
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
    expect(screen.getByText('Paid via PhonePe')).toBeInTheDocument();

    // Corrupt localStorage fails closed without crashing
    reloaded.unmount();
    window.localStorage.removeItem('thalam_hold_expires_at');
    window.localStorage.setItem('thalam_booked_pass', '{bad-json');
    window.location.hash = '#pass';
    render(<App />);
    expect(screen.getByText('No Squad Passes Yet')).toBeInTheDocument();
  });

  it('shows accurate checkout copy for custom split and solo mode, preserves booked pass during edits, and restores custom UPI ID', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    await user.click(screen.getByRole('button', { name: 'Custom amounts' }));
    expect(screen.getAllByText('Your custom share').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Your 1/4 share')).not.toBeInTheDocument();

    // Pay with a custom UPI ID
    await user.click(screen.getByRole('button', { name: /Or enter another UPI ID/i }));
    await user.type(screen.getByLabelText('Enter custom UPI ID'), 'diya@okhdfcbank');
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('Paid via diya@okhdfcbank')).toBeInTheDocument();

    // Demo share links use non-live example domain
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    await user.click(screen.getAllByRole('button', { name: 'Copy Link' })[0]);
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('https://thalam.example/pay/'));

    // Reopen Edit Squad -> custom UPI ID is preserved; editing does not wipe saved bookedPass from localStorage
    await user.click(screen.getByRole('button', { name: 'Edit Squad' }));
    await user.click(screen.getByRole('button', { name: 'Remove Rohan Menon' }));
    expect(window.localStorage.getItem('thalam_booked_pass')).toBeTruthy();

    // Navigate back to My Passes without re-paying -> prior confirmed pass is still intact
    await user.click(screen.getByRole('button', { name: /All Kochi Gigs/i }));
    await user.click(screen.getAllByRole('button', { name: 'My Passes' })[0]);
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
    expect(screen.getByText('Paid via diya@okhdfcbank')).toBeInTheDocument();

    // Reopening Edit Squad from that pass restores the custom UPI input value
    await user.click(screen.getByRole('button', { name: 'Edit Squad' }));
    await user.click(screen.getByRole('button', { name: 'Equal split' }));
    expect((screen.getByLabelText('Enter custom UPI ID') as HTMLInputElement).value).toBe(
      'diya@okhdfcbank',
    );
  });

  it('persists dark mode, syncs theme-color meta, persists hold timer deadline across reloads, and renders ErrorBoundary fallback', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    let themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.setAttribute('name', 'theme-color');
      themeMeta.setAttribute('content', '#FDF9F5');
      document.head.appendChild(themeMeta);
    }

    const firstRender = render(<App />);

    // Toggle dark mode -> persisted in localStorage and theme-color meta updated
    await user.click(screen.getAllByRole('button', { name: /Switch to dark mode/i })[0]);
    expect(window.localStorage.getItem('thalam_theme')).toBe('dark');
    expect(themeMeta.getAttribute('content')).toBe('#141311');

    // Start squad hold and let 2 minutes pass
    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));
    act(() => {
      vi.advanceTimersByTime(120 * 1000);
    });
    expect(screen.getByText('13:00')).toBeInTheDocument();

    // Full reload on #split preserves dark mode and remaining hold time
    firstRender.unmount();
    window.location.hash = '#split';
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(themeMeta.getAttribute('content')).toBe('#141311');
    expect(screen.getByText('13:00')).toBeInTheDocument();

    // ErrorBoundary shows clean fallback on render error
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload THALAM' })).toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });

  it('restores pending custom UPI ID when reloading directly on #split and blocks checkout on expired hold deadlines', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    // 1. Seed a pending bookedPass with custom UPI ID directly in localStorage and mount on #split
    window.localStorage.setItem(
      'thalam_booked_pass',
      JSON.stringify({
        eventId: 'hanumankind-kochi',
        tierId: 'squad-standing',
        ticketCount: 4,
        members: [
          {
            id: 'm1',
            name: 'Diya (You)',
            initial: 'D',
            handle: '@diya',
            paid: true,
            isSelf: true,
            avatarTone: 'primary',
          },
          {
            id: 'm2',
            name: 'Arjun Nair',
            initial: 'A',
            handle: '@arjun.n',
            paid: false,
            isSelf: false,
            avatarTone: 'secondary',
          },
        ],
        shares: { m1: 898, m2: 898 },
        splitMode: 'equal',
        selectedUpi: 'GPay',
        useCustomUpi: true,
        customUpiId: 'diya@okhdfcbank',
        paidMethodLabel: 'diya@okhdfcbank',
        bookingRef: 'THLM-KOC-4X-SQU',
      }),
    );
    window.location.hash = '#split';
    const pendingRender = render(<App />);

    expect(await screen.findByText('Paid')).toBeInTheDocument();
    expect(screen.getAllByText(/Paid via diya@okhdfcbank/i).length).toBeGreaterThanOrEqual(1);
    // Editing the split reveals the payment method selector with the restored custom UPI ID
    await user.click(screen.getByRole('button', { name: 'Custom amounts' }));
    expect((screen.getByLabelText('Enter custom UPI ID') as HTMLInputElement).value).toBe(
      'diya@okhdfcbank',
    );
    pendingRender.unmount();

    // 2. Seed an expired hold deadline directly in localStorage and mount on #split
    window.localStorage.removeItem('thalam_booked_pass');
    window.localStorage.setItem('thalam_hold_expires_at', String(Date.now() - 10_000));
    window.location.hash = '#split';
    render(<App />);

    expect(await screen.findByRole('button', { name: 'Re-hold' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    expect(screen.getByRole('alert')).toHaveTextContent(/pass hold expired/i);

    // Re-holding restores 15:00 timer and clears expiry alert
    await user.click(screen.getByRole('button', { name: 'Re-hold' }));
    expect(screen.getByText('15:00')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('traps Tab and Shift+Tab inside CityPickerSheet and AddFriendSheet, restores trigger focus, and passes axe-core across screens', async () => {
    const assertNoSeriousA11yViolations = async (root: HTMLElement) => {
      const results = await axe.run(root, {
        rules: {
          'color-contrast': { enabled: false },
        },
      });
      const seriousViolations = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(seriousViolations).toEqual([]);
    };

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Home view axe-core check
    await assertNoSeriousA11yViolations(container);

    // CityPickerSheet: focus enters dialog, Shift+Tab wraps to last button, Tab wraps to first button, Escape restores trigger
    const cityTrigger = screen.getByRole('button', { name: /Selected city Kochi/i });
    cityTrigger.focus();
    await user.click(cityTrigger);
    const cityDialog = screen.getByRole('dialog');
    await assertNoSeriousA11yViolations(container);
    expect(cityDialog.contains(document.activeElement)).toBe(true);

    const cityButtons = within(cityDialog).getAllByRole('button');
    const lastCityButton = cityButtons[cityButtons.length - 1];
    const firstCityButton = cityButtons[0];

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(lastCityButton);

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
    expect(document.activeElement).toBe(firstCityButton);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(cityTrigger);

    // Concert Detail view axe-core check
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await screen.findAllByRole('button', { name: /Continue to Squad Split/i });
    await assertNoSeriousA11yViolations(container);

    // Split with Squad view (custom mode + AddFriendSheet) axe-core and focus-trap check
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);
    await screen.findByRole('button', { name: 'Custom amounts' });
    await user.click(screen.getByRole('button', { name: 'Custom amounts' }));
    await assertNoSeriousA11yViolations(container);

    const addFriendTrigger = screen.getByRole('button', { name: 'Add friend' });
    addFriendTrigger.focus();
    await user.click(addFriendTrigger);
    const addDialog = screen.getByRole('dialog');
    await assertNoSeriousA11yViolations(container);
    expect(addDialog.contains(document.activeElement)).toBe(true);

    const closeAddBtn = within(addDialog).getByRole('button', {
      name: 'Close add friend sheet',
    });
    const submitAddBtn = within(addDialog).getByRole('button', {
      name: 'Add to Squad Split',
    });

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(submitAddBtn);

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
    expect(document.activeElement).toBe(closeAddBtn);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(addFriendTrigger);

    // Booked QR Pass view (pending & settled) axe-core check
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fakeUser = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await fakeUser.click(screen.getByRole('button', { name: 'Equal split' }));
    await fakeUser.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    await screen.findByText('THLM-KOC-4X-SQU');
    await assertNoSeriousA11yViolations(container);

    // Mark remaining 3 friends paid -> verify all-paid QR pass view passes axe-core
    await fakeUser.click(screen.getAllByRole('button', { name: 'Mark Paid' })[0]);
    await fakeUser.click(screen.getAllByRole('button', { name: 'Mark Paid' })[0]);
    await fakeUser.click(screen.getAllByRole('button', { name: 'Mark Paid' })[0]);
    expect(screen.getByText('4/4 Paid')).toBeInTheDocument();
    await assertNoSeriousA11yViolations(container);
  });
});
