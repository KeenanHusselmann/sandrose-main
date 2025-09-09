import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Wifi, Coffee, Car, Star, ArrowRight, LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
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
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching rooms:', error);
        // Fallback to static data if database fails
        setRooms(staticRooms);
      } else {
        setRooms(data || []);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      // Fallback to static data if database fails
      setRooms(staticRooms);
    } finally {
      setLoading(false);
    }
  };

  // Static room data as fallback
  const staticRooms: Room[] = [
    {
      id: "1",
      name: "Desert Suite",
      description: "Luxurious suite with panoramic desert views and private terrace",
      capacity: 2,
      price_per_night: 450,
      amenities: ["WiFi", "Mini bar", "Private bathroom", "Air conditioning", "Balcony"],
      images: [desertSuite]
    },
    {
      id: "2",
      name: "Savanna Villa",
      description: "Spacious villa perfect for families with connecting rooms",
      capacity: 4,
      price_per_night: 650,
      amenities: ["WiFi", "Private bathroom", "Air conditioning", "Kitchen", "Terrace"],
      images: [savannaVilla]
    },
    {
      id: "3",
      name: "Oasis Room",
      description: "Intimate room with garden views and modern amenities",
      capacity: 2,
      price_per_night: 350,
      amenities: ["WiFi", "Mini bar", "Private bathroom", "Air conditioning"],
      images: [oasisRoom]
    }
  ];

  const roomImages: { [key: string]: string } = {
    "Desert Suite": desertSuite,
    "Savanna Villa": savannaVilla,
    "Oasis Room": oasisRoom,
  };

  const getImageUrl = (room: Room) => {
    // If room has images from Supabase storage, use the first one
    if (room.images && room.images.length > 0 && room.images[0].startsWith('http')) {
      return room.images[0];
    }
    // Fallback to static images based on room name
    return roomImages[room.name] || desertSuite;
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
            Luxury Accommodation
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience the finest luxury accommodations at Sand Rose Guesthouse,
            where comfort meets elegance in the heart of Namibia.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => {
              const IconComponent = amenityIcons[room.amenities[0]] || Star;
              
              return (
                <Card key={room.id} className="overflow-hidden hover:shadow-luxury transition-all duration-300 group">
                  <div className="relative overflow-hidden">
                    <img
                      src={getImageUrl(room)}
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

                    <Button 
                      variant="elegant" 
                      className="w-full"
                      onClick={() => navigate(`/book?room=${room.id}`)}
                    >
                      Book Now
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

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