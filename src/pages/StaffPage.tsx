import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import SandRoseLogo from "@/components/SandRoseLogo";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { localBookingService, bookingEvents, type BookingData } from "@/lib/localBookingService";
import {
  Users,
  Calendar,
  LogOut,
  Eye,
  Home,
  Bed,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  User,
  AlertCircle,
  Globe,
  Wifi,
  Tv,
  Car,
  Coffee
} from "lucide-react";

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
  bookingComId?: string;
}

interface Booking {
  id: string;
  guest_name: string;
  email: string;
  phone?: string;
  check_in: string;
  check_out: string;
  room_id: string;
  room_name: string;
  guests: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_amount: number;
  special_requests?: string;
  booking_source: 'direct' | 'booking_com' | 'other';
  created_at: string;
}

const StaffPage = () => {
  const [user, setUser] = useState<any>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [todayBookings, setTodayBookings] = useState({
    checkIns: 0,
    checkOuts: 0,
    currentGuests: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkUser();
    loadData();

    // Set up real-time subscription for Supabase bookings
    const bookingsSubscription = supabase
      .channel('staff-bookings-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'bookings'
      }, (payload) => {
        console.log('Staff: Booking change detected:', payload);
        
        if (payload.eventType === 'INSERT') {
          setBookings(prev => [payload.new as Booking, ...prev]);
          toast({
            title: "New Booking Received!",
            description: `${payload.new.guest_name} just made a booking for ${payload.new.room_name}`,
          });
        } else if (payload.eventType === 'UPDATE') {
          setBookings(prev => prev.map(booking => 
            booking.id === payload.new.id ? payload.new as Booking : booking
          ));
        } else if (payload.eventType === 'DELETE') {
          setBookings(prev => prev.filter(booking => booking.id !== payload.old.id));
        }
      })
      .subscribe();

    // Set up localStorage event listeners for real-time updates
    const handleBookingCreated = (newBooking: BookingData) => {
      console.log('Staff: New booking received via localStorage:', newBooking);
      setBookings(prev => [newBooking as Booking, ...prev]);
      toast({
        title: "New Booking Received!",
        description: `${newBooking.guest_name} just made a booking for ${newBooking.room_name}`,
      });
    };

    const handleBookingUpdated = (updatedBooking: BookingData) => {
      console.log('Staff: Booking updated via localStorage:', updatedBooking);
      setBookings(prev => prev.map(booking => 
        booking.id === updatedBooking.id ? updatedBooking as Booking : booking
      ));
    };

    const handleBookingDeleted = (data: { id: string }) => {
      console.log('Staff: Booking deleted via localStorage:', data);
      setBookings(prev => prev.filter(booking => booking.id !== data.id));
    };

    // Subscribe to localStorage events
    bookingEvents.on('booking_created', handleBookingCreated);
    bookingEvents.on('booking_updated', handleBookingUpdated);
    bookingEvents.on('booking_deleted', handleBookingDeleted);

    // Cleanup subscriptions on unmount
    return () => {
      supabase.removeChannel(bookingsSubscription);
      bookingEvents.off('booking_created', handleBookingCreated);
      bookingEvents.off('booking_updated', handleBookingUpdated);
      bookingEvents.off('booking_deleted', handleBookingDeleted);
    };
  }, []);

  // Recalculate today's stats whenever bookings change
  useEffect(() => {
    if (bookings.length > 0) {
      calculateTodayStats();
      // Update room availability when bookings change
      loadRooms();
    }
  }, [bookings]);

  // Helper function to get current booking for a room
  const getRoomCurrentBooking = (roomId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.find(booking => 
      booking.room_id === roomId && 
      booking.check_in <= today && 
      booking.check_out > today && 
      booking.status === 'confirmed'
    );
  };

  // Helper function to get upcoming booking for a room
  const getRoomUpcomingBooking = (roomId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.find(booking => 
      booking.room_id === roomId && 
      booking.check_in > today && 
      ['confirmed', 'pending'].includes(booking.status)
    );
  };

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/admin/login");
      return;
    }
    setUser(user);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadRooms(),
        loadBookings()
      ]);
      calculateTodayStats();
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load staff data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadRooms = async () => {
    try {
      // Try to load from Supabase first
      try {
        const { data, error } = await supabase
          .from('rooms')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          const formattedRooms = data.map(room => ({
            id: room.id,
            name: room.name,
            description: room.description,
            price: room.price_per_night,
            maxGuests: room.max_guests,
            size: room.size,
            amenities: room.amenities || [],
            images: room.image_urls || [],
            features: room.features || [],
            availability: room.is_available,
            bookingComId: room.booking_com_id
          }));
          setRooms(formattedRooms);
          return;
        }
      } catch (supabaseError) {
        console.warn('Supabase not available, using default rooms:', supabaseError);
      }

      // Fallback to default rooms with dynamic availability based on bookings
      const defaultRooms = [
        {
          id: 'desert-suite',
          name: 'Desert Suite',
          description: 'Our flagship suite featuring panoramic desert views, a private terrace, and luxurious amenities.',
          price: 1200,
          maxGuests: 2,
          size: '65 m²',
          amenities: ['Private Terrace', 'Desert View', 'King Bed', 'Mini Bar', 'Air Conditioning', 'WiFi', 'TV'],
          images: ['/src/assets/desert-suite.jpg'],
          features: ['Private bathroom with bathtub', 'Work desk', 'Safe', 'Complimentary WiFi'],
          availability: true,
          bookingComId: 'sr_desert_001'
        },
        {
          id: 'oasis-room',
          name: 'Oasis Room',
          description: 'A tranquil retreat with garden views and modern comfort.',
          price: 850,
          maxGuests: 2,
          size: '45 m²',
          amenities: ['Garden View', 'Queen Bed', 'Work Space', 'Air Conditioning', 'WiFi', 'Coffee Machine'],
          images: ['/src/assets/oasis-room.jpg'],
          features: ['Private bathroom with shower', 'Coffee machine', 'Safe', 'Complimentary WiFi'],
          availability: true,
          bookingComId: 'sr_oasis_002'
        },
        {
          id: 'savanna-villa',
          name: 'Savanna Villa',
          description: 'Spacious family accommodation with separate living area.',
          price: 1800,
          maxGuests: 4,
          size: '85 m²',
          amenities: ['Savanna View', 'Living Area', 'Two Bedrooms', 'Kitchen', 'Private Garden', 'WiFi', 'TV'],
          images: ['/src/assets/savanna-villa.jpg'],
          features: ['Full kitchen', 'Separate living room', 'Two bathrooms', 'Private entrance'],
          availability: true,
          bookingComId: 'sr_savanna_003'
        }
      ];

      // Update availability based on current bookings
      const today = new Date().toISOString().split('T')[0];
      const updatedRooms = defaultRooms.map(room => {
        const currentBooking = bookings.find(booking => 
          booking.room_id === room.id && 
          booking.check_in <= today && 
          booking.check_out > today && 
          booking.status === 'confirmed'
        );
        return {
          ...room,
          availability: !currentBooking
        };
      });

      setRooms(updatedRooms);
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
  };

  const loadBookings = async () => {
    try {
      console.log('Staff: Loading bookings from Supabase...');
      
      // Try Supabase first, fallback to localStorage
      try {
        // Load bookings with guest and room information
        const { data, error } = await supabase
          .from('bookings')
          .select(`
            *,
            guests (
              full_name,
              email,
              phone
            ),
            rooms (
              name
            )
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        if (data && data.length > 0) {
          // Convert Supabase data to our format
          const formattedBookings = data.map(booking => ({
            id: booking.id,
            guest_name: booking.guests?.full_name || 'Unknown Guest',
            email: booking.guests?.email || '',
            phone: booking.guests?.phone || '',
            check_in: booking.check_in_date,
            check_out: booking.check_out_date,
            room_id: booking.room_id,
            room_name: booking.rooms?.name || 'Unknown Room',
            guests: booking.guests_count,
            status: booking.status,
            total_amount: booking.total_amount,
            special_requests: booking.special_requests,
            booking_source: booking.booking_source || 'direct',
            created_at: booking.created_at
          }));

          setBookings(formattedBookings);
          console.log('Staff: Loaded bookings from Supabase:', formattedBookings);
          return;
        }
      } catch (supabaseError) {
        console.warn('Staff: Supabase not available, using localStorage:', supabaseError);
      }

      // Fallback to localStorage
      const localBookings = localBookingService.getAllBookings();
      setBookings(localBookings as Booking[]);
      console.log('Staff: Loaded bookings from localStorage:', localBookings);
    } catch (error) {
      console.error('Staff: Error loading bookings:', error);
    }
  };

  const calculateTodayStats = () => {
    const today = new Date().toISOString().split('T')[0];
    
    const checkIns = bookings.filter(b => b.check_in === today && b.status === 'confirmed').length;
    const checkOuts = bookings.filter(b => b.check_out === today && b.status === 'confirmed').length;
    const currentGuests = bookings.filter(b => 
      b.check_in <= today && 
      b.check_out > today && 
      b.status === 'confirmed'
    ).reduce((sum, b) => sum + b.guests, 0);

    setTodayBookings({
      checkIns,
      checkOuts,
      currentGuests
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSourceIcon = (source: Booking['booking_source']) => {
    switch (source) {
      case 'booking_com': return <ExternalLink className="h-4 w-4" />;
      case 'direct': return <Home className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getTodayCheckIns = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(b => b.check_in === today && ['confirmed', 'pending'].includes(b.status));
  };

  const getTodayCheckOuts = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(b => b.check_out === today && b.status === 'confirmed');
  };

  const getCurrentGuests = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(b => 
      b.check_in <= today && 
      b.check_out > today && 
      b.status === 'confirmed'
    );
  };

  const getUpcomingArrivals = () => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    return bookings.filter(b => 
      (b.check_in === tomorrow.toISOString().split('T')[0] || 
       (b.check_in > today && b.check_in <= tomorrowStr)) && 
      ['confirmed', 'pending'].includes(b.status)
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading staff dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center py-4 sm:py-6 space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <SandRoseLogo size="md" />
              <div className="text-center sm:text-left">
                <div className="text-lg sm:text-xl font-semibold text-foreground">Staff Dashboard</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Sand Rose Guesthouse Operations</div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="flex items-center space-x-2 w-full sm:w-auto"
                size="sm"
              >
                <Home className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="w-full sm:w-auto"
                size="sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Today's Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Check-ins Today</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{todayBookings.checkIns}</div>
              <p className="text-xs text-muted-foreground">guests arriving</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Check-outs Today</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{todayBookings.checkOuts}</div>
              <p className="text-xs text-muted-foreground">guests departing</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Guests</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{todayBookings.currentGuests}</div>
              <p className="text-xs text-muted-foreground">in house</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="today" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-none lg:flex">
            <TabsTrigger value="today" className="text-xs sm:text-sm">
              <Calendar className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Today's Operations</span>
              <span className="sm:hidden">Today</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="text-xs sm:text-sm">
              <User className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">All Bookings</span>
              <span className="sm:hidden">Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="rooms" className="text-xs sm:text-sm">
              <Bed className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Room Status</span>
              <span className="sm:hidden">Rooms</span>
            </TabsTrigger>
          </TabsList>

          {/* Today's Operations */}
          <TabsContent value="today" className="space-y-4 sm:space-y-6">
            {/* Check-ins & Check-outs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Today's Check-ins & Check-outs</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {/* Check-ins */}
                  <div>
                    <h4 className="font-semibold mb-3 text-green-700 text-sm sm:text-base">Arrivals Today</h4>
                    <div className="space-y-3">
                      {getTodayCheckIns().map((booking) => (
                        <div key={booking.id} className="p-3 border rounded-lg bg-green-50">
                          <div className="flex flex-col sm:flex-row justify-between items-start space-y-2 sm:space-y-0">
                            <div className="flex-1">
                              <div className="font-semibold text-sm sm:text-base">{booking.guest_name}</div>
                              <div className="text-xs sm:text-sm text-muted-foreground">{booking.room_name}</div>
                              <div className="text-xs sm:text-sm text-muted-foreground">{booking.guests} guests</div>
                              {booking.special_requests && (
                                <div className="mt-2">
                                  <p className="text-xs sm:text-sm font-medium text-yellow-800">Special Requests:</p>
                                  <p className="text-xs sm:text-sm text-yellow-700">{booking.special_requests}</p>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-row sm:flex-col items-center sm:items-end space-x-2 sm:space-x-0 sm:space-y-1">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                              <div className="flex space-x-1">
                                {getSourceIcon(booking.booking_source)}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-2 text-xs sm:text-sm text-muted-foreground space-y-1 sm:space-y-0">
                            {booking.phone && (
                              <span className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {booking.phone}
                              </span>
                            )}
                            <span className="flex items-center">
                              <Mail className="h-3 w-3 mr-1" />
                              {booking.email}
                            </span>
                          </div>
                        </div>
                      ))}
                      {getTodayCheckIns().length === 0 && (
                        <p className="text-xs sm:text-sm text-muted-foreground italic">No check-ins scheduled for today</p>
                      )}
                    </div>
                  </div>

                  {/* Check-outs */}
                  <div>
                    <h4 className="font-semibold mb-3 text-orange-700 text-sm sm:text-base">Departures Today</h4>
                    <div className="space-y-3">
                      {getTodayCheckOuts().map((booking) => (
                        <div key={booking.id} className="p-3 border rounded-lg bg-orange-50">
                          <div className="flex flex-col sm:flex-row justify-between items-start space-y-2 sm:space-y-0">
                            <div className="flex-1">
                              <div className="font-semibold text-sm sm:text-base">{booking.guest_name}</div>
                              <div className="text-xs sm:text-sm text-muted-foreground">{booking.room_name}</div>
                              <div className="text-xs sm:text-sm text-muted-foreground">{booking.guests} guests</div>
                            </div>
                            <div className="flex flex-row sm:flex-col items-center sm:items-end">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-2 text-xs sm:text-sm text-muted-foreground space-y-1 sm:space-y-0">
                            {booking.phone && (
                              <span className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {booking.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                      {getTodayCheckOuts().length === 0 && (
                        <p className="text-xs sm:text-sm text-muted-foreground italic">No check-outs scheduled for today</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Guests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Current Guests</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getCurrentGuests().map((booking) => (
                    <div key={booking.id} className="p-3 border rounded-lg bg-blue-50">
                      <div className="flex flex-col sm:flex-row justify-between items-start space-y-2 sm:space-y-0">
                        <div className="flex-1">
                          <div className="font-semibold text-sm sm:text-base">{booking.guest_name}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">{booking.room_name}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            {booking.guests} guests • Until {booking.check_out}
                          </div>
                          {booking.special_requests && (
                            <div className="mt-2">
                              <p className="text-xs sm:text-sm font-medium text-blue-800">Notes:</p>
                              <p className="text-xs sm:text-sm text-blue-700">{booking.special_requests}</p>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center">
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-2 text-xs sm:text-sm text-muted-foreground space-y-1 sm:space-y-0">
                        {booking.phone && (
                          <span className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {booking.phone}
                          </span>
                        )}
                        <span className="flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {booking.email}
                        </span>
                      </div>
                    </div>
                  ))}
                  {getCurrentGuests().length === 0 && (
                    <p className="text-xs sm:text-sm text-muted-foreground italic">No guests currently in house</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Arrivals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Upcoming Arrivals</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getUpcomingArrivals().map((booking) => (
                    <div key={booking.id} className="p-3 border rounded-lg">
                      <div className="flex flex-col sm:flex-row justify-between items-start space-y-2 sm:space-y-0">
                        <div className="flex-1">
                          <div className="font-semibold text-sm sm:text-base lg:text-lg">{booking.guest_name}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">{booking.room_name}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            Arriving: {booking.check_in} • {booking.guests} guests
                          </div>
                        </div>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {getUpcomingArrivals().length === 0 && (
                    <p className="text-xs sm:text-sm text-muted-foreground italic">No upcoming arrivals</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
              <h3 className="text-lg font-semibold">All Bookings (Read Only)</h3>
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Staff can view but not modify bookings</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col lg:flex-row justify-between items-start space-y-4 lg:space-y-0">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                          <h4 className="font-semibold text-base sm:text-lg">{booking.guest_name}</h4>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                          <div className="flex items-center space-x-1 text-xs sm:text-sm text-muted-foreground">
                            {getSourceIcon(booking.booking_source)}
                            <span>{booking.booking_source === 'booking_com' ? 'Booking.com' : 'Direct'}</span>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p className="flex flex-col sm:flex-row">
                            <span className="font-medium">{booking.email}</span>
                            {booking.phone && (
                              <>
                                <span className="hidden sm:inline"> • </span>
                                <span>{booking.phone}</span>
                              </>
                            )}
                          </p>
                          <p><span className="font-medium">{booking.room_name}</span> • {booking.guests} guests</p>
                          <p>{booking.check_in} to {booking.check_out}</p>
                        </div>
                        {booking.special_requests && (
                          <div className="text-sm">
                            <span className="font-medium">Special Requests: </span>
                            <span className="text-muted-foreground">{booking.special_requests}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start w-full lg:w-auto space-x-4 lg:space-x-0 lg:space-y-2">
                        <div className="text-lg sm:text-xl font-bold">${booking.total_amount.toLocaleString()}</div>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="whitespace-nowrap"
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Booking Details</DialogTitle>
                              <DialogDescription>
                                Complete information for booking {booking.id}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedBooking && (
                              <div className="space-y-6">
                                {/* Guest Information */}
                                <div className="space-y-2">
                                  <h4 className="font-semibold text-base">Guest Information</h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <span className="font-medium">Name:</span> {selectedBooking.guest_name}
                                    </div>
                                    <div>
                                      <span className="font-medium">Email:</span> {selectedBooking.email}
                                    </div>
                                    {selectedBooking.phone && (
                                      <div>
                                        <span className="font-medium">Phone:</span> {selectedBooking.phone}
                                      </div>
                                    )}
                                    <div>
                                      <span className="font-medium">Guests:</span> {selectedBooking.guests}
                                    </div>
                                  </div>
                                </div>

                                {/* Booking Information */}
                                <div className="space-y-2">
                                  <h4 className="font-semibold text-base">Booking Information</h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <span className="font-medium">Room:</span> {selectedBooking.room_name}
                                    </div>
                                    <div>
                                      <span className="font-medium">Status:</span>{" "}
                                      <Badge className={getStatusColor(selectedBooking.status)}>
                                        {selectedBooking.status}
                                      </Badge>
                                    </div>
                                    <div>
                                      <span className="font-medium">Check-in:</span> {selectedBooking.check_in}
                                    </div>
                                    <div>
                                      <span className="font-medium">Check-out:</span> {selectedBooking.check_out}
                                    </div>
                                    <div>
                                      <span className="font-medium">Total Amount:</span> ${selectedBooking.total_amount.toLocaleString()}
                                    </div>
                                    <div>
                                      <span className="font-medium">Source:</span> {selectedBooking.booking_source === 'booking_com' ? 'Booking.com' : 'Direct'}
                                    </div>
                                  </div>
                                </div>

                                {/* Special Requests */}
                                {selectedBooking.special_requests && (
                                  <div className="space-y-2">
                                    <h4 className="font-semibold text-base">Special Requests</h4>
                                    <div className="text-sm bg-muted p-3 rounded-lg">
                                      {selectedBooking.special_requests}
                                    </div>
                                  </div>
                                )}

                                {/* Booking Date */}
                                <div className="space-y-2">
                                  <h4 className="font-semibold text-base">Booking Date</h4>
                                  <div className="text-sm">
                                    {new Date(selectedBooking.created_at).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {bookings.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No bookings found</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Room Status Tab */}
          <TabsContent value="rooms" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
              <h3 className="text-lg font-semibold">Room Status (Read Only)</h3>
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Staff can view but not modify room details</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {rooms.map((room) => {
                const currentBooking = getRoomCurrentBooking(room.id);
                const upcomingBooking = getRoomUpcomingBooking(room.id);
                
                return (
                  <Card key={room.id} className="h-full">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <CardTitle className="text-base sm:text-lg">{room.name}</CardTitle>
                          <CardDescription className="text-xs sm:text-sm">
                            {room.size} • Up to {room.maxGuests} guests
                          </CardDescription>
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                          <Badge variant={room.availability ? "default" : "secondary"} className="text-xs">
                            {room.availability ? "Available" : "Occupied"}
                          </Badge>
                          {currentBooking && (
                            <div className="text-xs text-muted-foreground text-right">
                              {currentBooking.guest_name}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-0">
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{room.description}</p>
                      
                      {/* Current Status */}
                      {currentBooking ? (
                        <div className="space-y-2 p-3 bg-red-50 rounded-lg border border-red-200">
                          <div className="text-xs font-medium text-red-800">Currently Occupied</div>
                          <div className="text-xs text-red-700">
                            <div>Guest: {currentBooking.guest_name}</div>
                            <div>Until: {currentBooking.check_out}</div>
                            <div>Guests: {currentBooking.guests}</div>
                          </div>
                        </div>
                      ) : upcomingBooking ? (
                        <div className="space-y-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <div className="text-xs font-medium text-yellow-800">Next Booking</div>
                          <div className="text-xs text-yellow-700">
                            <div>Guest: {upcomingBooking.guest_name}</div>
                            <div>Arriving: {upcomingBooking.check_in}</div>
                            <div>Status: {upcomingBooking.status}</div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 p-3 bg-green-50 rounded-lg border border-green-200">
                          <div className="text-xs font-medium text-green-800">Available</div>
                          <div className="text-xs text-green-700">
                            Ready for new bookings
                          </div>
                        </div>
                      )}
                      
                      {/* Room Details */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>Price per night:</span>
                          <span className="font-semibold">${room.price}</span>
                        </div>
                        {room.bookingComId && (
                          <div className="flex justify-between text-xs">
                            <span>Booking.com ID:</span>
                            <span className="font-mono text-xs">{room.bookingComId}</span>
                          </div>
                        )}
                      </div>

                      {/* Amenities Preview */}
                      <div className="space-y-2">
                        <div className="text-xs text-muted-foreground">Key Amenities:</div>
                        <div className="flex flex-wrap gap-1">
                          {room.amenities.slice(0, 4).map((amenity, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs px-2 py-0">
                              {amenity}
                            </Badge>
                          ))}
                          {room.amenities.length > 4 && (
                            <Badge variant="secondary" className="text-xs px-2 py-0">
                              +{room.amenities.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* View Details Button */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="w-full text-xs sm:text-sm"
                            onClick={() => setSelectedRoom(room)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{room.name} - Room Details</DialogTitle>
                            <DialogDescription>
                              Complete information and current status for {room.name}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedRoom && (
                            <div className="space-y-6">
                              {/* Room Information */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-base">Room Information</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <span className="font-medium">Size:</span> {selectedRoom.size}
                                  </div>
                                  <div>
                                    <span className="font-medium">Max Guests:</span> {selectedRoom.maxGuests}
                                  </div>
                                  <div>
                                    <span className="font-medium">Price per night:</span> ${selectedRoom.price}
                                  </div>
                                  <div>
                                    <span className="font-medium">Status:</span>{" "}
                                    <Badge variant={selectedRoom.availability ? "default" : "secondary"}>
                                      {selectedRoom.availability ? "Available" : "Occupied"}
                                    </Badge>
                                  </div>
                                  {selectedRoom.bookingComId && (
                                    <div className="sm:col-span-2">
                                      <span className="font-medium">Booking.com ID:</span> {selectedRoom.bookingComId}
                                    </div>
                                  )}
                                </div>
                                <div className="text-sm">
                                  <span className="font-medium">Description:</span>
                                  <p className="text-muted-foreground mt-1">{selectedRoom.description}</p>
                                </div>
                              </div>

                              {/* Current Status */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-base">Current Status</h4>
                                {currentBooking ? (
                                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                                    <div className="font-medium text-red-800 mb-2">Currently Occupied</div>
                                    <div className="text-sm text-red-700 space-y-1">
                                      <div><span className="font-medium">Guest:</span> {currentBooking.guest_name}</div>
                                      <div><span className="font-medium">Check-out:</span> {currentBooking.check_out}</div>
                                      <div><span className="font-medium">Guests:</span> {currentBooking.guests}</div>
                                      <div><span className="font-medium">Contact:</span> {currentBooking.email}</div>
                                      {currentBooking.phone && (
                                        <div><span className="font-medium">Phone:</span> {currentBooking.phone}</div>
                                      )}
                                      {currentBooking.special_requests && (
                                        <div><span className="font-medium">Special Requests:</span> {currentBooking.special_requests}</div>
                                      )}
                                    </div>
                                  </div>
                                ) : upcomingBooking ? (
                                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                    <div className="font-medium text-yellow-800 mb-2">Next Booking</div>
                                    <div className="text-sm text-yellow-700 space-y-1">
                                      <div><span className="font-medium">Guest:</span> {upcomingBooking.guest_name}</div>
                                      <div><span className="font-medium">Check-in:</span> {upcomingBooking.check_in}</div>
                                      <div><span className="font-medium">Check-out:</span> {upcomingBooking.check_out}</div>
                                      <div><span className="font-medium">Status:</span> {upcomingBooking.status}</div>
                                      <div><span className="font-medium">Guests:</span> {upcomingBooking.guests}</div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                    <div className="font-medium text-green-800 mb-2">Available</div>
                                    <div className="text-sm text-green-700">
                                      This room is currently available for new bookings.
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Amenities */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-base">Amenities</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                  {selectedRoom.amenities.map((amenity, idx) => (
                                    <div key={idx} className="flex items-center space-x-2 text-sm">
                                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                                      <span>{amenity}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Features */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-base">Features</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {selectedRoom.features.map((feature, idx) => (
                                    <div key={idx} className="flex items-center space-x-2 text-sm">
                                      <div className="w-2 h-2 bg-secondary rounded-full"></div>
                                      <span>{feature}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {rooms.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No rooms found</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
      
      <ScrollToTopButton />
    </div>
  );
};

export default StaffPage;
