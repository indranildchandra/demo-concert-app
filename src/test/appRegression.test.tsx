import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('THALAM end-to-end state & navigation regression suite', () => {
  it('defaults to Gig Discovery Home in Kochi with NO active squad hold', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Squad Split/i })).toBeInTheDocument();
  });

  it('switches cities cleanly (e.g. Mysuru) without triggering Squad Hold Active and resets stale filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Apply a genre filter & search first in Kochi
    await user.click(screen.getByRole('tab', { name: 'Electronic' }));
    const searchInput = screen.getByLabelText('Search gigs');
    await user.type(searchInput, 'Tidal');
    expect(screen.getByText(/Tidal Bass · Laterite Warehouse/i)).toBeInTheDocument();

    // Open city picker by tapping the city in the header and select Mysuru
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Mysuru/i }));

    // Mysuru gigs appear immediately (stale filter/search reset), and NO hold banner is triggered
    expect(
      screen.getByRole('heading', { name: /The Raghu Dixit Project · Courtyard/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Brodha V · Heritage Grounds/i)).toBeInTheDocument();
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/shows live/i)).not.toBeInTheDocument();
    expect(window.localStorage.getItem('thalam_selected_city')).toBe('mysuru');
    expect((screen.getByLabelText('Search gigs') as HTMLInputElement).value).toBe('');

    // Switching to All Non-Metro Cities displays shows across multiple cities
    await user.click(screen.getByRole('button', { name: /Selected city Mysuru/i }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: /All Non-Metro Cities/i,
      }),
    );
    expect(screen.getByText(/13 shows/i)).toBeInTheDocument();
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();
  });

  it('falls back to Kochi when localStorage holds an invalid city id', () => {
    window.localStorage.setItem('thalam_selected_city', 'invalid-city-xyz');
    render(<App />);

    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();
  });

  it('handles GPS city detection, permission failure, and ignores stale callbacks after closing modal', async () => {
    const user = userEvent.setup();

    let capturedSuccess: ((pos: GeolocationPosition) => void) | null = null;
    let capturedError: ((err: GeolocationPositionError) => void) | null = null;

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success, error) => {
          capturedSuccess = success;
          capturedError = error;
        }),
      },
    });

    render(<App />);

    // Open City Picker and click GPS -> Jaipur coords
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    await user.click(screen.getByRole('button', { name: /Use my current location/i }));
    expect(capturedSuccess).not.toBeNull();

    act(() => {
      if (!capturedSuccess) throw new Error('Expected geolocation success callback');
      capturedSuccess({
        coords: { latitude: 26.9124, longitude: 75.7873 },
      } as GeolocationPosition);
    });

    expect(
      screen.getByRole('heading', { name: /Seedhe Maut · Pink City Pit/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open again and simulate declined permission
    await user.click(screen.getByRole('button', { name: /Selected city Jaipur/i }));
    await user.click(screen.getByRole('button', { name: /Use my current location/i }));
    expect(capturedError).not.toBeNull();
    act(() => {
      if (!capturedError) throw new Error('Expected geolocation error callback');
      capturedError({ code: 1, message: 'Denied' } as GeolocationPositionError);
    });
    expect(screen.getByText(/Location access was declined/i)).toBeInTheDocument();

    // Start locating, close dialog before GPS resolves, then fire late callback -> city should NOT change
    await user.click(screen.getByRole('button', { name: /Use my current location/i }));
    await user.click(screen.getByRole('button', { name: /Close city selector/i }));
    act(() => {
      if (!capturedSuccess) throw new Error('Expected geolocation success callback');
      capturedSuccess({
        coords: { latitude: 22.7196, longitude: 75.8577 },
      } as GeolocationPosition);
    });
    expect(
      screen.getByRole('heading', { name: /Seedhe Maut · Pink City Pit/i }),
    ).toBeInTheDocument();
  });

  it('shows accurate My Passes empty state when no hold or pass exists', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'My Passes' })[0]);
    expect(
      await screen.findByRole('heading', { name: /No Squad Passes Yet/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/No Active Hold/i)).toBeInTheDocument();
    expect(screen.queryByText(/active squad hold/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Discover Gigs in Kochi/i }));
    expect(screen.getByRole('heading', { name: /Hanumankind · Kochi Pit/i })).toBeInTheDocument();
  });

  it('activates a hold only upon entering split checkout, supports dismissing hold, and syncs city on dismiss', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Select Mysuru and inspect Concert Detail -> still NO active hold on Back
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Mysuru/i }));
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    expect(await screen.findByText(/Mysuru Edition/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Back to gig discovery/i }));
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();

    // Now go into Split checkout -> activates 15:00 hold
    await user.click(screen.getByRole('button', { name: /Pick Passes/i }));
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);
    expect(await screen.findByRole('heading', { name: /Your Squad/i })).toBeInTheDocument();
    expect(screen.getByText('15:00')).toBeInTheDocument();

    // Go back to Home -> Squad Hold Active banner now appears for Mysuru
    await user.click(screen.getByRole('button', { name: /All Mysuru Gigs/i }));
    expect(screen.getByText(/Squad Hold Active · 15:00 remaining/i)).toBeInTheDocument();

    // Switch city to Jaipur while Mysuru hold exists -> banner preserves Mysuru hold until dismissed
    await user.click(screen.getByRole('button', { name: /Selected city Mysuru/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Jaipur/i }));
    expect(screen.getByText(/The Raghu Dixit Project · Courtyard · 4x/i)).toBeInTheDocument();

    // Dismissing the hold while viewing Jaipur clears banner and syncs next quick-split to Jaipur
    await user.click(screen.getByRole('button', { name: 'Release hold' }));
    expect(screen.queryByText(/Squad Hold Active/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Start Squad Split/i }));
    expect(
      screen.getByRole('heading', { name: /Seedhe Maut · Pink City Pit/i }),
    ).toBeInTheDocument();
  });

  it('recalculates custom split cleanly and resets stale custom shares when tier or ticket count changes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));

    // Enter Custom amounts mode
    await user.click(await screen.findByRole('button', { name: 'Custom amounts' }));
    expect(screen.getByText('Balanced')).toBeInTheDocument();

    // Unbalance a share -> Pay should display validation error
    const arjunInput = screen.getByLabelText('Custom share for Arjun Nair');
    await user.clear(arjunInput);
    await user.type(arjunInput, '100');
    expect(screen.getByText(/₹349 left/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    expect(screen.getByRole('alert')).toHaveTextContent(/Adjust custom shares/i);

    // Go back to Concert Detail, change tier & ticket count -> custom mode resets cleanly to Equal split
    await user.click(screen.getByRole('button', { name: /Change tier or pass count/i }));
    await user.click(screen.getByRole('button', { name: /Frontline Pit/i }));
    await user.click(screen.getByRole('button', { name: 'Increase pass count' }));
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);

    // 5 passes @ ₹699 = ₹3,495 split 4 ways -> Diya pays ₹876 (base 873 + remainder 3)
    expect(screen.getByText('₹3,495')).toBeInTheDocument();
    expect(screen.getByText(/Pay Your ₹876 via UPI/i)).toBeInTheDocument();
  });

  it('supports adding/removing squad members, Undo, and single-member fallback', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));

    // Remove Arjun -> Undo restores Arjun
    await user.click(screen.getByRole('button', { name: 'Remove Arjun Nair' }));
    expect(screen.getByText(/Removed Arjun Nair from split/i)).toBeInTheDocument();
    expect(screen.getByText('Your Squad (3)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Your Squad (4)')).toBeInTheDocument();

    // Add friend via quick contact
    await user.click(screen.getByRole('button', { name: 'Add friend' }));
    await user.click(screen.getByRole('button', { name: /Kiran Dev/i }));
    expect(screen.getByText('Your Squad (5)')).toBeInTheDocument();

    // Add duplicate handle via manual form -> error message
    await user.click(screen.getByRole('button', { name: 'Add friend' }));
    await user.type(screen.getByLabelText(/Friend’s Name/i), 'Dup Kiran');
    await user.type(screen.getByLabelText(/UPI Handle/i), 'kiran.upi');
    await user.click(screen.getByRole('button', { name: 'Add to Squad Split' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/already in your squad/i);
    await user.click(screen.getByRole('button', { name: 'Close add friend sheet' }));

    // Remove all 4 friends -> split mode controls hide for solo payer
    await user.click(screen.getByRole('button', { name: 'Remove Arjun Nair' }));
    await user.click(screen.getByRole('button', { name: 'Remove Meera Varma' }));
    await user.click(screen.getByRole('button', { name: 'Remove Rohan Menon' }));
    await user.click(screen.getByRole('button', { name: 'Remove Kiran Dev' }));
    expect(screen.getByText('Your Squad (1)')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Split calculation mode' })).not.toBeInTheDocument();
    expect(screen.getByText(/Pay Your ₹1,796 via UPI/i)).toBeInTheDocument();
  });

  it('validates custom UPI IDs, blocks expired timers with Re-hold, and completes QR Pass settlement', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /Split 4-Way/i }));

    // Custom UPI ID validation
    await user.click(screen.getByRole('button', { name: /Or enter another UPI ID/i }));
    await user.type(screen.getByLabelText('Enter custom UPI ID'), 'bad-upi');
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a valid UPI ID/i);

    await user.clear(screen.getByLabelText('Enter custom UPI ID'));
    await user.type(screen.getByLabelText('Enter custom UPI ID'), 'diya@okicici');

    // Expire countdown timer (15 mins = 900s)
    act(() => {
      vi.advanceTimersByTime(901 * 1000);
    });
    expect(screen.getByRole('button', { name: /Re-hold/i })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    expect(screen.getByRole('alert')).toHaveTextContent(/pass hold expired/i);

    // Re-hold resets timer and allows payment
    await user.click(screen.getByRole('button', { name: /Re-hold/i }));
    expect(screen.getByText('15:00')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0]);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    // Arrived at Booked QR Pass screen
    expect(screen.getByText(/Passes Locked · Links Sent/i)).toBeInTheDocument();
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
    expect(screen.getByText('Paid via diya@okicici')).toBeInTheDocument();
    expect(screen.getByText(/1 of 4 shares settled/i)).toBeInTheDocument();

    // Mark all 3 friends as paid -> Squad Passes Confirmed
    const markPaidButtons = screen.getAllByRole('button', { name: 'Mark Paid' });
    for (const btn of markPaidButtons) {
      await user.click(btn);
    }
    expect(screen.getByText('Squad Passes Confirmed')).toBeInTheDocument();
    expect(screen.getByText('4/4 Paid')).toBeInTheDocument();
    expect(
      screen.getByText(/Demo Gate Pass · Visual preview \(not scannable\)/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Squad/i })).not.toBeInTheDocument();

    // Once booking finishes (4/4 Paid), Split Pay resets cleanly for a new booking
    await user.click(screen.getAllByRole('button', { name: 'Split Pay' })[0]);
    expect(screen.getByText('15:00')).toBeInTheDocument();
    expect(screen.getByText('Your Squad (4)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add friend' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Pay ₹449 & Send Links/i })[0],
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Enter custom UPI ID')).not.toBeInTheDocument();

    // Meanwhile My Passes still keeps the confirmed QR pass intact
    await user.click(screen.getByRole('button', { name: /All Kochi Gigs/i }));
    await user.click(screen.getAllByRole('button', { name: 'My Passes' })[0]);
    expect(screen.getByText('Squad Passes Confirmed')).toBeInTheDocument();
    expect(screen.getByText('4/4 Paid')).toBeInTheDocument();
    expect(screen.getByText('THLM-KOC-4X-SQU')).toBeInTheDocument();
  });

  it('syncs browser popstate history and theme toggle cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Toggle dark mode
    const themeBtn = screen.getAllByRole('button', { name: /Switch to dark mode/i })[0];
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Open City Picker, then trigger browser popstate -> sheet closes and view updates
    await user.click(screen.getByRole('button', { name: /Selected city Kochi/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      window.location.hash = '#concert';
      fireEvent(window, new PopStateEvent('popstate', { state: { view: 'concert' } }));
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/Choose Pass Tier/i)).toBeInTheDocument();

    // Theme toggle is only on Home, never on Split with Squad
    await user.click(screen.getAllByRole('button', { name: /Continue to Squad Split/i })[0]);
    expect(
      screen.queryByRole('button', { name: /Switch to (light|dark)/i }),
    ).not.toBeInTheDocument();
  });
});
