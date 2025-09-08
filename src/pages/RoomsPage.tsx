import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, Wifi, Car, Coffee, Waves, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";

interface Room {
  id: string;
  name: string;
  description: string;
  price: number;
  maxGuests: number;
  size: string;
  amenities: string[];
  images: string[];
  features: string[];
  availability: boolean;
}

const rooms: Room[] = [
  {
    id: "desert-suite",
    name: "Desert Suite",
    description: "Our flagship suite featuring panoramic desert views, a private terrace, and luxurious amenities. Perfect for couples seeking an intimate desert escape.",
    price: 1200,
    maxGuests: 2,
    size: "65 m²",
    amenities: ["Private Terrace", "Desert View", "King Bed", "Mini Bar", "Air Conditioning"],
    images: ["/src/assets/desert-suite.jpg"],
    features: ["Private bathroom with bathtub", "Work desk", "Safe", "Complimentary WiFi"],
    availability: true
  },
  {
    id: "oasis-room",
    name: "Oasis Room",
    description: "A tranquil retreat with garden views and modern comfort. Ideal for business travelers or couples who appreciate understated elegance.",
    price: 850,
    maxGuests: 2,
    size: "45 m²",
    amenities: ["Garden View", "Queen Bed", "Work Space", "Air Conditioning"],
    images: ["/src/assets/oasis-room.jpg"],
    features: ["Private bathroom with shower", "Coffee machine", "Safe", "Complimentary WiFi"],
    availability: true
  },
  {
    id: "savanna-villa",
    name: "Savanna Villa",
    description: "Spacious family accommodation with separate living area and stunning savanna views. Perfect for families or small groups.",
    price: 1800,
    maxGuests: 4,
    size: "85 m²",
    amenities: ["Savanna View", "Living Area", "Two Bedrooms", "Kitchen", "Private Garden"],
    images: ["/src/assets/savanna-villa.jpg"],
    features: ["Full kitchen", "Separate living room", "Two bathrooms", "Private entrance"],
    availability: true
  }
];

export default function RoomsPage() {
  const navigate = useNavigate();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  const handleBookRoom = (roomId: string) => {
    navigate(`/book?room=${roomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
            Our Luxury Accommodations
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Choose from our carefully curated selection of rooms and suites, each designed to provide 
            the perfect blend of comfort and authentic Namibian hospitality.
          </p>
        </div>
      </section>

      {/* Rooms Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 max-w-6xl mx-auto">
            {rooms.map((room, index) => (
              <Card 
                key={room.id} 
                className={`overflow-hidden shadow-luxury hover:shadow-elegant transition-all duration-500 ${
                  selectedRoom === room.id ? 'ring-2 ring-primary' : ''
                }`}
              >
                <div className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-0`}>
                  {/* Image Section */}
                  <div className="lg:w-1/2">
                    <div className="relative h-64 lg:h-full min-h-[400px]">
                      <img 
                        src={room.images[0]} 
                        alt={room.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                      {!room.availability && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Badge variant="destructive" className="text-lg px-4 py-2">
                            Currently Unavailable
                          </Badge>
                        </div>
                      )}
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-luxury-gold text-foreground font-semibold">
                          From ${room.price}/night
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
                    <CardHeader className="p-0 mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="text-3xl font-bold text-foreground">
                          {room.name}
                        </CardTitle>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-luxury-gold fill-current" />
                          ))}
                        </div>
                      </div>
                      <CardDescription className="text-lg leading-relaxed">
                        {room.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="p-0 space-y-6">
                      {/* Room Details */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4 text-primary" />
                          <span>Up to {room.maxGuests} guests</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="h-4 w-4 text-primary">📐</span>
                          <span>{room.size}</span>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div>
                        <h4 className="font-semibold mb-3 text-foreground">Key Amenities</h4>
                        <div className="flex flex-wrap gap-2">
                          {room.amenities.map((amenity) => (
                            <Badge key={amenity} variant="secondary" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Features */}
                      <div>
                        <h4 className="font-semibold mb-3 text-foreground">Features</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {room.features.map((feature) => (
                            <li key={feature} className="flex items-center space-x-2">
                              <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Booking Actions */}
                      <div className="pt-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-2xl font-bold text-foreground">
                              ${room.price}
                            </span>
                            <span className="text-muted-foreground ml-2">per night</span>
                          </div>
                        </div>
                        
                        <div className="flex gap-3">
                          <Button 
                            onClick={() => handleBookRoom(room.id)}
                            disabled={!room.availability}
                            className="flex-1"
                            size="lg"
                          >
                            <Calendar className="h-4 w-4 mr-2" />
                            {room.availability ? 'Book Now' : 'Unavailable'}
                          </Button>
                          <Button 
                            variant="outline" 
                            size="lg"
                            onClick={() => setSelectedRoom(selectedRoom === room.id ? null : room.id)}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* General Amenities Section */}
          <div className="mt-20 text-center">
            <h2 className="text-3xl font-bold mb-8 text-foreground">Guesthouse Amenities</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="flex flex-col items-center space-y-2">
                <Wifi className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Free WiFi</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <Car className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Free Parking</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <Coffee className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Continental Breakfast</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <Waves className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Swimming Pool</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScrollToTopButton />
    </div>
  );
}
