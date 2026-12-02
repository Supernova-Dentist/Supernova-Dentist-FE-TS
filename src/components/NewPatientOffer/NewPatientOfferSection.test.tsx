import { getNewPatientOffer, newPatientOfferBookingUrl, newPatientOfferPage } from '@/lib/newPatientOffer';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { NewPatientOfferBanner } from './NewPatientOfferBanner';
import { NewPatientOfferProvider } from './NewPatientOfferProvider';
import { NewPatientOfferSection } from './NewPatientOfferSection';

const landingPage = '/smile-makeover-consultation';

vi.mock('next/navigation', () => ({ usePathname: () => landingPage }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  window.history.replaceState({}, '', '/');
});

it('shows the confirmation and starts the five-second redirect only after a successful save', async () => {
  vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
  vi.stubEnv('NEXT_PUBLIC_SUPERNOVA_BE_URL', 'https://example.test');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ alreadyExists: false }) }));
  const schedule = vi.spyOn(window, 'setTimeout');
  const cancel = vi.spyOn(window, 'clearTimeout');
  render(<NewPatientOfferProvider initialLabel='New patient offer'><NewPatientOfferSection /></NewPatientOfferProvider>);

  expect(schedule).not.toHaveBeenCalledWith(expect.any(Function), 5000);
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Patient' } });
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'patient@example.test' } });
  fireEvent.change(screen.getByLabelText('Mobile or telephone number'), { target: { value: '07700 900123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue to booking' }));

  const confirmation = await screen.findByRole('heading', { name: 'We’ve received your details' });
  expect(confirmation).toHaveFocus();
  expect(screen.getByText('Opening the patient portal in five seconds…')).toBeVisible();
  const bookingLink = screen.getByRole('link', { name: 'Choose an appointment' });
  expect(bookingLink).toHaveAttribute('href', newPatientOfferBookingUrl);
  const timerIndex = schedule.mock.calls.findIndex(([, delay]) => delay === 5000);
  expect(timerIndex).toBeGreaterThanOrEqual(0);

  fireEvent.click(screen.getByRole('button', { name: 'Stay on this page' }));
  expect(cancel).toHaveBeenCalledWith(schedule.mock.results[timerIndex].value);
  expect(screen.queryByText('Opening the patient portal in five seconds…')).not.toBeInTheDocument();
  expect(bookingLink).toHaveFocus();
});

it('files offer enquiries under the new patient exam while preserving the originating campaign page', async () => {
  vi.setSystemTime(new Date('2026-11-27T12:00:00Z'));
  vi.stubEnv('NEXT_PUBLIC_SUPERNOVA_BE_URL', 'https://example.test');
  window.history.replaceState({}, '', landingPage);
  const fetchMock = vi.fn().mockResolvedValue({ ok: false });
  vi.stubGlobal('fetch', fetchMock);

  render(<NewPatientOfferProvider initialLabel='Black Friday'><NewPatientOfferSection smileMakeover /></NewPatientOfferProvider>);
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Patient' } });
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'patient@example.test' } });
  fireEvent.change(screen.getByLabelText('Mobile or telephone number'), { target: { value: '07700 900123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue to booking' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Please try again');
  expect(screen.getByLabelText('Email address')).toHaveValue('patient@example.test');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith('https://example.test/promotion', expect.objectContaining({ method: 'POST' }));
  const request = fetchMock.mock.calls[0][1] as RequestInit;
  expect(JSON.parse(String(request.body))).toMatchObject({
    source: newPatientOfferPage.slice(1),
    category: '£69 new patient examination offer',
    message: 'Enquiry for the £69 new patient examination offer.',
    phone: '07700900123',
    optOutEmails: true,
    tracking: { form: 'new-patient-offer-2026', conversionPage: { pagePath: landingPage } },
  });
});

it('switches the offer label after Black Friday weekend and closes bookings at the end of December', () => {
  const at = (time: string) => getNewPatientOffer(Date.parse(time)).label;
  expect(at('2026-11-29T23:59:59Z')).toBe('Black Friday');
  expect(at('2026-11-30T00:00:00Z')).toBe('New patient offer');
  expect(at('2026-12-31T23:59:59Z')).toBe('New patient offer');
  expect(at('2027-01-01T00:00:00Z')).toBeNull();
});

it('scrolls from the same-page banner without changing the URL', () => {
  vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
  window.history.replaceState({}, '', '/?utm_source=example');
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));

  render(
    <NewPatientOfferProvider initialLabel='New patient offer'>
      <NewPatientOfferBanner label='New patient offer' pathname='/' onDismiss={vi.fn()} />
      <NewPatientOfferSection />
    </NewPatientOfferProvider>,
  );
  const section = screen.getByRole('region', { name: 'New patient examination for £69' });
  const scrollIntoView = vi.fn();
  section.scrollIntoView = scrollIntoView;
  fireEvent.click(screen.getByRole('button', { name: /get the £69 offer/i }));

  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  expect(window.location.pathname + window.location.search + window.location.hash).toBe('/?utm_source=example');
});

it('scrolls after cross-page navigation and clears only the offer fragment', async () => {
  vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
  const destination = `${newPatientOfferPage}?utm_source=example`;
  const historyState = { example: true };
  window.history.replaceState(historyState, '', `${destination}#new-patient-offer`);
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
  const scrollIntoView = vi.fn();
  HTMLElement.prototype.scrollIntoView = scrollIntoView;

  try {
    render(<NewPatientOfferProvider initialLabel='New patient offer'><NewPatientOfferSection /></NewPatientOfferProvider>);

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(destination);
    expect(window.history.state).toEqual(historyState);
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveFocus());
  } finally {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  }
});
