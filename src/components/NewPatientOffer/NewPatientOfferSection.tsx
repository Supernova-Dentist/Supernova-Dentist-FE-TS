'use client';

import RedirectProgressBar, { REDIRECT_DELAY_MS } from '@/components/RedirectProgressBar/RedirectProgressBar';
import { getNewPatientOffer, newPatientOfferBookingUrl, newPatientOfferId, newPatientOfferPage } from '@/lib/newPatientOffer';
import { practiceLocation } from '@/lib/practiceLocation';
import { buildSubmissionTracking, pushAnalyticsEvent, trackGoogleAdsConversion, trackMetaLead } from '@/lib/tracking';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { promotionSignupSchema, type PromotionFormData } from '../../../types/PromotionForm';
import { useNewPatientOffer } from './NewPatientOfferProvider';
import { scrollToNewPatientOffer } from './scrollToNewPatientOffer';

const campaign = 'new-patient-offer-2026';
const offerCategory = '£69 new patient examination offer';
const fields = [
  { name: 'fullname', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 99 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'phone', label: 'Mobile or telephone number', type: 'tel', autoComplete: 'tel', maxLength: 50 },
] as const;

function trackBookingHandoff(pathname: string) {
  try {
    pushAnalyticsEvent({ event: 'new_patient_offer_booking_handoff', campaign, landing_page: pathname });
  } catch {
    // Analytics must never interrupt the booking handoff.
  }
}

type OfferSectionProps = {
  smileMakeover?: boolean;
  showGeneralEnquiryLink?: boolean;
  formId?: string;
  fallback?: ReactNode;
};

export function NewPatientOfferSection({ fallback, ...props }: OfferSectionProps) {
  const label = useNewPatientOffer();
  if (label !== null) return <OfferForm label={label} {...props} />;
  return fallback === undefined ? null : <>{fallback}</>;
}

