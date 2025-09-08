import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Wifi, Coffee, Car, Star, ArrowRight, LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import desertSuite from "@/assets/desert-suite.jpg";
import savannaVilla from "@/assets/savanna-villa.jpg";
import oasisRoom from "@/assets/oasis-room.jpg";

interface Room {
  id: string;
  name: string;
  description: string;
  capacity: number;
  price_per_night: number;
  amenities: string[];
  images: string[];
}

const RoomsSection = () => {
  const navigate = useNavigate();

  // Static room data for now
  const rooms: Room[] = [
    {
      id: "1",
      name: "Tuscany Suite",
      description: "Elegant suite with Italian marble finishes and Mediterranean charm",
      capacity: 2,
      price_per_night: 450,
      amenities: ["WiFi", "Mini bar", "Private bathroom", "Air conditioning", "Balcony"],
      images: [desertSuite]
    },
    {
      id: "2",
      name: "Roma Villa",
      description: "Spacious villa featuring authentic Latin architecture and luxury amenities",
      capacity: 4,
      price_per_night: 750,
      amenities: ["WiFi", "Private bathroom", "Air conditioning", "Kitchen", "Terrace"],
      images: [savannaVilla]
    },
    {
      id: "3",
      name: "Venetian Room",
      description: "Intimate room with Venetian-inspired décor and romantic ambiance",
      capacity: 2,
      price_per_night: 350,
      amenities: ["WiFi", "Mini bar", "Private bathroom", "Air conditioning"],
      images: [oasisRoom]
    }
  ];

  const roomImages: { [key: string]: string } = {
    "Tuscany Suite": desertSuite,
    "Roma Villa": savannaVilla,
    "Venetian Room": oasisRoom,
  };

  const amenityIcons: { [key: string]: LucideIcon } = {
    "WiFi": Wifi,
    "Mini bar": Coffee,
    "Private bathroom": Users,
    "Air conditioning": Star,
    "Parking": Car,
    "Kitchen": Coffee,
    "Balcony": Star,
    "Terrace": Star,
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Italian Luxury Suites
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Each suite is elegantly crafted with authentic Italian design elements,
            offering sophisticated comfort and timeless Mediterranean elegance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {rooms.map((room) => {
            const IconComponent = amenityIcons[room.amenities[0]] || Star;
            
            return (
              <Card key={room.id} className="overflow-hidden hover:shadow-luxury transition-all duration-300 group">
                <div className="relative overflow-hidden">
                  <img
                    src={roomImages[room.name] || desertSuite}
                    alt={room.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge variant="secondary" className="bg-white/90 text-primary">
                      <Users className="h-3 w-3 mr-1" />
                      {room.capacity} guests
                    </Badge>
                  </div>
                </div>

                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl mb-2">{room.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {room.description}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        ${room.price_per_night}
                      </div>
                      <div className="text-sm text-muted-foreground">per night</div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {room.amenities.slice(0, 4).map((amenity) => {
                      const Icon = amenityIcons[amenity] || Star;
                      return (
                        <div key={amenity} className="flex items-center space-x-1 text-xs text-muted-foreground">
                          <Icon className="h-3 w-3" />
                          <span>{amenity}</span>
                        </div>
                      );
                    })}
                    {room.amenities.length > 4 && (
                      <span className="text-xs text-muted-foreground">
                        +{room.amenities.length - 4} more
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <Button 
                      variant="elegant" 
                      className="flex-1"
                      onClick={() => navigate(`/book?room=${room.id}`)}
                    >
                      Book Now
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => navigate(`/rooms/${room.id}`)}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => navigate("/rooms")}
          >
            View All Rooms
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default RoomsSection;