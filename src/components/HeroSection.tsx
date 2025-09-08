import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCookiePreferences } from "@/hooks/useCookiePreferences";
import heroImage from "@/assets/hero-guesthouse.jpg";
import desertSuite from "@/assets/desert-suite.jpg";
import savannaVilla from "@/assets/savanna-villa.jpg";
import oasisRoom from "@/assets/oasis-room.jpg";

const HeroSection = () => {
  const navigate = useNavigate();
  const { trackEvent, canUseAnalytics } = useCookiePreferences();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const heroImages = [
    { 
      src: heroImage, 
      alt: "Sand Rose Luxury Guesthouse",
      title: "Welcome to Sand Rose",
      description: "Where Namibian landscapes meet Italian elegance in perfect harmony"
    },
    { 
      src: desertSuite, 
      alt: "Tuscany Suite Interior",
      title: "Tuscany Suite",
      description: "Italian-inspired luxury amidst the tranquil beauty of Namibia's desert"
    },
    { 
      src: savannaVilla, 
      alt: "Roma Villa Exterior",
      title: "Roma Villa",
      description: "Authentic Mediterranean architecture in the heart of Africa"
    },
    { 
      src: oasisRoom, 
      alt: "Venetian Room",
      title: "Venetian Room",
      description: "Intimate elegance with panoramic views of Namibian wilderness"
    },
    { 
      src: heroImage, 
      alt: "Italian Architecture Details",
      title: "Architectural Heritage",
      description: "Timeless Italian craftsmanship embracing Namibia's natural splendor"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === heroImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToPrevious = () => {
    setCurrentImageIndex(
      currentImageIndex === 0 ? heroImages.length - 1 : currentImageIndex - 1
    );
    // Track user interaction if analytics cookies are allowed
    if (canUseAnalytics()) {
      trackEvent('hero_carousel_previous', {
        current_image: heroImages[currentImageIndex].title
      });
    }
  };

  const goToNext = () => {
    setCurrentImageIndex(
      currentImageIndex === heroImages.length - 1 ? 0 : currentImageIndex + 1
    );
    // Track user interaction if analytics cookies are allowed
    if (canUseAnalytics()) {
      trackEvent('hero_carousel_next', {
        current_image: heroImages[currentImageIndex].title
      });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Carousel Background Images */}
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ${
            index === currentImageIndex ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ backgroundImage: `url(${image.src})` }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
      ))}

      {/* Carousel Controls */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 transition-all duration-200"
      >
        <ChevronLeft className="h-6 w-6 text-white" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 transition-all duration-200"
      >
        <ChevronRight className="h-6 w-6 text-white" />
      </button>

      {/* Carousel Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImageIndex(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentImageIndex ? 'bg-white' : 'bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center text-white">
        <div className="max-w-4xl mx-auto">
          {/* Rating Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <Star className="h-4 w-4 text-luxury-gold fill-current" />
            <span className="text-sm font-medium">5-Star Luxury Experience</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Sand Rose
            <span className="block text-3xl md:text-4xl font-light opacity-90 mt-2">
              Luxury Guesthouse
            </span>
          </h1>

          {/* Dynamic Subtitle based on current image */}
          <h2 className="text-2xl md:text-3xl mb-4 font-medium">
            {heroImages[currentImageIndex].title}
          </h2>
          <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl mx-auto font-light">
            {heroImages[currentImageIndex].description}
          </p>

          {/* Location */}
          <div className="flex items-center justify-center space-x-2 mb-8 text-lg">
            <MapPin className="h-5 w-5" />
            <span>Windhoek, Namibia</span>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              variant="luxury"
              onClick={() => {
                if (canUseAnalytics()) {
                  trackEvent('cta_book_now_clicked', {
                    location: 'hero_section',
                    current_image: heroImages[currentImageIndex].title
                  });
                }
                navigate("/book");
              }}
              className="text-lg px-8 py-4"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Book Your Stay
            </Button>
            <Button 
              size="lg" 
              variant="hero"
              onClick={() => {
                if (canUseAnalytics()) {
                  trackEvent('cta_explore_rooms_clicked', {
                    location: 'hero_section',
                    current_image: heroImages[currentImageIndex].title
                  });
                }
                navigate("/rooms");
              }}
              className="text-lg px-8 py-4"
            >
              Explore Rooms
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;