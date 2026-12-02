'use client';

import { getNewPatientOffer } from '@/lib/newPatientOffer';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

const NewPatientOfferContext = createContext<string | null>(null);

export function useNewPatientOffer() {
  return useContext(NewPatientOfferContext);
}

export function NewPatientOfferProvider({ initialLabel, children }: { initialLabel: string | null; children: ReactNode }) {
  const [label, setLabel] = useState(initialLabel);

  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      const offer = getNewPatientOffer(now);
      setLabel(offer.label);
      if (offer.nextChange !== null) {
        timer = window.setTimeout(refresh, Math.min(offer.nextChange - now, 2_147_483_647));
      }
    };

    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return <NewPatientOfferContext.Provider value={label}>{children}</NewPatientOfferContext.Provider>;
}
