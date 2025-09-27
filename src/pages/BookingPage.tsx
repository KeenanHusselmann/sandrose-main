import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Users, Mail, Phone, User, CreditCard, Check, ExternalLink as External, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { BottomHomeButton } from "@/components/BottomHomeButton";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { localBookingService } from "@/lib/localBookingService";

interface BookingData {
  checkIn: Date | undefined;
  checkOut: Date | undefined;
  guests: number;
  roomType: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialRequests: string;
}

interface Room {
  id: string;
  name: string;
  price: number;
  maxGuests: number;
  description: string;
  is_available?: boolean;
}

// Static fallback data
const staticRooms: Room[] = [
  {
    id: "desert-suite",
    name: "Desert Suite",
    price: 1200,
    maxGuests: 2,
    description: "Flagship suite with panoramic desert views and private terrace"
  },
  {
    id: "oasis-room", 
    name: "Oasis Room",
    price: 850,
    maxGuests: 2,
    description: "Tranquil retreat with garden views and modern comfort"
  },
  {
    id: "savanna-villa",
    name: "Savanna Villa", 
    price: 1800,
    maxGuests: 4,
    description: "Spacious family accommodation with stunning savanna views"
  }
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0); // Start at 0 to show booking options first
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rooms, setRooms] = useState<Room[]>(staticRooms);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [hasSelectedDirectBooking, setHasSelectedDirectBooking] = useState(false);
  
  const [booking, setBooking] = useState<BookingData>({
    checkIn: undefined,
    checkOut: undefined,
    guests: 1,
    roomType: searchParams.get('room') || '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: ''
  });

  // Load rooms from database
  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      setIsLoadingRooms(true);
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_available', true) // Only show available rooms
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching rooms:', error);
        // Keep static rooms as fallback
        return;
      }

      // Convert Supabase data to our format
      const formattedRooms = data.map(room => ({
        id: room.id,
        name: room.name,
        price: Number(room.price_per_night),
        maxGuests: room.capacity,
        description: room.description || '',
        is_available: room.is_available
      }));

      if (formattedRooms.length > 0) {
        setRooms(formattedRooms);
      }
    } catch (error) {
      console.error('Error loading rooms:', error);
      // Keep static rooms as fallback
    } finally {
      setIsLoadingRooms(false);
    }
  };

  const selectedRoom = rooms.find(room => room.id === booking.roomType);
  const nights = booking.checkIn && booking.checkOut ? 
    differenceInDays(booking.checkOut, booking.checkIn) : 0;
  const subtotal = selectedRoom ? selectedRoom.price * nights : 0;
  const taxes = subtotal * 0.15; // 15% tax
  const total = subtotal + taxes;

  const handleSubmitBooking = async () => {
    setIsSubmitting(true);
    
    try {
      // Create booking record
      const bookingData = {
        guest_name: `${booking.firstName} ${booking.lastName}`,
        email: booking.email,
        phone: booking.phone,
        check_in: format(booking.checkIn!, 'yyyy-MM-dd'),
        check_out: format(booking.checkOut!, 'yyyy-MM-dd'),
        room_id: booking.roomType,
        room_name: selectedRoom?.name || '',
        guests: booking.guests,
        status: 'pending' as const,
        total_amount: total,
        special_requests: booking.specialRequests || undefined,
        booking_source: 'direct' as const
      };

      let savedBooking;

      // Try Supabase first, fallback to localStorage
      try {
        console.log('Attempting to save to Supabase...');
        
        // First create or find guest
        const { data: existingGuest } = await supabase
          .from('guests')
          .select('id')
          .eq('email', booking.email)
          .single();

        let guestId;
        if (existingGuest) {
          guestId = existingGuest.id;
        } else {
          const { data: newGuest, error: guestError } = await supabase
            .from('guests')
            .insert({
              full_name: `${booking.firstName} ${booking.lastName}`,
              email: booking.email,
              phone: booking.phone
            })
            .select()
            .single();

          if (guestError) throw guestError;
          guestId = newGuest.id;
        }

        // Get room ID - if booking.roomType is already a UUID, use it; otherwise look up by name
        let roomId = booking.roomType;
        
        // Check if roomType is a UUID (from database) or a name (from static data)
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(booking.roomType);
        
        if (!isUUID) {
          // Legacy booking with room name - look up the ID
          const { data: roomData, error: roomError } = await supabase
            .from('rooms')
            .select('id')
            .eq('name', selectedRoom?.name)
            .single();

          if (roomError) throw roomError;
          roomId = roomData.id;
        }

        // Create booking in Supabase
        const { data: supabaseBooking, error: bookingError } = await supabase
          .from('bookings')
          .insert({
            guest_id: guestId,
            room_id: roomId,
            check_in_date: format(booking.checkIn!, 'yyyy-MM-dd'),
            check_out_date: format(booking.checkOut!, 'yyyy-MM-dd'),
            guests_count: booking.guests,
            total_amount: total,
            status: 'pending',
            booking_source: 'direct',
            special_requests: booking.specialRequests || null
          })
          .select()
          .single();

        if (bookingError) throw bookingError;

        // Convert Supabase booking to our format for consistency
        savedBooking = {
          id: supabaseBooking.id,
          guest_name: `${booking.firstName} ${booking.lastName}`,
          email: booking.email,
          phone: booking.phone,
          check_in: supabaseBooking.check_in_date,
          check_out: supabaseBooking.check_out_date,
          room_id: booking.roomType,
          room_name: selectedRoom?.name || '',
          guests: supabaseBooking.guests_count,
          status: supabaseBooking.status,
          total_amount: supabaseBooking.total_amount,
          special_requests: supabaseBooking.special_requests,
          booking_source: supabaseBooking.booking_source,
          created_at: supabaseBooking.created_at
        };

        console.log('Booking saved to Supabase:', savedBooking);

        // Also save to localStorage for real-time updates
        localBookingService.saveBooking(savedBooking);

      } catch (supabaseError) {
        console.warn('Supabase not available, using localStorage:', supabaseError);
        savedBooking = localBookingService.saveBooking(bookingData);
        console.log('Booking saved to localStorage:', savedBooking);
      }
      
      toast({
        title: "Booking Request Submitted!",
        description: "We'll contact you within 24 hours to confirm your reservation.",
      });
      
      // Navigate to confirmation page
      // Generate confirmation number with booking date + sequential number
      const bookingDate = new Date();
      const dateStr = bookingDate.getFullYear().toString() + 
                     (bookingDate.getMonth() + 1).toString().padStart(2, '0') + 
                     bookingDate.getDate().toString().padStart(2, '0');
      
      // Generate sequential number based on timestamp to ensure uniqueness
      const sequentialNumber = (Date.now() % 1000).toString().padStart(3, '0');
      const confirmationNumber = `SR${dateStr}_${sequentialNumber}`;
      
      navigate('/booking-confirmation', { 
        state: { 
          booking: { 
            ...booking, 
            total, 
            nights, 
            room: selectedRoom, 
            id: savedBooking.id,
            confirmationNumber 
          }
        }
      });
      
    } catch (error) {
      console.error('Booking submission error:', error);
      toast({
        title: "Booking Failed",
        description: "There was an error submitting your booking. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceedToStep2 = booking.checkIn && booking.checkOut && booking.roomType && nights > 0;
  const canProceedToStep3 = canProceedToStep2 && booking.firstName && booking.lastName && 
                           booking.email && booking.phone;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/50 via-white to-orange-50/30">
      {/* Header */}
      <section className="relative py-16 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent"></div>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M20 20c0 11.046-8.954 20-20 20v20h40V20z'/%3E%3C/g%3E%3C/svg%3E\")"
        }}></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center text-white">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Reserve Your
              <span className="block text-amber-200">Luxury Experience</span>
            </h1>
            <p className="text-xl md:text-2xl text-amber-100 max-w-3xl mx-auto leading-relaxed">
              Book your stay at Sand Rose Guesthouse and immerse yourself in Namibian elegance
            </p>
            <div className="flex items-center justify-center gap-6 mt-8 text-amber-200">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-300 rounded-full"></div>
                <span className="text-sm">Luxury Suites</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-300 rounded-full"></div>
                <span className="text-sm">Premium Service</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-300 rounded-full"></div>
                <span className="text-sm">Desert Views</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Progress Steps - Only show after selecting direct booking */}
          {hasSelectedDirectBooking && (
            <div className="flex justify-center mb-16">
              <div className="flex items-center space-x-8 md:space-x-12">
                {[
                  { number: 1, title: "Dates & Room", desc: "Select your stay" },
                  { number: 2, title: "Guest Details", desc: "Your information" },
                  { number: 3, title: "Confirmation", desc: "Review & book" }
                ].map((step, index) => (
                  <div key={step.number} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 shadow-lg",
                        currentStep >= step.number 
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-300" 
                          : "bg-white text-amber-600 border-2 border-amber-200"
                      )}>
                        {currentStep > step.number ? <Check className="h-5 w-5" /> : step.number}
                      </div>
                      <div className="mt-3 text-center">
                        <div className={cn(
                          "text-sm font-medium",
                          currentStep >= step.number ? "text-amber-700" : "text-muted-foreground"
                        )}>
                          {step.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1 hidden sm:block">
                          {step.desc}
                        </div>
                      </div>
                    </div>
                    {index < 2 && (
                      <div className={cn(
                        "w-16 h-px mx-4 transition-colors duration-300",
                        currentStep > step.number ? "bg-amber-400" : "bg-amber-200"
                      )}></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasSelectedDirectBooking ? (
            <div className="mb-8">
              <Card className="border-amber-200 shadow-xl bg-gradient-to-r from-white to-amber-50/30 overflow-hidden">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center space-x-2">
                    <span>Choose Your Booking Method</span>
                  </CardTitle>
                  <CardDescription>
                    Book directly with us for exclusive benefits or use Booking.com for convenience
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Direct Booking */}
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="bg-primary/10 rounded-lg p-6">
                          <h3 className="font-semibold text-lg mb-2">Direct Booking</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            Book directly with Sand Rose Guesthouse for the best experience
                          </p>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span>Best rate guarantee</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span>Free cancellation up to 24h</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span>Personal service & upgrades</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span>No booking fees</span>
                            </div>
                          </div>
                          <Button className="mt-4 w-full" onClick={() => {
                            setHasSelectedDirectBooking(true);
                            setCurrentStep(1);
                          }}>
                            Continue with Direct Booking
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Booking.com Option */}
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="bg-blue-50 rounded-lg p-6 border">
                          <h3 className="font-semibold text-lg mb-2 flex items-center justify-center space-x-2">
                            <External className="h-5 w-5" />
                            <span>Booking.com</span>
                          </h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            Use your existing Booking.com account and preferences
                          </p>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-blue-600" />
                              <span>Use existing account</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-blue-600" />
                              <span>Familiar booking process</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-blue-600" />
                              <span>Booking.com protection</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                              <Check className="h-4 w-4 text-blue-600" />
                              <span>Earn Genius rewards</span>
                            </div>
                          </div>
                          <Button 
                            variant="outline" 
                            className="mt-4 w-full border-blue-200 hover:bg-blue-50"
                            onClick={() => {
                              // Track Booking.com click
                              console.log('Booking.com redirect clicked');
                              toast({
                                title: "Redirecting to Booking.com",
                                description: "You'll be taken to our Booking.com page to complete your reservation.",
                              });
                              // In a real implementation, you'd redirect to your actual Booking.com property URL
                              window.open('https://www.booking.com/hotel/na/sand-rose-guesthouse.html', '_blank');
                            }}
                          >
                            <External className="h-4 w-4 mr-2" />
                            Book via Booking.com
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Booking Form */}
              <div className="lg:col-span-2">
              <Card className="shadow-lg border-amber-200 bg-white/80 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
                  <CardTitle className="text-amber-900 flex items-center gap-2">
                    {currentStep === 1 && (
                      <>
                        <CalendarIcon className="h-5 w-5" />
                        Select Dates & Room
                      </>
                    )}
                    {currentStep === 2 && (
                      <>
                        <User className="h-5 w-5" />
                        Guest Information
                      </>
                    )}
                    {currentStep === 3 && (
                      <>
                        <Check className="h-5 w-5" />
                        Review & Confirm
                      </>
                    )}
                  </CardTitle>
                  <CardDescription className="text-amber-700">
                    {currentStep === 1 && "Choose your check-in and check-out dates, then select your preferred room."}
                    {currentStep === 2 && "Please provide your contact information for the booking."}
                    {currentStep === 3 && "Review your booking details and confirm your reservation."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Step 1: Dates & Room */}
                  {currentStep === 1 && (
                    <>
                      {/* Date Selection */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Check-in Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !booking.checkIn && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {booking.checkIn ? format(booking.checkIn, "PPP") : "Select date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={booking.checkIn}
                                onSelect={(date) => setBooking(prev => ({ 
                                  ...prev, 
                                  checkIn: date,
                                  checkOut: date ? addDays(date, 1) : undefined
                                }))}
                                disabled={(date) => date < new Date()}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        <div className="space-y-2">
                          <Label>Check-out Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !booking.checkOut && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {booking.checkOut ? format(booking.checkOut, "PPP") : "Select date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={booking.checkOut}
                                onSelect={(date) => setBooking(prev => ({ ...prev, checkOut: date }))}
                                disabled={(date) => !booking.checkIn || date <= booking.checkIn}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>

                      {/* Guests */}
                      <div className="space-y-2">
                        <Label>Number of Guests</Label>
                        <Select 
                          value={booking.guests.toString()} 
                          onValueChange={(value) => setBooking(prev => ({ ...prev, guests: parseInt(value) }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4].map(num => (
                              <SelectItem key={num} value={num.toString()}>
                                {num} Guest{num > 1 ? 's' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Room Selection */}
                      <div className="space-y-4">
                        <Label>Select Room</Label>
                        {isLoadingRooms ? (
                          <div className="flex justify-center py-8">
                            <div className="text-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                              <p className="text-sm text-muted-foreground">Loading available rooms...</p>
                            </div>
                          </div>
                        ) : (
                          <div className="grid gap-4">
                            {rooms.length > 0 ? rooms.map(room => (
                              <Card 
                                key={room.id}
                                className={cn(
                                  "cursor-pointer transition-all hover:shadow-md",
                                  booking.roomType === room.id && "ring-2 ring-primary",
                                  room.is_available === false && "opacity-50 cursor-not-allowed"
                                )}
                                onClick={() => {
                                  if (room.is_available !== false) {
                                    setBooking(prev => ({ ...prev, roomType: room.id }))
                                  }
                                }}
                              >
                                <CardContent className="p-4">
                                  <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                      <div className="flex items-center space-x-2">
                                        <h3 className="font-semibold">{room.name}</h3>
                                        {room.is_available === false && (
                                          <Badge variant="secondary" className="bg-red-100 text-red-800">
                                            Unavailable
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-muted-foreground">{room.description}</p>
                                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                        <span className="flex items-center">
                                          <Users className="h-3 w-3 mr-1" />
                                          Up to {room.maxGuests} guests
                                        </span>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className="font-bold">${room.price}</div>
                                      <div className="text-xs text-muted-foreground">per night</div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            )) : (
                              <div className="text-center py-8">
                                <p className="text-muted-foreground">No available rooms found</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Step 2: Guest Information */}
                  {currentStep === 2 && (
                    <>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name *</Label>
                          <Input
                            id="firstName"
                            value={booking.firstName}
                            onChange={(e) => setBooking(prev => ({ ...prev, firstName: e.target.value }))}
                            placeholder="Enter your first name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name *</Label>
                          <Input
                            id="lastName"
                            value={booking.lastName}
                            onChange={(e) => setBooking(prev => ({ ...prev, lastName: e.target.value }))}
                            placeholder="Enter your last name"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={booking.email}
                          onChange={(e) => setBooking(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="Enter your email address"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={booking.phone}
                          onChange={(e) => setBooking(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="Enter your phone number"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="requests">Special Requests (Optional)</Label>
                        <Textarea
                          id="requests"
                          value={booking.specialRequests}
                          onChange={(e) => setBooking(prev => ({ ...prev, specialRequests: e.target.value }))}
                          placeholder="Any special requests or requirements..."
                          rows={3}
                        />
                      </div>
                    </>
                  )}

                  {/* Step 3: Confirmation */}
                  {currentStep === 3 && (
                    <div className="space-y-8">
                      {/* Booking Summary */}
                      <div className="bg-gradient-to-r from-primary/5 to-secondary/5 p-6 rounded-lg border border-primary/20">
                        <h3 className="font-semibold text-xl mb-6 text-foreground flex items-center">
                          <Check className="h-5 w-5 mr-2 text-primary" />
                          Booking Summary
                        </h3>
                        
                        {/* Guest Information */}
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center space-x-3">
                            <User className="h-4 w-4 text-primary" />
                            <div>
                              <div className="font-medium text-base">{booking.firstName} {booking.lastName}</div>
                              <div className="text-sm text-muted-foreground">{booking.email}</div>
                              <div className="text-sm text-muted-foreground">{booking.phone}</div>
                            </div>
                          </div>
                        </div>

                        <Separator className="my-4" />

                        {/* Accommodation Details */}
                        <div className="space-y-4 mb-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Room Type:</span>
                                <span className="font-medium">{selectedRoom?.name}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Guests:</span>
                                <span className="font-medium">{booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Nights:</span>
                                <span className="font-medium">{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Check-in:</span>
                                <span className="font-medium">{booking.checkIn ? format(booking.checkIn, "EEE, MMM d, yyyy") : "Not selected"}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Check-out:</span>
                                <span className="font-medium">{booking.checkOut ? format(booking.checkOut, "EEE, MMM d, yyyy") : "Not selected"}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Duration:</span>
                                <span className="font-medium">
                                  {booking.checkIn && booking.checkOut ? 
                                    `${Math.abs(differenceInDays(booking.checkOut, booking.checkIn))} days` : 
                                    "Not calculated"
                                  }
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <Separator className="my-4" />

                        {/* Pricing Breakdown */}
                        <div className="space-y-3 mb-6">
                          <h4 className="font-medium text-base mb-3">Pricing Breakdown</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground">
                                ${selectedRoom?.price}/night × {nights} nights
                              </span>
                              <span className="font-medium">
                                ${selectedRoom && nights ? (selectedRoom.price * nights).toLocaleString() : '0'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground">Service fee</span>
                              <span className="font-medium">
                                ${selectedRoom && nights ? Math.round(selectedRoom.price * nights * 0.12).toLocaleString() : '0'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground">Tourism levy</span>
                              <span className="font-medium">
                                ${nights ? (nights * 15).toLocaleString() : '0'}
                              </span>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between items-center text-lg font-semibold">
                              <span>Total Amount</span>
                              <span className="text-primary">
                                ${selectedRoom && nights ? 
                                  (selectedRoom.price * nights + Math.round(selectedRoom.price * nights * 0.12) + (nights * 15)).toLocaleString() 
                                  : '0'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {booking.specialRequests && (
                          <>
                            <Separator className="my-4" />
                            <div>
                              <h4 className="font-medium mb-2 flex items-center">
                                <Mail className="h-4 w-4 mr-2 text-primary" />
                                Special Requests
                              </h4>
                              <div className="bg-background p-4 rounded-lg border">
                                <p className="text-sm text-foreground">{booking.specialRequests}</p>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Important Information */}
                      <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                        <h4 className="font-medium mb-2 text-amber-800">Important Information</h4>
                        <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                          <li>Check-in time: 2:00 PM - 10:00 PM</li>
                          <li>Check-out time: 11:00 AM</li>
                          <li>Cancellation policy: Free cancellation up to 48 hours before arrival</li>
                          <li>Payment: 50% deposit required to confirm booking, balance due on arrival</li>
                        </ul>
                      </div>

                      {/* Terms and Conditions */}
                      <div className="bg-muted/30 p-6 rounded-lg border">
                        <div className="space-y-4">
                          <div className="flex items-start space-x-3">
                            <Check className="h-5 w-5 text-green-600 mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                <strong>Booking Confirmation:</strong> A confirmation email will be sent to {booking.email} within 10 minutes.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3">
                            <Phone className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                <strong>Contact Verification:</strong> Our team will contact you at {booking.phone} within 24 hours to confirm your booking.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start space-x-3">
                            <CreditCard className="h-5 w-5 text-purple-600 mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                <strong>Payment Terms:</strong> We accept all major credit cards, bank transfers, and cash on arrival.
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <Separator className="my-4" />
                        
                        <p className="text-xs text-muted-foreground">
                          By confirming this booking, you agree to our 
                          <Button variant="link" className="p-0 h-auto text-xs underline ml-1">
                            Terms and Conditions
                          </Button> and 
                          <Button variant="link" className="p-0 h-auto text-xs underline ml-1">
                            Privacy Policy
                          </Button>.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between items-center pt-6">
                    <Button
                      variant="ghost"
                      onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                      disabled={currentStep === 1}
                      className="px-6 py-2 bg-background/50 backdrop-blur-sm border border-border/50 hover:bg-primary/10 disabled:opacity-50 disabled:pointer-events-none"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Previous
                    </Button>

                    {currentStep < 3 ? (
                      <Button
                        onClick={() => setCurrentStep(currentStep + 1)}
                        disabled={
                          (currentStep === 1 && !canProceedToStep2) ||
                          (currentStep === 2 && !canProceedToStep3)
                        }
                        className="px-8 py-2 bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:pointer-events-none shadow-lg"
                      >
                        Continue
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={handleSubmitBooking}
                        disabled={isSubmitting || !canProceedToStep3}
                        className="min-w-[140px] px-8 py-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                            Submitting...
                          </>
                        ) : (
                          <>
                            Confirm Booking
                            <Check className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6 shadow-lg border-amber-200">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
                  <CardTitle className="text-amber-900 flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Booking Summary
                  </CardTitle>
                  <CardDescription className="text-amber-700">
                    Review your reservation details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  {/* Room Information */}
                  {selectedRoom && (
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg text-amber-900">{selectedRoom.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{selectedRoom.description}</p>
                        </div>
                        <Badge variant="secondary" className="bg-amber-100 text-amber-800 ml-3">
                          Premium
                        </Badge>
                      </div>
                      
                      {/* Room Features */}
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Up to {selectedRoom.maxGuests} guests
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs px-1 py-0">
                            Luxury Suite
                          </Badge>
                        </div>
                      </div>
                      <Separator className="my-4" />
                    </div>
                  )}

                  {/* Stay Details */}
                  {booking.checkIn && booking.checkOut && (
                    <div className="space-y-4">
                      <h5 className="font-medium text-amber-900 flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        Stay Details
                      </h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Check-in</span>
                          <div className="font-medium">{format(booking.checkIn, "EEE, MMM dd")}</div>
                          <div className="text-xs text-muted-foreground">3:00 PM</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Check-out</span>
                          <div className="font-medium">{format(booking.checkOut, "EEE, MMM dd")}</div>
                          <div className="text-xs text-muted-foreground">11:00 AM</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Duration</span>
                          <div className="font-medium">{nights} {nights === 1 ? 'night' : 'nights'}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Guests</span>
                          <div className="font-medium">{booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}</div>
                        </div>
                      </div>
                      <Separator className="my-4" />
                    </div>
                  )}

                  {/* Guest Information */}
                  {(booking.firstName || booking.lastName || booking.email) && (
                    <div className="space-y-3">
                      <h5 className="font-medium text-amber-900 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Guest Information
                      </h5>
                      {(booking.firstName || booking.lastName) && (
                        <div className="text-sm">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Primary Guest</span>
                          <div className="font-medium">{booking.firstName} {booking.lastName}</div>
                        </div>
                      )}
                      {booking.email && (
                        <div className="text-sm">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Email</span>
                          <div className="font-medium text-xs">{booking.email}</div>
                        </div>
                      )}
                      {booking.phone && (
                        <div className="text-sm">
                          <span className="text-muted-foreground text-xs uppercase tracking-wide">Phone</span>
                          <div className="font-medium">{booking.phone}</div>
                        </div>
                      )}
                      <Separator className="my-4" />
                    </div>
                  )}

                  {/* Pricing Breakdown */}
                  {selectedRoom && nights > 0 && (
                    <div className="space-y-4">
                      <h5 className="font-medium text-amber-900">Price Details</h5>
                      <div className="space-y-3">
                        {/* Room Rate */}
                        <div className="flex justify-between items-center text-sm">
                          <div className="flex-1">
                            <div className="font-medium">Room Rate</div>
                            <div className="text-xs text-muted-foreground">
                              ${selectedRoom.price.toLocaleString()} × {nights} {nights === 1 ? 'night' : 'nights'}
                            </div>
                          </div>
                          <div className="font-semibold">${subtotal.toLocaleString()}</div>
                        </div>
                        
                        {/* Service Fee */}
                        <div className="flex justify-between items-center text-sm">
                          <div>
                            <div className="font-medium">Service Fee</div>
                            <div className="text-xs text-muted-foreground">Includes cleaning & amenities</div>
                          </div>
                          <div className="font-medium">${(taxes * 0.6).toFixed(0)}</div>
                        </div>
                        
                        {/* Taxes */}
                        <div className="flex justify-between items-center text-sm">
                          <div>
                            <div className="font-medium">Taxes & Fees</div>
                            <div className="text-xs text-muted-foreground">Government tax (15%)</div>
                          </div>
                          <div className="font-medium">${(taxes * 0.4).toFixed(0)}</div>
                        </div>
                        
                        <Separator />
                        
                        {/* Total */}
                        <div className="flex justify-between items-center">
                          <div className="font-semibold text-base text-amber-900">Total (NAD)</div>
                          <div className="font-bold text-lg text-amber-900">${total.toFixed(0)}</div>
                        </div>
                        
                        {/* USD Conversion */}
                        <div className="text-xs text-muted-foreground text-center">
                          Approximately ${(total * 0.055).toFixed(0)} USD
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Special Requests */}
                  {booking.specialRequests && (
                    <>
                      <Separator className="my-4" />
                      <div className="space-y-2">
                        <h5 className="font-medium text-amber-900 text-sm">Special Requests</h5>
                        <div className="text-sm bg-amber-50 p-3 rounded-lg border border-amber-200">
                          {booking.specialRequests}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Policies */}
                  <div className="space-y-3 pt-4 border-t border-amber-200">
                    <h5 className="font-medium text-amber-900 text-sm">Booking Policies</h5>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Free cancellation until 24 hours before check-in</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Deposit required at time of booking</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Check-in: 3:00 PM | Check-out: 11:00 AM</span>
                      </div>
                    </div>
                  </div>

                  {!selectedRoom && (
                    <div className="text-center py-8">
                      <div className="text-muted-foreground mb-2">
                        <CalendarIcon className="h-8 w-8 mx-auto mb-2 text-amber-300" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Select a room to see pricing details
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      )}

      <ScrollToTopButton />
      <BottomHomeButton />
      {/* Add bottom padding for mobile to prevent overlap */}
      <div className="h-20 md:hidden"></div>
    </div>
  );
}
