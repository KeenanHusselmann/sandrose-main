import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Calendar, Users, Mail, Phone, MapPin, Download, Share2, Check } from "lucide-react";
import { format } from "date-fns";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { PageNavigation } from "@/components/PageNavigation";
import { downloadBookingPDF, shareBooking } from "@/lib/pdfGenerator";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";

export default function BookingConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  if (!booking) {
    navigate('/');
    return null;
  }

  // Generate a consistent confirmation number based on booking data
  // Format: SR + YYYYMMDD + _XXX (sequential number)
  // Use useMemo to ensure this is only calculated once and doesn't change on re-renders
  const confirmationNumber = useMemo(() => {
    if (booking.confirmationNumber) {
      return booking.confirmationNumber;
    }
    
    const bookingDate = new Date();
    const dateStr = bookingDate.getFullYear().toString() + 
                   (bookingDate.getMonth() + 1).toString().padStart(2, '0') + 
                   bookingDate.getDate().toString().padStart(2, '0');
    const sequentialNumber = (Date.now() % 1000).toString().padStart(3, '0');
    return `SR${dateStr}_${sequentialNumber}`;
  }, [booking.confirmationNumber]);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      downloadBookingPDF(booking, confirmationNumber);
      toast({
        title: "PDF Downloaded!",
        description: "Your booking confirmation has been downloaded successfully.",
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast({
        title: "Download Error",
        description: "There was an error downloading your confirmation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareBooking = async () => {
    setIsSharing(true);
    try {
      const result = await shareBooking(booking, confirmationNumber);
      
      if (result === 'copied') {
        toast({
          title: "Copied to Clipboard!",
          description: "Your booking details have been copied to your clipboard.",
        });
      } else {
        toast({
          title: "Shared Successfully!",
          description: "Your booking confirmation has been shared.",
        });
      }
    } catch (error) {
      console.error('Error sharing booking:', error);
      toast({
        title: "Sharing Error", 
        description: "There was an error sharing your booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSharing(false);
    }
  };

    return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Success Header */}
      <section className="py-20 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-start mb-6">
            <PageNavigation showBack={true} showHome={true} className="mb-4" />
          </div>
          <div className="max-w-2xl mx-auto text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Booking Request Submitted!
            </h1>
            <p className="text-xl text-muted-foreground">
              Thank you for choosing Sand Rose Guesthouse. We'll contact you within 24 hours to confirm your reservation.
            </p>
            <Badge className="mt-4 text-lg px-4 py-2 bg-green-600">
              Confirmation #: {confirmationNumber}
            </Badge>
          </div>
        </div>
      </section>      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto grid lg:grid-cols-3 gap-8">
          {/* Booking Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Booking Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Accommodation</h4>
                    <div className="space-y-2 text-sm">
                      <div><strong>Room:</strong> {booking.room.name}</div>
                      <div><strong>Check-in:</strong> {format(booking.checkIn, "PPPP")}</div>
                      <div><strong>Check-out:</strong> {format(booking.checkOut, "PPPP")}</div>
                      <div><strong>Nights:</strong> {booking.nights}</div>
                      <div><strong>Guests:</strong> {booking.guests}</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3">Guest Information</h4>
                    <div className="space-y-2 text-sm">
                      <div><strong>Name:</strong> {booking.firstName} {booking.lastName}</div>
                      <div><strong>Email:</strong> {booking.email}</div>
                      <div><strong>Phone:</strong> {booking.phone}</div>
                      <div><strong>Confirmation:</strong> {confirmationNumber}</div>
                    </div>
                  </div>
                </div>

                {booking.specialRequests && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold mb-2">Special Requests</h4>
                      <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                        {booking.specialRequests}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Location & Contact</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Address</h4>
                    <div className="text-sm space-y-1">
                      <div>Sand Rose Luxury Guesthouse</div>
                      <div>123 Desert View Road</div>
                      <div>Klein Windhoek, Windhoek</div>
                      <div>Khomas Region, Namibia</div>
                      <div>+264 61 123 4567</div>
                      <div>info@sandrose-guesthouse.com</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3">Check-in Information</h4>
                    <div className="text-sm space-y-1">
                      <div><strong>Check-in:</strong> 3:00 PM - 8:00 PM</div>
                      <div><strong>Check-out:</strong> 11:00 AM</div>
                      <div><strong>Reception:</strong> 24/7 assistance</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>What Happens Next?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
                    <div>
                      <strong>Confirmation Call (Within 24 hours)</strong>
                      <p className="text-muted-foreground">We'll contact you to confirm availability and discuss payment options.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
                    <div>
                      <strong>Payment Processing</strong>
                      <p className="text-muted-foreground">Secure payment via bank transfer or credit card (details will be provided).</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>
                    <div>
                      <strong>Final Confirmation</strong>
                      <p className="text-muted-foreground">You'll receive a detailed confirmation email with all booking information.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">4</div>
                    <div>
                      <strong>Enjoy Your Stay!</strong>
                      <p className="text-muted-foreground">Arrive and experience the luxury of Sand Rose Guesthouse.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Banking Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
                  <div className="font-semibold text-primary mb-2">For Direct Bank Transfer:</div>
                  <div><strong>Bank:</strong> First National Bank Namibia</div>
                  <div><strong>Account Holder:</strong> Sand Rose Guesthouse (Pty) Ltd</div>
                  <div><strong>Account Number:</strong> 1234567890</div>
                  <div><strong>Branch Code:</strong> 280172</div>
                  <div><strong>Swift Code:</strong> FIRNNANX</div>
                  <div className="pt-2 border-t border-muted-foreground/20">
                    <strong>Reference:</strong> Use confirmation number {confirmationNumber}
                  </div>
                  <div className="text-xs text-muted-foreground pt-2">
                    Payment is due 48 hours before check-in date.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary & Actions */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Price Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>${booking.room.price} × {booking.nights} nights</span>
                    <span>${(booking.room.price * booking.nights).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & fees</span>
                    <span>${(booking.total - (booking.room.price * booking.nights)).toFixed(0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${booking.total.toFixed(0)}</span>
                  </div>
                </div>
                
                <div className="pt-4 space-y-3">
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={handleDownloadPDF}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download Confirmation
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={handleShareBooking}
                    disabled={isSharing}
                  >
                    {isSharing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                        Sharing...
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4 mr-2" />
                        Share Booking
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-primary" />
                    <span>+264 61 123 4567</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-primary" />
                    <span>info@sandrose-guesthouse.com</span>
                  </div>
                </div>
                
                <div className="pt-3">
                  <Button className="w-full" variant="outline" onClick={() => navigate('/')}>
                    Return to Homepage
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-primary/10 to-secondary/10">
              <CardContent className="p-6 text-center">
                <h4 className="font-semibold mb-2">Follow Us</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Stay updated with the latest from Sand Rose Guesthouse
                </p>
                <div className="flex justify-center space-x-4">
                  <Button size="sm" variant="outline">Facebook</Button>
                  <Button size="sm" variant="outline">Instagram</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ScrollToTopButton />
    </div>
  );
}
