import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-guesthouse.jpg";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-black/40" />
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

          {/* Subtitle */}
          <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl mx-auto">
            Discover tranquility in the heart of Namibia's desert landscape, 
            where luxury meets adventure.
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
              onClick={() => navigate("/book")}
              className="text-lg px-8 py-4"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Book Your Stay
            </Button>
            <Button 
              size="lg" 
              variant="hero"
              onClick={() => navigate("/rooms")}
              className="text-lg px-8 py-4"
            >
              Explore Rooms
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Desert Views</h3>
              <p className="text-sm opacity-80">
                Panoramic views of Namibia's stunning desert landscape
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Luxury Amenities</h3>
              <p className="text-sm opacity-80">
                Premium facilities and personalized service
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">Adventure Ready</h3>
              <p className="text-sm opacity-80">
                Perfect base for exploring Namibian attractions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;