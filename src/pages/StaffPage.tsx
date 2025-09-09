import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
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
  Globe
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
    }
  }, [bookings]);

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
    // In a real app, you'd load from Supabase
    setRooms([
      {
        id: 'desert-suite',
        name: 'Desert Suite',
        description: 'Our flagship suite featuring panoramic desert views, a private terrace, and luxurious amenities.',
        price: 1200,
        maxGuests: 2,
        size: '65 m²',
        amenities: ['Private Terrace', 'Desert View', 'King Bed', 'Mini Bar', 'Air Conditioning'],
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
        amenities: ['Garden View', 'Queen Bed', 'Work Space', 'Air Conditioning'],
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
        amenities: ['Savanna View', 'Living Area', 'Two Bedrooms', 'Kitchen', 'Private Garden'],
        images: ['/src/assets/savanna-villa.jpg'],
        features: ['Full kitchen', 'Separate living room', 'Two bathrooms', 'Private entrance'],
        availability: true,
        bookingComId: 'sr_savanna_003'
      }
    ]);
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
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <SandRoseLogo size="md" />
              <div>
                <div className="text-xl font-semibold text-foreground">Staff Dashboard</div>
                <div className="text-sm text-muted-foreground">Sand Rose Guesthouse Operations</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="flex items-center space-x-2"
              >
                <Home className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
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
          <TabsList>
            <TabsTrigger value="today">Today's Operations</TabsTrigger>
            <TabsTrigger value="bookings">All Bookings</TabsTrigger>
            <TabsTrigger value="rooms">Room Status</TabsTrigger>
          </TabsList>

          {/* Today's Operations */}
          <TabsContent value="today" className="space-y-6">
            {/* Check-ins & Check-outs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Today's Check-ins & Check-outs</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Check-ins */}
                  <div>
                    <h4 className="font-semibold mb-3 text-green-700">Arrivals Today</h4>
                    <div className="space-y-3">
                      {getTodayCheckIns().map((booking) => (
                        <div key={booking.id} className="p-3 border rounded-lg bg-green-50">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-semibold">{booking.guest_name}</div>
                              <div className="text-sm text-muted-foreground">{booking.room_name}</div>
                              <div className="text-sm text-muted-foreground">{booking.guests} guests</div>
                              {booking.special_requests && (
                                <div className="mt-2">
                                  <p className="text-sm font-medium text-yellow-800">Special Requests:</p>
                                  <p className="text-sm text-yellow-700">{booking.special_requests}</p>
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                              <div className="mt-1 flex space-x-1">
                                {getSourceIcon(booking.booking_source)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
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
                        <p className="text-sm text-muted-foreground italic">No check-ins scheduled for today</p>
                      )}
                    </div>
                  </div>

                  {/* Check-outs */}
                  <div>
                    <h4 className="font-semibold mb-3 text-orange-700">Departures Today</h4>
                    <div className="space-y-3">
                      {getTodayCheckOuts().map((booking) => (
                        <div key={booking.id} className="p-3 border rounded-lg bg-orange-50">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-semibold">{booking.guest_name}</div>
                              <div className="text-sm text-muted-foreground">{booking.room_name}</div>
                              <div className="text-sm text-muted-foreground">{booking.guests} guests</div>
                            </div>
                            <div className="text-right">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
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
                        <p className="text-sm text-muted-foreground italic">No check-outs scheduled for today</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Guests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Current Guests</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getCurrentGuests().map((booking) => (
                    <div key={booking.id} className="p-3 border rounded-lg bg-blue-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold">{booking.guest_name}</div>
                          <div className="text-sm text-muted-foreground">{booking.room_name}</div>
                          <div className="text-sm text-muted-foreground">
                            {booking.guests} guests • Until {booking.check_out}
                          </div>
                          {booking.special_requests && (
                            <div className="mt-2">
                              <p className="text-sm font-medium text-blue-800">Notes:</p>
                              <p className="text-sm text-blue-700">{booking.special_requests}</p>
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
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
                    <p className="text-sm text-muted-foreground italic">No guests currently in house</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Arrivals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Upcoming Arrivals</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getUpcomingArrivals().map((booking) => (
                    <div key={booking.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold text-lg">{booking.guest_name}</div>
                          <div className="text-sm text-muted-foreground">{booking.room_name}</div>
                          <div className="text-sm text-muted-foreground">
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
                    <p className="text-sm text-muted-foreground italic">No upcoming arrivals</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">All Bookings (Read Only)</h3>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Staff can view but not modify bookings</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold">{booking.guest_name}</h4>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                            {getSourceIcon(booking.booking_source)}
                            <span>{booking.booking_source === 'booking_com' ? 'Booking.com' : 'Direct'}</span>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>{booking.email} {booking.phone && `• ${booking.phone}`}</p>
                          <p>{booking.room_name} • {booking.guests} guests</p>
                          <p>{booking.check_in} to {booking.check_out}</p>
                        </div>
                        {booking.special_requests && (
                          <div className="text-sm">
                            <span className="font-medium">Special Requests: </span>
                            <span className="text-muted-foreground">{booking.special_requests}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right space-y-2">
                        <div className="text-lg font-bold">${booking.total_amount.toLocaleString()}</div>
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Room Status Tab */}
          <TabsContent value="rooms" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Room Status (Read Only)</h3>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Staff can view but not modify room details</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <Card key={room.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{room.name}</CardTitle>
                        <CardDescription>{room.size} • Up to {room.maxGuests} guests</CardDescription>
                      </div>
                      <Badge variant={room.availability ? "default" : "secondary"}>
                        {room.availability ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{room.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Price per night:</span>
                        <span className="font-semibold">${room.price}</span>
                      </div>
                      {room.bookingComId && (
                        <div className="flex justify-between">
                          <span className="text-sm">Booking.com ID:</span>
                          <span className="text-xs font-mono">{room.bookingComId}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">Amenities:</div>
                      <div className="flex flex-wrap gap-1">
                        {room.amenities.slice(0, 3).map((amenity, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {amenity}
                          </Badge>
                        ))}
                        {room.amenities.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{room.amenities.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <Button size="sm" variant="outline" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <ScrollToTopButton />
    </div>
  );
};

export default StaffPage;
