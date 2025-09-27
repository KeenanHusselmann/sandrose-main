import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, Wifi, Car, Coffee, Waves, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { BottomHomeButton } from "@/components/BottomHomeButton";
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
      <section 
        className="relative py-20 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(251, 146, 60, 0.15) 50%, rgba(245, 158, 11, 0.05) 100%), url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"%3E%3Cpath fill="%23f59e0b" fill-opacity="0.03" d="M0 0h1600v900H0z"/%3E%3Cpath fill="%23fb923c" fill-opacity="0.02" d="M0 0h800v450H0zM800 450h800v450H800z"/%3E%3C/svg%3E')`
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-amber-600/10 via-transparent to-orange-600/10"></div>
        <div className="relative max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 border-amber-200 px-4 py-2 shadow-sm" variant="secondary">
            <Calendar className="h-4 w-4 mr-2" />
            Luxury Accommodations
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-600">
            Our Rooms & Suites
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Choose from our carefully curated selection of rooms and suites, each designed to provide 
            the perfect blend of comfort and authentic Namibian hospitality.
          </p>
        </div>
      </section>

      {/* Rooms Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div>
            </div>
          ) : (
            <div className="grid gap-12 max-w-6xl mx-auto">
              {rooms.map((room, index) => (
                <Card 
                  key={room.id} 
                  className="overflow-hidden border-2 border-amber-200/50 hover:border-amber-300/70 shadow-xl hover:shadow-2xl transition-all duration-500 bg-white/90 backdrop-blur-sm"
                >
                  <div className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-0`}>
                    {/* Image Section */}
                    <div className="lg:w-1/2">
                      <div className="relative h-64 lg:h-full min-h-[400px] overflow-hidden">
                        <img 
                          src={getImageUrl(room)}
                          alt={room.name}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder.svg";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        {!room.is_available && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                            <Badge variant="destructive" className="text-lg px-6 py-3 bg-red-600/90 backdrop-blur-sm">
                              Currently Unavailable
                            </Badge>
                          </div>
                        )}
                        <div className="absolute top-6 left-6">
                          <Badge className="bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold px-4 py-2 shadow-lg">
                            From ${room.price_per_night}/night
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
                      <CardHeader className="p-0 mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <CardTitle className="text-3xl font-bold text-gray-800">
                            {room.name}
                          </CardTitle>
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                            ))}
                          </div>
                        </div>
                        <CardDescription className="text-lg leading-relaxed text-gray-600">
                          {room.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="p-0 space-y-6">
                        {/* Room Details */}
                        <div className="grid grid-cols-2 gap-6 text-sm">
                          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200/50">
                            <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-2 rounded-full shadow-sm">
                              <Users className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">Capacity</div>
                              <div className="text-gray-600">Up to {room.capacity} guests</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200/50">
                            <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-2 rounded-full shadow-sm">
                              <Wifi className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">Connectivity</div>
                              <div className="text-gray-600">Free High-Speed WiFi</div>
                            </div>
                          </div>
                        </div>

                        {/* Amenities */}
                        <div>
                          <h4 className="font-semibold mb-4 text-gray-800 flex items-center">
                            <Coffee className="h-4 w-4 mr-2 text-amber-600" />
                            Key Amenities
                          </h4>
                          <div className="grid grid-cols-2 gap-2">
                            {room.amenities.map((amenity) => (
                              <div key={amenity} className="flex items-center space-x-2 p-2 bg-amber-50/50 rounded border border-amber-200/30">
                                <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                                <span className="text-sm font-medium text-gray-700">{amenity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Booking Actions */}
                        <div className="pt-6 space-y-4 border-t border-amber-200/30">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-3xl font-bold text-gray-800">
                                ${room.price_per_night}
                              </span>
                              <span className="text-gray-600 ml-2 font-medium">per night</span>
                            </div>
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                              Best Rate Guarantee
                            </Badge>
                          </div>
                          
                          <Button 
                            onClick={() => handleBookRoom(room.id)}
                            disabled={!room.is_available}
                            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg disabled:opacity-50 py-3 transition-all duration-300"
                            size="lg"
                          >
                            <Calendar className="h-5 w-5 mr-2" />
                            {room.is_available ? 'Book This Room' : 'Currently Unavailable'}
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
            <h2 className="text-3xl font-bold mb-8 text-gray-800">Guesthouse Amenities</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="flex flex-col items-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/50 shadow-sm">
                <Wifi className="h-8 w-8 text-amber-600" />
                <span className="text-sm font-medium text-gray-700">Free WiFi</span>
              </div>
              <div className="flex flex-col items-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/50 shadow-sm">
                <Car className="h-8 w-8 text-amber-600" />
                <span className="text-sm font-medium text-gray-700">Free Parking</span>
              </div>
              <div className="flex flex-col items-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/50 shadow-sm">
                <Coffee className="h-8 w-8 text-amber-600" />
                <span className="text-sm font-medium text-gray-700">Continental Breakfast</span>
              </div>
              <div className="flex flex-col items-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/50 shadow-sm">
                <Waves className="h-8 w-8 text-amber-600" />
                <span className="text-sm font-medium text-gray-700">Swimming Pool</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScrollToTopButton />
      <BottomHomeButton />
      {/* Add bottom padding for mobile to prevent overlap */}
      <div className="h-20 md:hidden"></div>
    </div>
  );
}
