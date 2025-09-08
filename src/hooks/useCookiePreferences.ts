import { useState, useEffect } from 'react';

interface CookiePreferences {
  essential: boolean;
  performance: boolean;
  functionality: boolean;
  marketing: boolean;
}

export const useCookiePreferences = () => {
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    performance: false,
    functionality: false,
    marketing: false,
  });

  const [hasConsented, setHasConsented] = useState(false);

  useEffect(() => {
    // Load preferences from localStorage
    const savedPreferences = localStorage.getItem('cookiePreferences');
    const consentStatus = localStorage.getItem('cookieConsent');
    
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
    
    if (consentStatus) {
      setHasConsented(true);
    }
  }, []);

  const updatePreferences = (newPreferences: CookiePreferences) => {
    setPreferences(newPreferences);
    localStorage.setItem('cookiePreferences', JSON.stringify(newPreferences));
  };

  const getCookie = (name: string): string | null => {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  };

  const setCookie = (name: string, value: string, days: number) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  };

  const deleteCookie = (name: string) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:01 GMT;path=/`;
  };

  const canUseAnalytics = () => preferences.performance;
  const canUseMarketing = () => preferences.marketing;
  const canUseFunctionality = () => preferences.functionality;

  const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
    if (canUseAnalytics() && typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, parameters);
    }
  };

  const setUserPreference = (key: string, value: string) => {
    if (canUseFunctionality()) {
      setCookie(`user_pref_${key}`, value, 365);
    }
  };

  const getUserPreference = (key: string): string | null => {
    if (canUseFunctionality()) {
      return getCookie(`user_pref_${key}`);
    }
    return null;
  };

  return {
    preferences,
    hasConsented,
    updatePreferences,
    canUseAnalytics,
    canUseMarketing,
    canUseFunctionality,
    trackEvent,
    setUserPreference,
    getUserPreference,
    setCookie,
    getCookie,
    deleteCookie,
  };
};

export default useCookiePreferences;
