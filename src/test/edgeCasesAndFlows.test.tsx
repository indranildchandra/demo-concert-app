import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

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
    expect(
      screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })
    ).toBeInTheDocument();

    // Apply genre filter, then click THALAM wordmark -> resets back to All Gigs hero
    await user.click(screen.getByRole('tab', { name: 'Indie & Folk' }));
    expect(
      screen.queryByRole('heading', { name: /Hanumankind · Kochi Pit/i })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'THALAM' }));
    expect(
      screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })
    ).toBeInTheDocument();
  });

  it('handles missing browser geolocation gracefully without crashing', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    await user.click(
      screen.getByRole('button', { name: /Use my current location/i })
    );
    expect(
      screen.getByText(/Location detection is unavailable in this browser/i)
    ).toBeInTheDocument();
  });

  it('navigates into a non-featured grid gig with its own pass tiers and enforces 1..8 quantity bounds', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Click secondary card in Kochi grid
    await user.click(
      screen.getByRole('button', { name: /Thaikkudam Bridge · Harbour Live/i })
    );
    expect(
      screen.getByRole('heading', { name: /Thaikkudam Bridge · Harbour Live/i })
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
    await user.click(screen.getByRole('button', { name: 'Custom amounts' }));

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
    expect(screen.getByText(/vikram@okaxis · UPI link/i)).toBeInTheDocument();
    expect(
      (screen.getByLabelText('Custom share for Vikram Shenoy') as HTMLInputElement).value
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
    await user.click(screen.getByRole('button', { name: 'PhonePe' }));
    const payButtons = screen.getAllByRole('button', {
      name: /Pay ₹449 & Send Links/i,
    });
    await user.click(payButtons[0]);
    // Double-click guard: button is disabled while payment is opening
    expect(payButtons[0]).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.getByText('Paid via PhonePe')).toBeInTheDocument();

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
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Jaipur/i })
    );
    expect(
      screen.getByText(/Pass Confirmed · Squad Links Active/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View Active Pass' })
    ).toBeInTheDocument();

    // Picking a Jaipur concert resets the prior Kochi pass state for a fresh Jaipur booking
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await user.click(
      screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]
    );
    await user.click(screen.getByRole('button', { name: /All Jaipur Gigs/i }));
    expect(screen.getByText(/Squad Hold Active · 15:00 remaining/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Seedhe Maut · Pink City Pit/i })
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
    await user.click(
      screen.getByRole('button', { name: /Back to gig discovery/i })
    );
    expect(
      screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })
    ).toBeInTheDocument();

    // Edit Squad from Pass returns cleanly and invalidates booked state on member removal
    await user.click(screen.getByRole('button', { name: /Resume Squad Split/i }));
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fakeUser = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await fakeUser.click(
      screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]
    );
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();

    await fakeUser.click(
      screen.getByRole('button', { name: /Edit Squad or UPI App/i })
    );
    await fakeUser.click(
      screen.getByRole('button', { name: 'Remove Rohan Menon' })
    );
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
});
