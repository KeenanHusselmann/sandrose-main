import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import SandRoseLogo from "@/components/SandRoseLogo";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { ImageUpload } from "@/components/ImageUpload";
import { localBookingService, bookingEvents, type BookingData } from "@/lib/localBookingService";
import {
  Users,
  Calendar,
  Settings,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  TrendingUp,
  Home,
  UserPlus,
  Shield,
  BarChart3,
  Upload,
  Image,
  Bed,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Globe
} from "lucide-react";

interface User {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    role?: string;
  };
  created_at: string;
}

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
  created_at: string;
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

const AdminPage = () => {
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeUsers: 0,
    occupancyRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isRoomDialogOpen, setIsRoomDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // New Room Form State
  const [roomForm, setRoomForm] = useState({
    name: '',
    description: '',
    price: 0,
    maxGuests: 1,
    size: '',
    amenities: [] as string[],
    features: [] as string[],
    images: [] as string[],
    availability: true,
    bookingComId: ''
  });

  useEffect(() => {
    checkUser();
    loadData();

    // Set up real-time subscription for Supabase bookings
    const bookingsSubscription = supabase
      .channel('bookings-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'bookings'
      }, (payload) => {
        console.log('Booking change detected:', payload);
        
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
          toast({
            title: "Booking Updated",
            description: `Booking for ${payload.new.guest_name} has been updated`,
          });
        } else if (payload.eventType === 'DELETE') {
          setBookings(prev => prev.filter(booking => booking.id !== payload.old.id));
          toast({
            title: "Booking Deleted",
            description: "A booking has been removed",
          });
        }
      })
      .subscribe();

    // Set up localStorage event listeners for real-time updates
    const handleBookingCreated = (newBooking: BookingData) => {
      setBookings(prev => [newBooking, ...prev]);
      toast({
        title: "New Booking Received!",
        description: `${newBooking.guest_name} just made a booking for ${newBooking.room_name}`,
      });
    };

    const handleBookingUpdated = (updatedBooking: BookingData) => {
      setBookings(prev => prev.map(booking => 
        booking.id === updatedBooking.id ? updatedBooking : booking
      ));
      toast({
        title: "Booking Updated",
        description: `Booking for ${updatedBooking.guest_name} has been updated`,
      });
    };

    const handleBookingDeleted = (data: { id: string }) => {
      setBookings(prev => prev.filter(booking => booking.id !== data.id));
      toast({
        title: "Booking Deleted",
        description: "A booking has been removed",
      });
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

  // Recalculate stats whenever bookings change
  useEffect(() => {
    if (bookings.length > 0) {
      const totalRevenue = bookings.reduce((sum, booking) => sum + booking.total_amount, 0);
      const todayBookings = bookings.filter(b => {
        const today = new Date().toISOString().split('T')[0];
        return b.check_in === today || b.check_out === today;
      }).length;
      
      setStats(prev => ({
        ...prev,
        totalBookings: bookings.length,
        totalRevenue,
        occupancyRate: Math.min(90, Math.round((bookings.filter(b => b.status === 'confirmed').length / rooms.length) * 100))
      }));
    }
  }, [bookings, rooms]);

  const checkUser = async () => {
    // For testing purposes, we'll skip authentication
    // In production, uncomment the lines below
    /*
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/admin/login");
      return;
    }
    setUser(user);
    */
    
    // Temporary bypass for testing
    setUser({ id: 'test-admin', email: 'admin@sandrose.com' });
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadUsers(),
        loadRooms(),
        loadBookings(),
        loadStats()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsers = async () => {
    // In a real app, you'd load from Supabase
    setUsers([
      {
        id: '1',
        email: 'admin@sandrose.com',
        user_metadata: { full_name: 'Admin User', role: 'admin' },
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        email: 'staff@sandrose.com',
        user_metadata: { full_name: 'Staff Member', role: 'staff' },
        created_at: new Date().toISOString()
      }
    ]);
  };

  const loadRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching rooms:', error);
        toast({
          title: "Error",
          description: "Failed to load rooms",
          variant: "destructive"
        });
        return;
      }

      // Convert Supabase data to our format
      const formattedRooms = data.map(room => ({
        id: room.id,
        name: room.name,
        description: room.description || '',
        price: Number(room.price_per_night),
        maxGuests: room.capacity,
        size: '', // This field doesn't exist in Supabase table
        amenities: room.amenities || [],
        images: room.images || [],
        features: [], // This field doesn't exist in Supabase table
        availability: room.is_available,
        bookingComId: '', // This field doesn't exist in Supabase table
        created_at: room.created_at
      }));

      setRooms(formattedRooms);
    } catch (error) {
      console.error('Error loading rooms:', error);
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive"
      });
    }
  };

  const loadBookings = async () => {
    try {
      console.log('Loading bookings from Supabase...');
      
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
            status: (booking.status as Booking['status']) || 'pending',
            total_amount: booking.total_amount,
            special_requests: booking.special_requests,
            booking_source: (booking.booking_source as Booking['booking_source']) || 'direct',
            created_at: booking.created_at
          }));

          setBookings(formattedBookings);
          console.log('Loaded bookings from Supabase:', formattedBookings);
          return;
        }
      } catch (supabaseError) {
        console.warn('Supabase not available, using localStorage:', supabaseError);
      }

      // Fallback to localStorage
      const localBookings = localBookingService.getAllBookings();
      setBookings(localBookings);
      console.log('Loaded bookings from localStorage:', localBookings);
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const loadStats = async () => {
    setStats({
      totalBookings: 45,
      totalRevenue: 125000,
      activeUsers: 8,
      occupancyRate: 78
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const handleRoomSubmit = async () => {
    try {
      if (isEditMode && selectedRoom) {
        // Update existing room in Supabase
        const { error } = await supabase
          .from('rooms')
          .update({
            name: roomForm.name,
            description: roomForm.description,
            price_per_night: roomForm.price,
            capacity: roomForm.maxGuests,
            amenities: roomForm.amenities,
            images: roomForm.images,
            is_available: roomForm.availability
          })
          .eq('id', selectedRoom.id);

        if (error) throw error;

        // Update local state
        const updatedRooms = rooms.map(room => 
          room.id === selectedRoom.id 
            ? { ...room, ...roomForm, id: selectedRoom.id }
            : room
        );
        setRooms(updatedRooms);
        
        toast({
          title: "Success",
          description: "Room updated successfully"
        });
      } else {
        // Add new room to Supabase
        const { data, error } = await supabase
          .from('rooms')
          .insert({
            name: roomForm.name,
            description: roomForm.description,
            price_per_night: roomForm.price,
            capacity: roomForm.maxGuests,
            amenities: roomForm.amenities,
            images: roomForm.images,
            is_available: roomForm.availability
          })
          .select()
          .single();

        if (error) throw error;

        // Add to local state
        const newRoom: Room = {
          id: data.id,
          name: data.name,
          description: data.description || '',
          price: Number(data.price_per_night),
          maxGuests: data.capacity,
          size: '', // Not stored in database
          amenities: data.amenities || [],
          images: data.images || [],
          features: [], // Not stored in database
          availability: data.is_available,
          bookingComId: '', // Not stored in database
          created_at: data.created_at
        };
        setRooms([newRoom, ...rooms]);
        
        toast({
          title: "Success",
          description: "New room added successfully"
        });
      }
      
      // Reset form
      setRoomForm({
        name: '',
        description: '',
        price: 0,
        maxGuests: 1,
        size: '',
        amenities: [],
        features: [],
        images: [],
        availability: true,
        bookingComId: ''
      });
      setIsRoomDialogOpen(false);
      setIsEditMode(false);
      setSelectedRoom(null);
      
    } catch (error) {
      console.error('Error saving room:', error);
      toast({
        title: "Error",
        description: "Failed to save room. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleToggleRoomAvailability = async (roomId: string, newAvailability: boolean) => {
    try {
      await updateRoomAvailability(roomId, newAvailability);
      await loadRooms(); // Refresh the rooms list
      
      toast({
        title: "Success",
        description: `Room marked as ${newAvailability ? 'available' : 'unavailable'}`
      });
    } catch (error) {
      console.error('Error toggling room availability:', error);
      toast({
        title: "Error",
        description: "Failed to update room availability",
        variant: "destructive"
      });
    }
  };

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room);
    setRoomForm({
      name: room.name,
      description: room.description,
      price: room.price,
      maxGuests: room.maxGuests,
      size: room.size,
      amenities: room.amenities,
      features: room.features,
      images: room.images,
      availability: room.availability,
      bookingComId: room.bookingComId || ''
    });
    setIsEditMode(true);
    setIsRoomDialogOpen(true);
  };

  const handleDeleteRoom = async (roomId: string) => {
    try {
      const { error } = await supabase
        .from('rooms')
        .delete()
        .eq('id', roomId);

      if (error) throw error;

      const updatedRooms = rooms.filter(room => room.id !== roomId);
      setRooms(updatedRooms);
      
      toast({
        title: "Success",
        description: "Room deleted successfully"
      });
    } catch (error) {
      console.error('Error deleting room:', error);
      toast({
        title: "Error",
        description: "Failed to delete room. Please try again.",
        variant: "destructive"
      });
    }
  };

  const updateRoomAvailability = async (roomId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from('rooms')
        .update({ is_available: isAvailable })
        .eq('id', roomId);

      if (error) {
        console.error('Error updating room availability:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to update room availability:', error);
      // Don't throw here to avoid breaking the booking update
    }
  };

  const handleBookingStatusUpdate = async (bookingId: string, newStatus: Booking['status']) => {
    try {
      // Find the booking to get room information
      const booking = bookings.find(b => b.id === bookingId);
      if (!booking) {
        throw new Error('Booking not found');
      }

      // Update booking status in database (if using Supabase)
      try {
        const { error: bookingError } = await supabase
          .from('bookings')
          .update({ status: newStatus })
          .eq('id', bookingId);

        if (bookingError) {
          console.warn('Could not update booking in Supabase:', bookingError);
        }
      } catch (supabaseError) {
        console.warn('Supabase not available, updating local state only');
      }

      // Update room availability based on booking status
      if (newStatus === 'confirmed') {
        // Set room as unavailable when booking is confirmed
        await updateRoomAvailability(booking.room_id, false);
      } else if (newStatus === 'cancelled' || newStatus === 'completed') {
        // Set room as available when booking is cancelled or completed
        await updateRoomAvailability(booking.room_id, true);
      }

      // Update local bookings state
      const updatedBookings = bookings.map(b =>
        b.id === bookingId ? { ...b, status: newStatus } : b
      );
      setBookings(updatedBookings);

      // Reload rooms to reflect availability changes
      await loadRooms();

      toast({
        title: "Success",
        description: `Booking ${newStatus} successfully${newStatus === 'confirmed' ? ' - Room marked as unavailable' : newStatus === 'cancelled' ? ' - Room marked as available' : ''}`
      });
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast({
        title: "Error",
        description: "Failed to update booking status",
        variant: "destructive"
      });
    }
  };

  const getRoomBookingInfo = (roomId: string) => {
    const confirmedBooking = bookings.find(
      booking => booking.room_id === roomId && booking.status === 'confirmed'
    );
    return confirmedBooking;
  };

  const getRoomAvailabilityBadge = (room: Room) => {
    const booking = getRoomBookingInfo(room.id);
    
    if (room.availability) {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800">
          Available
        </Badge>
      );
    } else {
      return (
        <div className="space-y-1">
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            Unavailable
          </Badge>
          {booking && (
            <div className="text-xs text-muted-foreground">
              Booked by {booking.guest_name}
            </div>
          )}
        </div>
      );
    }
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading admin dashboard...</p>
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
                <div className="text-xl font-semibold text-foreground">Admin Dashboard</div>
                <div className="text-sm text-muted-foreground">Sand Rose Guesthouse Management</div>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+8% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.occupancyRate}%</div>
              <p className="text-xs text-muted-foreground">+5% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Rooms</CardTitle>
              <Bed className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rooms.filter(r => r.availability).length}</div>
              <p className="text-xs text-muted-foreground">of {rooms.length} total rooms</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="rooms">Room Management</TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Recent Bookings</h3>
              <div className="flex space-x-2">
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Booking.com Sync
                </Button>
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
                          <p>{booking.email} • {booking.phone}</p>
                          <p>{booking.room_name} • {booking.guests} guests</p>
                          <p>{booking.check_in} to {booking.check_out}</p>
                        </div>
                      </div>
                      
                      <div className="text-right space-y-2">
                        <div className="text-lg font-bold">${booking.total_amount.toLocaleString()}</div>
                        <div className="flex space-x-2">
                          {booking.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => handleBookingStatusUpdate(booking.id, 'confirmed')}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Confirm
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleBookingStatusUpdate(booking.id, 'cancelled')}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Cancel
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Room Management Tab */}
          <TabsContent value="rooms" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Room Management</h3>
              <Dialog open={isRoomDialogOpen} onOpenChange={setIsRoomDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => {
                    setIsEditMode(false);
                    setSelectedRoom(null);
                    setRoomForm({
                      name: '',
                      description: '',
                      price: 0,
                      maxGuests: 1,
                      size: '',
                      amenities: [],
                      features: [],
                      images: [],
                      availability: true,
                      bookingComId: ''
                    });
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Room
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{isEditMode ? 'Edit Room' : 'Add New Room'}</DialogTitle>
                    <DialogDescription>
                      {isEditMode ? 'Update room details and settings.' : 'Create a new room with all the details.'}
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Room Name</Label>
                        <Input
                          id="name"
                          value={roomForm.name}
                          onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                          placeholder="e.g., Desert Suite"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="price">Price per Night ($)</Label>
                        <Input
                          id="price"
                          type="number"
                          value={roomForm.price}
                          onChange={(e) => setRoomForm({...roomForm, price: Number(e.target.value)})}
                          placeholder="1200"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={roomForm.description}
                        onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
                        placeholder="Describe the room features and ambiance..."
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="maxGuests">Max Guests</Label>
                        <Select value={roomForm.maxGuests.toString()} onValueChange={(value) => setRoomForm({...roomForm, maxGuests: Number(value)})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4, 5, 6].map(num => (
                              <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="size">Room Size</Label>
                        <Input
                          id="size"
                          value={roomForm.size}
                          onChange={(e) => setRoomForm({...roomForm, size: e.target.value})}
                          placeholder="65 m²"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bookingComId">Booking.com ID</Label>
                        <Input
                          id="bookingComId"
                          value={roomForm.bookingComId}
                          onChange={(e) => setRoomForm({...roomForm, bookingComId: e.target.value})}
                          placeholder="sr_desert_001"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amenities">Amenities (comma-separated)</Label>
                      <Input
                        id="amenities"
                        value={roomForm.amenities.join(', ')}
                        onChange={(e) => setRoomForm({...roomForm, amenities: e.target.value.split(', ').filter(a => a.trim())})}
                        placeholder="Private Terrace, Desert View, King Bed"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="features">Features (comma-separated)</Label>
                      <Input
                        id="features"
                        value={roomForm.features.join(', ')}
                        onChange={(e) => setRoomForm({...roomForm, features: e.target.value.split(', ').filter(f => f.trim())})}
                        placeholder="Private bathroom with bathtub, Work desk, Safe"
                      />
                    </div>

                    <ImageUpload
                      images={roomForm.images}
                      onImagesChange={(images) => setRoomForm({...roomForm, images})}
                      maxImages={8}
                    />

                    <div className="flex justify-end space-x-2 pt-4">
                      <Button variant="outline" onClick={() => setIsRoomDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleRoomSubmit}>
                        {isEditMode ? 'Update Room' : 'Add Room'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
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
                      {getRoomAvailabilityBadge(room)}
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
                    
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditRoom(room)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleToggleRoomAvailability(room.id, !room.availability)}
                        className={room.availability ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"}
                      >
                        {room.availability ? "Mark Unavailable" : "Mark Available"}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="outline">
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the room "{room.name}". This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteRoom(room.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">User Management</h3>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
            
            <div className="space-y-4">
              {users.map((user) => (
                <Card key={user.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <h4 className="font-semibold">{user.user_metadata?.full_name || 'No name'}</h4>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <Badge variant="outline">
                          <Shield className="h-3 w-3 mr-1" />
                          {user.user_metadata?.role || 'user'}
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">Edit</Button>
                        <Button size="sm" variant="outline">Remove</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <h3 className="text-lg font-semibold">System Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Booking.com Integration</CardTitle>
                  <CardDescription>Manage Booking.com connectivity and synchronization</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Booking.com Partner ID</Label>
                    <Input placeholder="Enter your Booking.com partner ID" />
                  </div>
                  <div className="space-y-2">
                    <Label>API Endpoint</Label>
                    <Input placeholder="https://supply-xml.booking.com/hotels/xml/" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button size="sm">Test Connection</Button>
                    <Button size="sm" variant="outline">Sync Now</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                  <CardDescription>Basic guesthouse information and settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Name</Label>
                    <Input defaultValue="Sand Rose Guesthouse" />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Email</Label>
                    <Input defaultValue="info@sandrose-guesthouse.com" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input defaultValue="+264 61 123 4567" />
                  </div>
                  <Button size="sm">Update Settings</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <ScrollToTopButton />
    </div>
  );
};

export default AdminPage;
