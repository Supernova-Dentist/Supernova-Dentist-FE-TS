'use client';

import { ANALYTICS_CONSENT_KEY, CONSENT_READY_KEY, MARKETING_CONSENT_KEY, clearTracking } from '@/lib/tracking';
import { useEffect } from 'react';

type MetaPixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
};

type CookiebotWindow = Omit<Window, 'fbq'> & {
  Cookiebot?: { consent?: { statistics?: boolean; marketing?: boolean } };
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
  fbq?: MetaPixel;
  _fbq?: MetaPixel;
};

const GTM_SCRIPT_ID = 'consented-gtm-script';
const META_PIXEL_SCRIPT_ID = 'consented-meta-pixel-script';
const META_PIXEL_ID = '2219190782806808';

function syncMetaPixel(consentWindow: CookiebotWindow, marketingGranted: boolean) {
  if (!marketingGranted) {
    consentWindow.fbq?.('consent', 'revoke');
    return;
  }

  if (document.getElementById(META_PIXEL_SCRIPT_ID) !== null) {
    consentWindow.fbq?.('consent', 'grant');
    return;
  }

  if (consentWindow.fbq === undefined) {
    const queue: IArguments[] = [];
    const enqueue: MetaPixel = function (...args: unknown[]) {
      if (enqueue.callMethod !== undefined) {
        enqueue.callMethod.apply(enqueue, args);
      } else {
        queue.push(arguments);
      }
    };
    const fbq = Object.assign(enqueue, { push: enqueue, loaded: true, version: '2.0', queue });
    consentWindow.fbq = fbq;
    consentWindow._fbq ??= fbq;
  }

  const script = document.createElement('script');
  script.id = META_PIXEL_SCRIPT_ID;
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  consentWindow.fbq('consent', 'grant');
  consentWindow.fbq('init', META_PIXEL_ID);
  consentWindow.fbq('trackSingle', META_PIXEL_ID, 'PageView');
  document.head.appendChild(script);
}

function loadGoogleTagManager() {
  if (document.getElementById(GTM_SCRIPT_ID) !== null) return;
  const consentWindow = window as CookiebotWindow;
  consentWindow.dataLayer = consentWindow.dataLayer ?? [];
  consentWindow.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.id = GTM_SCRIPT_ID;
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5Q5NWLHG';
  document.head.appendChild(script);
}

export default function CookieConsentBridge() {
  useEffect(() => {
    const syncConsent = () => {
      const consentWindow = window as CookiebotWindow;
      const consent = consentWindow.Cookiebot?.consent;
      if (consent === undefined) return;

      const analyticsGranted = consent.statistics === true;
      const marketingGranted = consent.marketing === true;
      localStorage.setItem(ANALYTICS_CONSENT_KEY, analyticsGranted ? 'granted' : 'denied');
      localStorage.setItem(MARKETING_CONSENT_KEY, marketingGranted ? 'granted' : 'denied');
      sessionStorage.setItem(CONSENT_READY_KEY, 'true');
      if (!analyticsGranted) clearTracking();
      syncMetaPixel(consentWindow, marketingGranted);
      window.dispatchEvent(new CustomEvent('sn-consent-change', {
        detail: { analytics: analyticsGranted, marketing: marketingGranted },
      }));

      consentWindow.gtag?.('consent', 'update', {
        analytics_storage: analyticsGranted ? 'granted' : 'denied',
        ad_storage: marketingGranted ? 'granted' : 'denied',
        ad_user_data: marketingGranted ? 'granted' : 'denied',
        ad_personalization: marketingGranted ? 'granted' : 'denied',
      });
      if (analyticsGranted || marketingGranted) loadGoogleTagManager();
    };

    window.addEventListener('CookiebotOnConsentReady', syncConsent);
    window.addEventListener('CookiebotOnAccept', syncConsent);
    window.addEventListener('CookiebotOnDecline', syncConsent);
    syncConsent();

    return () => {
      window.removeEventListener('CookiebotOnConsentReady', syncConsent);
      window.removeEventListener('CookiebotOnAccept', syncConsent);
      window.removeEventListener('CookiebotOnDecline', syncConsent);
    };
  }, []);

  return null;
}
