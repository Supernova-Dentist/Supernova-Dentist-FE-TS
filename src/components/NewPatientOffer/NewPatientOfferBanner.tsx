'use client';

import { newPatientOfferCta, newPatientOfferHref, newPatientOfferPage } from '@/lib/newPatientOffer';
import Link from 'next/link';
import { FiArrowRight, FiX } from 'react-icons/fi';
import { scrollToNewPatientOffer } from './scrollToNewPatientOffer';

const offerFormPaths = ['/', '/book-appointment', '/smile-makeover-consultation', newPatientOfferPage];
const excludedPaths = ['/general-dentistry/emergency-dentistry', '/professional-referrals', '/privacy-policy', '/complaints', '/cancellations', '/careers'];

export const offerBannerHeight = 'h-16 sm:h-12';

export function canShowOfferBanner(pathname: string) {
  return !excludedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function NewPatientOfferBanner({ label, pathname, onDismiss }: { label: string; pathname: string; onDismiss: () => void }) {
  const ctaClassName = 'inline-flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-0 rounded-sm text-center text-[0.8125rem] font-semibold leading-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc7da] sm:text-sm';
  const ctaContent = (
    <>
      <span><span className='hidden text-[#ffc7da] sm:inline'>{label} | </span>£69 new patient examination</span>
      <span className='inline-flex items-center gap-1.5 text-[#ffc7da] underline underline-offset-4'>{newPatientOfferCta}<FiArrowRight aria-hidden='true' /></span>
    </>
  );

  return (
    <aside aria-label='New patient offer' className={`relative flex min-w-0 items-center justify-center border-b border-[#65445f] bg-[#321d30] px-12 text-white ${offerBannerHeight}`}>
      {offerFormPaths.includes(pathname) ? (
        <button type='button' className={ctaClassName} onClick={scrollToNewPatientOffer}>{ctaContent}</button>
      ) : (
        <Link href={newPatientOfferHref} scroll={false} className={ctaClassName}>{ctaContent}</Link>
      )}
      <button type='button' aria-label='Dismiss new patient offer' onClick={onDismiss} className='absolute right-1 flex size-11 items-center justify-center rounded-sm text-white hover:text-[#ffc7da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffc7da]'>
        <FiX aria-hidden='true' className='size-5' />
      </button>
    </aside>
  );
}
