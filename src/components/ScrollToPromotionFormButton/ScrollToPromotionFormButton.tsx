'use client';

import { scrollToPromotionForm } from '@/utils/scrollToPromotionForm';
import { useNewPatientOffer } from '@/components/NewPatientOffer/NewPatientOfferProvider';
import { scrollToNewPatientOffer } from '@/components/NewPatientOffer/scrollToNewPatientOffer';
import { newPatientOfferCta } from '@/lib/newPatientOffer';
import type { ButtonHTMLAttributes } from 'react';

type ScrollButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & { showNewPatientOffer?: boolean };

export function ScrollToPromotionFormButton({ showNewPatientOffer, children, ...props }: ScrollButtonProps) {
  const offerLabel = useNewPatientOffer();
  if (showNewPatientOffer === true && offerLabel !== null) {
    return <button {...props} type='button' onClick={scrollToNewPatientOffer}>{newPatientOfferCta}</button>;
  }
  return <button {...props} onClick={scrollToPromotionForm}>{children}</button>;
}
