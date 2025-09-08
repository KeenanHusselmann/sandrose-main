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
import { CalendarIcon, Users, Mail, Phone, User, CreditCard, Check } from "lucide-react";
import { format, addDays, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { toast } from "@/hooks/use-toast";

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
}

const rooms: Room[] = [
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
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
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

  const selectedRoom = rooms.find(room => room.id === booking.roomType);
  const nights = booking.checkIn && booking.checkOut ? 
    differenceInDays(booking.checkOut, booking.checkIn) : 0;
  const subtotal = selectedRoom ? selectedRoom.price * nights : 0;
  const taxes = subtotal * 0.15; // 15% tax
  const total = subtotal + taxes;

  const handleSubmitBooking = async () => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Here you would typically send to your backend/Supabase
      console.log('Booking submitted:', booking);
      
      toast({
        title: "Booking Request Submitted!",
        description: "We'll contact you within 24 hours to confirm your reservation.",
      });
      
      // Navigate to confirmation page
      navigate('/booking-confirmation', { 
        state: { 
          booking: { ...booking, total, nights, room: selectedRoom }
        }
      });
      
    } catch (error) {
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
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <section className="py-12 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground">
            Book Your Stay
          </h1>
          <p className="text-xl text-center text-muted-foreground max-w-2xl mx-auto">
            Experience luxury in the heart of Namibia's stunning desert landscape
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Progress Steps */}
          <div className="flex justify-center mb-12">
            <div className="flex space-x-8">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                    currentStep >= step 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-muted-foreground"
                  )}>
                    {currentStep > step ? <Check className="h-5 w-5" /> : step}
                  </div>
                  <div className="ml-3 text-sm">
                    {step === 1 && "Dates & Room"}
                    {step === 2 && "Guest Details"}
                    {step === 3 && "Confirmation"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Booking Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {currentStep === 1 && "Select Dates & Room"}
                    {currentStep === 2 && "Guest Information"}
                    {currentStep === 3 && "Review & Confirm"}
                  </CardTitle>
                  <CardDescription>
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
                        <div className="grid gap-4">
                          {rooms.map(room => (
                            <Card 
                              key={room.id}
                              className={cn(
                                "cursor-pointer transition-all hover:shadow-md",
                                booking.roomType === room.id && "ring-2 ring-primary"
                              )}
                              onClick={() => setBooking(prev => ({ ...prev, roomType: room.id }))}
                            >
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                  <div className="space-y-1">
                                    <h3 className="font-semibold">{room.name}</h3>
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
                          ))}
                        </div>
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
                    <div className="space-y-6">
                      <div>
                        <h3 className="font-semibold mb-4">Booking Summary</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Guest:</span>
                            <span>{booking.firstName} {booking.lastName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Room:</span>
                            <span>{selectedRoom?.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Check-in:</span>
                            <span>{booking.checkIn ? format(booking.checkIn, "PPP") : "Not selected"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Check-out:</span>
                            <span>{booking.checkOut ? format(booking.checkOut, "PPP") : "Not selected"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Guests:</span>
                            <span>{booking.guests}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Nights:</span>
                            <span>{nights}</span>
                          </div>
                        </div>
                      </div>

                      {booking.specialRequests && (
                        <div>
                          <h4 className="font-medium mb-2">Special Requests</h4>
                          <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                            {booking.specialRequests}
                          </p>
                        </div>
                      )}

                      <div className="bg-muted/50 p-4 rounded">
                        <p className="text-sm text-muted-foreground mb-4">
                          By confirming this booking, you agree to our terms and conditions. 
                          A confirmation email will be sent to {booking.email}.
                        </p>
                        <p className="text-sm font-medium">
                          Note: This is a booking request. We will contact you within 24 hours to confirm 
                          availability and finalize payment details.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                      disabled={currentStep === 1}
                    >
                      Previous
                    </Button>

                    {currentStep < 3 ? (
                      <Button
                        onClick={() => setCurrentStep(currentStep + 1)}
                        disabled={
                          (currentStep === 1 && !canProceedToStep2) ||
                          (currentStep === 2 && !canProceedToStep3)
                        }
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        onClick={handleSubmitBooking}
                        disabled={isSubmitting || !canProceedToStep3}
                        className="min-w-[120px]"
                      >
                        {isSubmitting ? "Submitting..." : "Confirm Booking"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Booking Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedRoom && (
                    <>
                      <div>
                        <h4 className="font-medium">{selectedRoom.name}</h4>
                        <p className="text-sm text-muted-foreground">{selectedRoom.description}</p>
                      </div>
                      <Separator />
                    </>
                  )}

                  {booking.checkIn && booking.checkOut && (
                    <>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Check-in:</span>
                          <span>{format(booking.checkIn, "MMM dd")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Check-out:</span>
                          <span>{format(booking.checkOut, "MMM dd")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Nights:</span>
                          <span>{nights}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Guests:</span>
                          <span>{booking.guests}</span>
                        </div>
                      </div>
                      <Separator />
                    </>
                  )}

                  {selectedRoom && nights > 0 && (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>${selectedRoom.price} × {nights} nights</span>
                        <span>${subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Taxes & fees</span>
                        <span>${taxes.toFixed(0)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span>${total.toFixed(0)}</span>
                      </div>
                    </div>
                  )}

                  {!selectedRoom && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Select a room to see pricing
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ScrollToTopButton />
    </div>
  );
}