function OfferForm({ label, smileMakeover = false, showGeneralEnquiryLink = false, formId }: Omit<OfferSectionProps, 'fallback'> & { label: string }) {
  const pathname = usePathname();
  const statusRef = useRef<HTMLHeadingElement>(null);
  const bookingLinkRef = useRef<HTMLAnchorElement>(null);
  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<number | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);
  const [redirectCancelled, setRedirectCancelled] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PromotionFormData>({
    resolver: zodResolver(promotionSignupSchema),
    defaultValues: { fullname: '', email: '', phone: '', optOutEmails: true },
  });

  useEffect(() => {
    if (window.location.hash === `#${newPatientOfferId}`) scrollToNewPatientOffer();
  }, []);

  useEffect(() => {
    if (!submitted) return;
    statusRef.current?.focus();
    const timer = window.setTimeout(() => {
      trackBookingHandoff(pathname);
      window.location.assign(newPatientOfferBookingUrl);
    }, REDIRECT_DELAY_MS);
    redirectTimerRef.current = timer;
    return () => window.clearTimeout(timer);
  }, [pathname, submitted]);

  function cancelBookingRedirect() {
    window.clearTimeout(redirectTimerRef.current);
    setRedirectCancelled(true);
  }

  async function submit(details: PromotionFormData) {
    if (submittingRef.current) return;
    setError('');
    if (getNewPatientOffer(Date.now()).label === null) {
      setError('The offer has closed. Please call reception to ask about booking an examination.');
      return;
    }

    submittingRef.current = true;
    let existingLead: boolean;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPERNOVA_BE_URL}/promotion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          source: newPatientOfferPage.slice(1),
          category: offerCategory,
          message: `Enquiry for the ${offerCategory}.`,
          tracking: buildSubmissionTracking({ form: campaign, service: 'new-patient-examination' }),
        }),
      });
      if (!response.ok) throw new Error('Enquiry submission failed');
      const result = (await response.json()) as { alreadyExists?: boolean };
      existingLead = result.alreadyExists === true;
    } catch {
      setError('We couldn’t send your details. Please try again or call reception on 01278 228665.');
      submittingRef.current = false;
      return;
    }

    setSubmitted(true);
    try {
      const leadType = smileMakeover ? 'CosmeticPatientLead' : pathname === newPatientOfferPage ? 'NewPatientExaminationLead' : 'DentalLead';
      const event = `${existingLead ? 'Existing' : 'New'}${leadType}`;
      pushAnalyticsEvent({ event, campaign, landing_page: pathname });
      trackMetaLead();
      if (!existingLead) trackGoogleAdsConversion({ send_to: 'AW-16737398524/x3ILCLDm7eYZEPzdga0-' });
    } catch {
      // Analytics must never interrupt a saved enquiry or the booking handoff.
    }
  }

  return (
    <section id={newPatientOfferId} tabIndex={-1} aria-labelledby='new-patient-offer-title' className='scroll-mt-44 border-y border-stone bg-porcelain px-6 py-12 text-obsidian sm:px-8 lg:px-12 lg:py-16'>
      <div className='mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-16'>
        <div>
          <p className='mb-3 text-sm font-bold text-[#79435f]'>{label}</p>
          <h2 id='new-patient-offer-title' className='text-balance text-3xl font-normal tracking-tight sm:text-4xl'>New patient examination for £69</h2>
          <p className='mt-3 font-semibold'>Usually £99. Save £30.</p>
          {smileMakeover && <p className='mt-3 text-taupe'>Start your smile makeover with a new patient examination.</p>}
          <p className='mt-4 max-w-lg leading-7 text-taupe'>Includes a full examination, a 3D scan and small X-rays if needed. We’ll provide a personalised treatment plan where required.</p>
          <p className='mt-4 leading-7'><strong>Book by 31 December 2026.</strong> You can attend in January 2027.</p>
          {showGeneralEnquiryLink && <Link href='/enquiry' className='mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-bronze-ink underline underline-offset-4'>Enquire about another appointment</Link>}
        </div>

        <div id={formId} tabIndex={formId !== undefined ? -1 : undefined} className='scroll-mt-44 rounded-2xl border border-stone bg-white p-5 sm:p-7'>
          {submitted ? (
            <div className='space-y-3'>
              <h3 ref={statusRef} tabIndex={-1} className='text-2xl'>We’ve received your details</h3>
              <p>Choose an appointment in our patient portal to complete your booking.</p>
              {!redirectCancelled && (
                <>
                  <p>Opening the patient portal in five seconds…</p>
                  <div aria-hidden='true' className='motion-reduce:hidden'><RedirectProgressBar /></div>
                </>
              )}
              <div className='flex flex-wrap items-center gap-x-4'>
                <a ref={bookingLinkRef} href={newPatientOfferBookingUrl} onClick={() => {
                  cancelBookingRedirect();
                  trackBookingHandoff(pathname);
                }} className='inline-flex min-h-11 items-center font-semibold underline underline-offset-4'>Choose an appointment</a>
                {!redirectCancelled && (
                  <button type='button' onClick={() => {
                    cancelBookingRedirect();
                    bookingLinkRef.current?.focus();
                  }} className='min-h-11 underline underline-offset-4'>Stay on this page</button>
                )}
              </div>
              <p>Need help booking? Call <a href={practiceLocation.phoneHref} onClick={cancelBookingRedirect} className='font-semibold underline underline-offset-4'>{practiceLocation.phone}</a>.</p>
            </div>
          ) : (
            <form method='post' onSubmit={(event) => { void handleSubmit(submit)(event); }} aria-label='£69 new patient examination enquiry' className='space-y-4' noValidate>
              <p className='text-sm leading-6 text-taupe'>
                Enter your details, then choose your appointment in our patient portal. The £69 is payable when you book.
              </p>
              {fields.map(({ name, label: fieldLabel, ...input }) => {
                const id = `${newPatientOfferId}-${name}`;
                return (
                  <div key={name}>
                    <label htmlFor={id} className='mb-1 block text-sm font-semibold'>{fieldLabel}</label>
                    <input {...input} {...register(name)} id={id} required aria-invalid={errors[name] !== undefined} aria-describedby={errors[name] !== undefined ? `${id}-error` : undefined} className='min-h-12 w-full rounded-lg border border-control-border px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-light' />
                    {errors[name] !== undefined && <p id={`${id}-error`} className='mt-1 text-sm text-red-800'>{errors[name]?.message}</p>}
                  </div>
                );
              })}
              <p className='text-xs leading-5 text-taupe'>We’ll use your details to handle your enquiry. <Link href='/privacy-policy' className='underline underline-offset-2'>Privacy policy</Link></p>
              {error !== '' && <p role='alert' className='text-sm text-red-800'>{error}</p>}
              <button type='submit' disabled={isSubmitting} className='min-h-12 w-full rounded-full bg-[#321d30] px-5 text-sm font-bold text-white hover:bg-[#4e2e4a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-light disabled:opacity-60'>
                {isSubmitting ? 'Sending your details…' : 'Continue to booking'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
