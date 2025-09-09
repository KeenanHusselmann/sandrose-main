import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, Wifi, Car, Coffee, Waves, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { PageNavigation } from "@/components/PageNavigation";
import { supabase } from "@/integrations/supabase/client";

interface Room {
  id: string;
  name: string;
  description: string;
  price_per_night: number;
  capacity: number;
  amenities: string[];
  images: string[];
  is_available: boolean;
  created_at?: string;
  updated_at?: string;
}

// Static fallback data
const staticRooms: Room[] = [
  {
    id: "desert-suite",
    name: "Desert Suite",
    description: "Our flagship suite featuring panoramic desert views, a private terrace, and luxurious amenities. Perfect for couples seeking an intimate desert escape.",
    price_per_night: 450,
    capacity: 2,
    amenities: ["Private Terrace", "Desert View", "King Bed", "Mini Bar", "Air Conditioning"],
    images: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&crop=center"],
    is_available: true
  },
  {
    id: "oasis-room",
    name: "Oasis Room",
    description: "A tranquil retreat with garden views and modern comfort. Ideal for business travelers or couples who appreciate understated elegance.",
    price_per_night: 350,
    capacity: 2,
    amenities: ["Garden View", "Queen Bed", "Work Space", "Air Conditioning"],
    images: ["https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&h=600&fit=crop&crop=center"],
    is_available: true
  },
  {
    id: "savanna-villa",
    name: "Savanna Villa",
    description: "Spacious family accommodation with separate living area and stunning savanna views. Perfect for families or small groups.",
    price_per_night: 650,
    capacity: 4,
    amenities: ["Savanna View", "Living Area", "Two Bedrooms", "Kitchen", "Private Garden"],
    images: ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&crop=center"],
    is_available: true
  }
];

export default function RoomsPage() {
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
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching rooms:', error);
        // Fallback to static data
        setRooms(staticRooms);
      } else {
        setRooms(data || staticRooms);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      // Fallback to static data
      setRooms(staticRooms);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (room: Room) => {
    if (room.images && room.images.length > 0) {
      const imageUrl = room.images[0];
      
      // If it's already a full URL (http/https), return as is
      if (imageUrl.startsWith('http')) {
        return imageUrl;
      }
      
      // If it's a supabase storage path, construct the full URL
      if (imageUrl.includes('room-images/')) {
        return supabase.storage.from('room-images').getPublicUrl(imageUrl).data.publicUrl;
      }
      
      // For placeholder images without proper URLs, use default image
      if (!imageUrl.includes('/') || imageUrl.includes('.jpg') || imageUrl.includes('.png')) {
        // Use a default hotel room image from Unsplash based on room name
        if (room.name.toLowerCase().includes('desert')) {
          return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&crop=center';
        } else if (room.name.toLowerCase().includes('savanna')) {
          return 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&crop=center';
        } else if (room.name.toLowerCase().includes('oasis')) {
          return 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&h=600&fit=crop&crop=center';
        }
        // Generic hotel room fallback
        return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop&crop=center';
      }
      
      // For local assets, construct the path
      return imageUrl;
    }
    
    // Default fallback image
    return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop&crop=center';
  };

  const handleBookRoom = (roomId: string) => {
    navigate(`/book?room=${roomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-start mb-6">
            <PageNavigation showBack={true} showHome={true} className="mb-4" />
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
              Our Luxury Accommodations
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose from our carefully curated selection of rooms and suites, each designed to provide 
              the perfect blend of comfort and authentic Namibian hospitality.
            </p>
          </div>
        </div>
      </section>

      {/* Rooms Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid gap-12 max-w-6xl mx-auto">
              {rooms.map((room, index) => (
                <Card 
                  key={room.id} 
                  className="overflow-hidden shadow-luxury hover:shadow-elegant transition-all duration-500"
                >
                  <div className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-0`}>
                    {/* Image Section */}
                    <div className="lg:w-1/2">
                      <div className="relative h-64 lg:h-full min-h-[400px]">
                        <img 
                          src={getImageUrl(room)}
                          alt={room.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder.svg";
                          }}
                        />
                        {!room.is_available && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Badge variant="destructive" className="text-lg px-4 py-2">
                              Currently Unavailable
                            </Badge>
                          </div>
                        )}
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-luxury-gold text-foreground font-semibold">
                            From ${room.price_per_night}/night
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
                            <span>Up to {room.capacity} guests</span>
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

                        {/* Booking Actions */}
                        <div className="pt-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-2xl font-bold text-foreground">
                                ${room.price_per_night}
                              </span>
                              <span className="text-muted-foreground ml-2">per night</span>
                            </div>
                          </div>
                          
                          <Button 
                            onClick={() => handleBookRoom(room.id)}
                            disabled={!room.is_available}
                            className="w-full"
                            size="lg"
                          >
                            <Calendar className="h-4 w-4 mr-2" />
                            {room.is_available ? 'Book Now' : 'Unavailable'}
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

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
