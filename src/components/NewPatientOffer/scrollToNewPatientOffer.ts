import { newPatientOfferId } from '@/lib/newPatientOffer';
import { scrollToFormSection } from '@/utils/scrollToPromotionForm';

export function scrollToNewPatientOffer() {
  const section = document.getElementById(newPatientOfferId);
  if (section === null) return;

  if (window.location.hash === `#${newPatientOfferId}`) {
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', pathname + search);
  }

  scrollToFormSection(section);
}
