import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Settings, Cookie } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CookiePreferences {
  essential: boolean;
  performance: boolean;
  functionality: boolean;
  marketing: boolean;
}

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true, // Always true, cannot be disabled
    performance: false,
    functionality: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const hasConsented = localStorage.getItem('cookieConsent');
    if (!hasConsented) {
      // Show banner after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Load saved preferences
      const savedPreferences = localStorage.getItem('cookiePreferences');
      if (savedPreferences) {
        setPreferences(JSON.parse(savedPreferences));
      }
    }
  }, []);

  const setCookie = (name: string, value: string, days: number) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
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

  const enableAnalytics = () => {
    // Google Analytics implementation
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('consent', 'update', {
        analytics_storage: 'granted'
      });
    }
    console.log('Analytics cookies enabled');
  };

  const disableAnalytics = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('consent', 'update', {
        analytics_storage: 'denied'
      });
    }
    console.log('Analytics cookies disabled');
  };

  const enableMarketing = () => {
    // Marketing cookies implementation
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('consent', 'update', {
        ad_storage: 'granted'
      });
    }
    console.log('Marketing cookies enabled');
  };

  const disableMarketing = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('consent', 'update', {
        ad_storage: 'denied'
      });
    }
    console.log('Marketing cookies disabled');
  };

  const enableFunctionality = () => {
    // Set functionality cookies
    setCookie('user_preferences', 'enabled', 365);
    setCookie('language_preference', 'en', 365);
    console.log('Functionality cookies enabled');
  };

  const disableFunctionality = () => {
    // Remove functionality cookies
    setCookie('user_preferences', '', -1);
    setCookie('language_preference', '', -1);
    console.log('Functionality cookies disabled');
  };

  const applyPreferences = (prefs: CookiePreferences) => {
    // Performance/Analytics cookies
    if (prefs.performance) {
      enableAnalytics();
    } else {
      disableAnalytics();
    }

    // Marketing cookies
    if (prefs.marketing) {
      enableMarketing();
    } else {
      disableMarketing();
    }

    // Functionality cookies
    if (prefs.functionality) {
      enableFunctionality();
    } else {
      disableFunctionality();
    }

    // Always set essential cookies
    setCookie('session_id', 'essential_session', 1);
    setCookie('csrf_token', 'essential_csrf', 1);
  };

  const acceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      performance: true,
      functionality: true,
      marketing: true,
    };
    
    setPreferences(allAccepted);
    applyPreferences(allAccepted);
    
    localStorage.setItem('cookieConsent', 'accepted');
    localStorage.setItem('cookiePreferences', JSON.stringify(allAccepted));
    
    setIsVisible(false);
    setShowSettings(false);
  };

  const rejectAll = () => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      performance: false,
      functionality: false,
      marketing: false,
    };
    
    setPreferences(essentialOnly);
    applyPreferences(essentialOnly);
    
    localStorage.setItem('cookieConsent', 'rejected');
    localStorage.setItem('cookiePreferences', JSON.stringify(essentialOnly));
    
    setIsVisible(false);
    setShowSettings(false);
  };

  const saveCustomPreferences = () => {
    applyPreferences(preferences);
    localStorage.setItem('cookieConsent', 'custom');
    localStorage.setItem('cookiePreferences', JSON.stringify(preferences));
    setIsVisible(false);
    setShowSettings(false);
  };

  const updatePreference = (type: keyof CookiePreferences, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [type]: value
    }));
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Cookie Consent Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-sm border-t shadow-lg">
        <div className="container mx-auto max-w-6xl">
          <Card className="border-0 shadow-none bg-transparent">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Cookie className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">We value your privacy</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 lg:mb-0">
                    We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. 
                    By clicking "Accept All", you consent to our use of cookies as described in our Cookie Policy.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSettings(true)}
                    className="w-full sm:w-auto"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Customize
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={rejectAll}
                    className="w-full sm:w-auto"
                  >
                    Reject All
                  </Button>
                  <Button
                    size="sm"
                    onClick={acceptAll}
                    className="w-full sm:w-auto"
                  >
                    Accept All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cookie Settings Modal */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Cookie className="h-5 w-5" />
              Cookie Preferences
            </DialogTitle>
            <DialogDescription>
              Choose which cookies you want to accept. You can change these preferences at any time.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4 max-h-[50vh] overflow-y-auto">
            {/* Essential Cookies */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Essential Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Required for the website to function properly
                  </p>
                </div>
                <Checkbox 
                  checked={true} 
                  disabled 
                  className="opacity-50"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                These cookies are necessary for basic website functionality and cannot be disabled.
              </p>
            </div>

            {/* Performance Cookies */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Performance Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Help us analyze website usage and improve performance
                  </p>
                </div>
                <Checkbox 
                  checked={preferences.performance}
                  onCheckedChange={(checked) => updatePreference('performance', checked as boolean)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                These cookies collect anonymous information about how you use our website.
              </p>
            </div>

            {/* Functionality Cookies */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Functionality Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Remember your preferences and provide enhanced features
                  </p>
                </div>
                <Checkbox 
                  checked={preferences.functionality}
                  onCheckedChange={(checked) => updatePreference('functionality', checked as boolean)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                These cookies remember your choices and personalize your experience.
              </p>
            </div>

            {/* Marketing Cookies */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Marketing Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Used to deliver relevant advertisements and marketing
                  </p>
                </div>
                <Checkbox 
                  checked={preferences.marketing}
                  onCheckedChange={(checked) => updatePreference('marketing', checked as boolean)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                These cookies are used to show you relevant ads and measure campaign effectiveness.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <Button variant="outline" onClick={rejectAll} className="flex-1">
              Reject All
            </Button>
            <Button onClick={saveCustomPreferences} className="flex-1">
              Save Preferences
            </Button>
            <Button onClick={acceptAll} className="flex-1">
              Accept All
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CookieConsent;
