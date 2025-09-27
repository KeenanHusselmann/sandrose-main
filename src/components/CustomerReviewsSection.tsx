import { useState, useEffect } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  review: string;
  date: string;
  initials: string;
}

const CustomerReviewsSection = () => {
  const [currentReview, setCurrentReview] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const reviews: Review[] = [
    {
      id: "1",
      name: "Alessandro Romano",
      location: "Milan, Italy",
      rating: 5,
      review: "Absolutely magnificent! The Italian architecture feels so authentic, like being transported to a Tuscan villa. The attention to detail in every room is extraordinary. The staff's hospitality made our anniversary truly unforgettable.",
      date: "August 2025",
      initials: "AR"
    },
    {
      id: "2", 
      name: "Sophia Martinez",
      location: "Barcelona, Spain",
      rating: 5,
      review: "Sand Rose exceeded all our expectations. The luxury suites are impeccably designed with such elegant Latin touches. The personalized service and refined atmosphere made our stay feel like royalty. We'll definitely return!",
      date: "July 2025",
      initials: "SM"
    },
    {
      id: "3",
      name: "Marcus & Elena Thompson",
      location: "London, UK", 
      rating: 5,
      review: "The most sophisticated guesthouse we've ever experienced. Every detail speaks of refined elegance - from the Italian stonework to the exquisite furnishings. The perfect romantic getaway with world-class amenities.",
      date: "September 2025",
      initials: "MT"
    },
    {
      id: "4",
      name: "Giovanni Rossi",
      location: "Florence, Italy",
      rating: 5,
      review: "As an Italian, I can say this place truly captures the essence of our architectural heritage. The fusion of luxury and authenticity is remarkable. Sand Rose is a jewel that honors Italian craftsmanship beautifully.",
      date: "June 2025",
      initials: "GR"
    },
    {
      id: "5",
      name: "Isabella Chen",
      location: "Singapore",
      rating: 5,
      review: "Extraordinary attention to detail and impeccable service. The Italian hospitality is genuine and warm. Every moment felt special, from the beautifully appointed suites to the personalized dining experiences.",
      date: "August 2025",
      initials: "IC"
    }
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % reviews.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [isAutoPlaying, reviews.length]);

  const nextReview = () => {
    setCurrentReview((prev) => (prev + 1) % reviews.length);
    setIsAutoPlaying(false);
  };

  const prevReview = () => {
    setCurrentReview((prev) => (prev - 1 + reviews.length) % reviews.length);
    setIsAutoPlaying(false);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <section className="py-20 bg-gradient-to-br from-amber-50/50 to-orange-50/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-800">
            Guest Experiences
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover what our distinguished guests say about their stay at Sand Rose
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Main Review Card */}
          <div className="relative overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentReview * 100}%)` }}
            >
              {reviews.map((review, index) => (
                <div key={review.id} className="w-full flex-shrink-0 px-4">
                  <Card className="shadow-xl border-2 border-amber-200/50 bg-white/90 backdrop-blur-sm">
                    <CardContent className="p-8 md:p-12">
                      <div className="flex items-center justify-center mb-6">
                        <Quote className="h-12 w-12 text-amber-600/30" />
                      </div>
                      
                      <div className="text-center mb-8">
                        <div className="flex justify-center mb-4">
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-lg md:text-xl text-gray-700 leading-relaxed font-light italic">
                          "{review.review}"
                        </p>
                      </div>

                      <div className="flex items-center justify-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-gradient-to-br from-amber-100 to-orange-100 text-amber-800 font-semibold">
                            {review.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-center">
                          <div className="font-semibold text-gray-800">{review.name}</div>
                          <div className="text-sm text-gray-600">{review.location}</div>
                          <div className="text-xs text-gray-500">{review.date}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <Button
            variant="ghost"
            size="icon"
            onClick={prevReview}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-gradient-to-r from-amber-600/20 to-orange-600/20 hover:from-amber-600/30 hover:to-orange-600/30 backdrop-blur-sm shadow-md border border-amber-200/50"
          >
            <ChevronLeft className="h-6 w-6 text-amber-700" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={nextReview}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-gradient-to-r from-amber-600/20 to-orange-600/20 hover:from-amber-600/30 hover:to-orange-600/30 backdrop-blur-sm shadow-md border border-amber-200/50"
          >
            <ChevronRight className="h-6 w-6 text-amber-700" />
          </Button>

          {/* Indicators */}
          <div className="flex justify-center space-x-2 mt-8">
            {reviews.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentReview(index);
                  setIsAutoPlaying(false);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentReview ? 'bg-amber-600' : 'bg-amber-600/30'
                }`}
              />
            ))}
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 text-center">
            <div>
              <div className="text-3xl font-bold text-amber-600 mb-2">5.0</div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-600 mb-2">500+</div>
              <div className="text-sm text-gray-600">Happy Guests</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-600 mb-2">98%</div>
              <div className="text-sm text-gray-600">Return Rate</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomerReviewsSection;
