import { useEffect } from 'react';
import { useCookiePreferences } from '@/hooks/useCookiePreferences';

const GoogleAnalytics = () => {
  const { canUseAnalytics } = useCookiePreferences();

  useEffect(() => {
    // Initialize Google Analytics with consent mode
    if (typeof window !== 'undefined') {
      // Load Google Analytics script
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID';
      document.head.appendChild(script);

      // Initialize gtag
      (window as any).dataLayer = (window as any).dataLayer || [];
      function gtag(...args: any[]) {
        (window as any).dataLayer.push(args);
      }
      (window as any).gtag = gtag;

      gtag('js', new Date());

      // Configure with consent mode
      gtag('consent', 'default', {
        analytics_storage: canUseAnalytics() ? 'granted' : 'denied',
        ad_storage: 'denied',
        functionality_storage: 'denied',
        personalization_storage: 'denied',
        security_storage: 'granted',
      });

      // Configure Google Analytics (replace with your actual GA4 measurement ID)
      gtag('config', 'GA_MEASUREMENT_ID', {
        anonymize_ip: true,
        allow_google_signals: canUseAnalytics(),
        allow_ad_personalization_signals: false,
      });

      return () => {
        // Cleanup
        const scriptElement = document.querySelector('script[src*="googletagmanager"]');
        if (scriptElement) {
          scriptElement.remove();
        }
      };
    }
  }, [canUseAnalytics]);

  return null; // This component doesn't render anything
};

export default GoogleAnalytics;
