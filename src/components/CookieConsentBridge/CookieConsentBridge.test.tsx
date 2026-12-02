import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ANALYTICS_CONSENT_KEY, MARKETING_CONSENT_KEY } from '@/lib/tracking';
import CookieConsentBridge from './CookieConsentBridge';

const META_PIXEL_SCRIPT_ID = 'consented-meta-pixel-script';
const META_PIXEL_ID = '2219190782806808';

describe('CookieConsentBridge', () => {
  afterEach(cleanup);

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.getElementById('consented-gtm-script')?.remove();
    document.getElementById(META_PIXEL_SCRIPT_ID)?.remove();
    Reflect.deleteProperty(window, 'fbq');
    Reflect.deleteProperty(window, '_fbq');
    delete (window as Window & { Cookiebot?: unknown }).Cookiebot;
    window.dataLayer = [];
  });

  it('does not load GTM before consent or after rejection', () => {
    render(<CookieConsentBridge />);
    expect(document.getElementById('consented-gtm-script')).toBeNull();

    (window as Window & { Cookiebot?: unknown }).Cookiebot = {
      consent: { statistics: false, marketing: false },
    };
    window.dispatchEvent(new Event('CookiebotOnDecline'));
    expect(localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe('denied');
    expect(localStorage.getItem(MARKETING_CONSENT_KEY)).toBe('denied');
    expect(document.getElementById('consented-gtm-script')).toBeNull();
  });

  it('loads GTM after statistics consent and keeps marketing consent separate', async () => {
    render(<CookieConsentBridge />);
    (window as Window & { Cookiebot?: unknown }).Cookiebot = {
      consent: { statistics: true, marketing: false },
    };
    window.dispatchEvent(new Event('CookiebotOnAccept'));

    await waitFor(() => expect(document.getElementById('consented-gtm-script')).not.toBeNull());
    expect(localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe('granted');
    expect(localStorage.getItem(MARKETING_CONSENT_KEY)).toBe('denied');
    expect(document.getElementById(META_PIXEL_SCRIPT_ID)).toBeNull();
  });

  it('loads Meta only with marketing consent and queues one initial PageView', () => {
    const cookiebot = { consent: { statistics: false, marketing: false } };
    (window as Window & { Cookiebot?: unknown }).Cookiebot = cookiebot;
    render(<CookieConsentBridge />);
    expect(document.getElementById(META_PIXEL_SCRIPT_ID)).toBeNull();
    expect(window.fbq).toBeUndefined();

    cookiebot.consent.marketing = true;
    window.dispatchEvent(new Event('CookiebotOnAccept'));
    window.dispatchEvent(new Event('CookiebotOnConsentReady'));

    const scripts = document.querySelectorAll<HTMLScriptElement>(`#${META_PIXEL_SCRIPT_ID}`);
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe('https://connect.facebook.net/en_US/fbevents.js');
    const queue: IArguments[] = window.fbq.queue;
    expect(queue.map((command) => Array.from(command))).toEqual([
      ['consent', 'grant'],
      ['init', META_PIXEL_ID],
      ['trackSingle', META_PIXEL_ID, 'PageView'],
      ['consent', 'grant'],
    ]);

    cookiebot.consent.marketing = false;
    window.dispatchEvent(new Event('CookiebotOnDecline'));
    expect(Array.from(queue[queue.length - 1])).toEqual(['consent', 'revoke']);
  });

  it('clears stored attribution when statistics consent is withdrawn', () => {
    localStorage.setItem('sn_tracking', JSON.stringify({ synthetic: true }));
    render(<CookieConsentBridge />);
    (window as Window & { Cookiebot?: unknown }).Cookiebot = {
      consent: { statistics: false, marketing: true },
    };
    window.dispatchEvent(new Event('CookiebotOnDecline'));
    expect(localStorage.getItem('sn_tracking')).toBeNull();
    expect(localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe('denied');
    expect(localStorage.getItem(MARKETING_CONSENT_KEY)).toBe('granted');
    expect(document.getElementById('consented-gtm-script')).not.toBeNull();
  });
});
