export const newPatientOfferId = 'new-patient-offer';
export const newPatientOfferPage = '/general-dentistry/new-patient-examination';
export const newPatientOfferHref = `${newPatientOfferPage}#${newPatientOfferId}`;
export const newPatientOfferCta = 'Get the £69 offer';
export const newPatientOfferBookingUrl = 'https://supernova.portal.dental/book/availability?appointment_type_id=kpyju14fptJt&site_id=e7219c5b-2213-4cd0-a33a-dd826b631e68&practitioner_id=ANY_PRACTITIONER_ID';

const startsAt = Date.parse('2026-11-19T00:00:00Z');
const blackFridayEndsAt = Date.parse('2026-11-30T00:00:00Z');
const bookingsCloseAt = Date.parse('2027-01-01T00:00:00Z');

export function getNewPatientOffer(now: number) {
  if (now < startsAt) return { label: null, nextChange: startsAt };
  if (now < blackFridayEndsAt) return { label: 'Black Friday', nextChange: blackFridayEndsAt };
  if (now < bookingsCloseAt) return { label: 'New patient offer', nextChange: bookingsCloseAt };
  return { label: null, nextChange: null };
}

