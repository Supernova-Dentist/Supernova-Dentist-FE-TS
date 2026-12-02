'use client';

import ConsultationLandingPageDesktopNav from '@/components/DesktopNav/ConsultationLandingPageDesktopNav';
import DesktopNav from '@/components/DesktopNav/DesktopNav';
import ConsultationLandingPageMobileNavigation from '@/components/MobileNavigation/ConsultationLandingPageMobileNavigation';
import MobileNavigation from '@/components/MobileNavigation/MobileNavigation';
import { usePathname } from 'next/navigation';
import { isLocalReachPage } from '@/lib/localreach';
import { HygieneAvailabilityBanner } from '@/components/StickyBanner/HygieneAvailabilityBanner';
import { canShowOfferBanner, NewPatientOfferBanner, offerBannerHeight } from '@/components/NewPatientOffer/NewPatientOfferBanner';
import { useNewPatientOffer } from '@/components/NewPatientOffer/NewPatientOfferProvider';
// import { OpenDayBanner } from '@/components/StickyBanner/OpenDayBanner';
import React, { useEffect, useRef, useState } from 'react';

const offerDismissalKey = 'new-patient-offer-2026-dismissed';

// Hook to get window size
export const useWindowSize = () => {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
};

// MainNav component
const MainNav = () => {
  const { width } = useWindowSize();
  const [isMounted, setIsMounted] = useState(false);
  const [navbarVisible, setNavbarVisible] = useState(true);
  const scrollPosition = useRef(0);
  const scrollFrame = useRef<number | null>(null);
  const isMobile = width <= 1024;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const offerLabel = useNewPatientOffer();
  const [offerDismissed, setOfferDismissed] = useState(false);
  const showOffer = Boolean(offerLabel) && !offerDismissed && canShowOfferBanner(pathname);

  const showConsultationLandingPage =
    pathname === '/smile-makeover-consultation' ||
    pathname === '/book-appointment' ||
    pathname === '/implant-consultation' || isLocalReachPage(pathname);

  // Check banner visibility from localStorage
  /* useEffect(() => {
        const dismissed = localStorage.getItem('bannerDismissed');
        if (dismissed !== 'true') {
          setShowBanner(true);
        }
        // If we are on the invisalign open day page we don't want to show the banner
        if (window.location.pathname === '/cosmetic-dentistry/invisalign-open-day' || window.location.pathname === '/general-dentistry/emergency-dentistry' || window.location.pathname === '/cosmetic-dentistry/dental-implants') {
          setShowBanner(false);
        }
      }, [
      ]); */

  // useEffect(() => {
  //   // Read dismissed flag from localStorage (if not present, show banner)
  //   const dismissed = localStorage.getItem('implantinvisalignbannerDismissed');
  //   if (dismissed !== 'true') {
  //     setShowBanner(true);
  //   }

  //   // If we are on the emergency dentistry page we don't want to show the banner
  //   if (window.location.pathname === '/general-dentistry/emergency-dentistry') {
  //     setShowBanner(false);
  //   }
  // }, []);

  // useEffect(() => {
  //   setShowConsultationLandingPage(window.location.pathname === '/book-your-consultation');
  // }, [window.location.pathname]);

  // Handle scroll-based navbar visibility
  useEffect(() => {
    if (isMobile) setNavbarVisible(true);

    scrollPosition.current = window.scrollY;

    const handleScroll = () => {
      if (mobileMenuOpen || scrollFrame.current !== null) return; // ⛔ STOP scroll logic if menu open

      scrollFrame.current = window.requestAnimationFrame(() => {
        const currentScrollPosition = window.scrollY;

        if (currentScrollPosition < scrollPosition.current) {
          setNavbarVisible(true);
        } else if (currentScrollPosition > 100) {
          setNavbarVisible(false);
        }

        scrollPosition.current = currentScrollPosition;
        scrollFrame.current = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame.current !== null) window.cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = null;
    };
  }, [isMobile, mobileMenuOpen]);

  useEffect(() => {
    setIsMounted(true);
    try {
      setOfferDismissed(sessionStorage.getItem(offerDismissalKey) === 'true');
    } catch {
      // The banner can still be dismissed in memory.
    }
  }, []);

  function dismissOffer() {
    setOfferDismissed(true);
    try {
      sessionStorage.setItem(offerDismissalKey, 'true');
    } catch {
      // The in-memory dismissal remains in effect.
    }
  }

  const offerSpacer = showOffer ? (
    <div aria-hidden='true' className={`${offerBannerHeight}${isMounted ? '' : ' bg-grey'}`} />
  ) : null;
  if (!isMounted) return offerSpacer;

  return (
    <>
      {/* ✅ Only render banner if not dismissed */}
      {/* {showBanner && (
        <div className='fixed top-0 left-0 w-full z-[60]'>
          <OpenDayBanner onDismiss={() => setShowBanner(false)} />
        </div>
      )} */}
      {/* {showBanner && (
        <div className='fixed top-0 left-0 w-full z-[1000] h-20'>
          <ImplantInvisalignBannerPopUp onDismiss={() => setShowBanner(false)} />
        </div>
      )} */}

      {/* ✅ Navigation */}
      <header
        className={`fixed left-0 top-0 w-full z-50 transition-transform duration-300 ${
          navbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        {showConsultationLandingPage ? (
          isMobile ? (
            <div className='bg-grey'>
              <ConsultationLandingPageMobileNavigation active={mobileMenuOpen} setActive={setMobileMenuOpen} />
            </div>
          ) : (
            <ConsultationLandingPageDesktopNav />
          )
        ) : isMobile ? (
          <div className='bg-grey'>
            <MobileNavigation active={mobileMenuOpen} setActive={setMobileMenuOpen} />
          </div>
        ) : (
          <DesktopNav />
        )}
        {showOffer && offerLabel !== null && !mobileMenuOpen && <NewPatientOfferBanner label={offerLabel} pathname={pathname} onDismiss={dismissOffer} />}
        {!showOffer && !showConsultationLandingPage &&
          !mobileMenuOpen &&
          pathname !== '/general-dentistry/emergency-dentistry' && <HygieneAvailabilityBanner />}
      </header>
      {offerSpacer}
    </>
  );
};

export default MainNav;
