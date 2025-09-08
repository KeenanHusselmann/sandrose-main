import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import RoomsSection from "@/components/RoomsSection";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import CookieConsent from "@/components/CookieConsent";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <RoomsSection />
        <CustomerReviewsSection />
      </main>
      <Footer />
      <ScrollToTopButton />
      <CookieConsent />
      {/* Last updated: September 8, 2025 */}
    </div>
  );
};

export default Index;
