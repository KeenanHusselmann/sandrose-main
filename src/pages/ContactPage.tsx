import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  MessageCircle, 
  Calendar,
  Car,
  Plane,
  Camera,
  Utensils,
  Info
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BottomHomeButton } from "@/components/BottomHomeButton";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    inquiryType: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contactInfo = [
    {
      icon: <MapPin className="h-6 w-6 text-amber-600" />,
      title: "Address",
      details: ["123 Olive Street", "Klein Windhoek", "Windhoek, Namibia"],
      action: "Get Directions"
    },
    {
      icon: <Phone className="h-6 w-6 text-amber-600" />,
      title: "Phone",
      details: ["+264 61 123 456", "+264 81 234 567"],
      action: "Call Now"
    },
    {
      icon: <Mail className="h-6 w-6 text-amber-600" />,
      title: "Email",
      details: ["info@sandrose.com", "reservations@sandrose.com"],
      action: "Send Email"
    },
    {
      icon: <Clock className="h-6 w-6 text-amber-600" />,
      title: "Hours",
      details: ["Reception: 24/7", "Check-in: 2:00 PM", "Check-out: 11:00 AM"],
      action: null
    }
  ];

  const inquiryTypes = [
    { value: "booking", label: "Room Booking", icon: <Calendar className="h-4 w-4" /> },
    { value: "general", label: "General Inquiry", icon: <Info className="h-4 w-4" /> },
    { value: "transport", label: "Transportation", icon: <Car className="h-4 w-4" /> },
    { value: "dining", label: "Dining Services", icon: <Utensils className="h-4 w-4" /> },
    { value: "events", label: "Events & Functions", icon: <Camera className="h-4 w-4" /> },
    { value: "airport", label: "Airport Transfer", icon: <Plane className="h-4 w-4" /> }
  ];

  const faqs = [
    {
      question: "How far are you from Hosea Kutako International Airport?",
      answer: "We're approximately 45 minutes from the airport. We offer complimentary airport transfers for stays of 3 nights or more."
    },
    {
      question: "Do you provide meal services?",
      answer: "Yes! We offer breakfast, lunch, and dinner featuring local Namibian cuisine and international dishes. All meals use fresh, locally sourced ingredients."
    },
    {
      question: "What activities can you arrange?",
      answer: "We can arrange city tours, wildlife safaris, cultural experiences, and day trips to nearby attractions like Daan Viljoen Game Reserve."
    },
    {
      question: "Is Wi-Fi available?",
      answer: "Yes, complimentary high-speed Wi-Fi is available throughout the property, including all guest rooms and common areas."
    }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Message Sent!",
        description: "Thank you for contacting us. We'll get back to you within 24 hours."
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        inquiryType: ''
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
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
            <MessageCircle className="h-4 w-4 mr-2" />
            Get in Touch
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-600">
            Contact Sand Rose
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
            We're here to help make your stay unforgettable. Reach out with any questions, 
            special requests, or to start planning your perfect Namibian getaway.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info, index) => (
              <Card key={index} className="text-center border-2 border-amber-200/50 hover:border-amber-300/70 transition-all duration-300 hover:shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex justify-center mb-4">
                    <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-3 rounded-full shadow-sm">
                      {info.icon}
                    </div>
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-800">{info.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-6">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-sm text-gray-600 leading-relaxed font-medium">
                        {detail}
                      </p>
                    ))}
                  </div>
                  {info.action && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 hover:border-amber-300 text-amber-800 font-medium shadow-sm"
                    >
                      {info.action}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <Card className="border-2 border-amber-200/50 shadow-xl bg-white/90 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200/50">
                <CardTitle className="text-2xl font-semibold text-gray-800">Send us a Message</CardTitle>
                <CardDescription className="text-base text-gray-600">
                  Fill out the form below and we'll get back to you within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                      <Input
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Your name"
                        className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="your.email@example.com"
                        className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="+264 81 234 567"
                        className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="inquiryType" className="text-sm font-medium">Inquiry Type</Label>
                      <Select value={formData.inquiryType} onValueChange={(value) => handleInputChange('inquiryType', value)}>
                        <SelectTrigger className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20">
                          <SelectValue placeholder="Select inquiry type" />
                        </SelectTrigger>
                        <SelectContent>
                          {inquiryTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center space-x-2">
                                {type.icon}
                                <span>{type.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-sm font-medium">Subject *</Label>
                    <Input
                      id="subject"
                      required
                      value={formData.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      placeholder="Brief description of your inquiry"
                      className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-sm font-medium">Message *</Label>
                    <Textarea
                      id="message"
                      required
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      placeholder="Tell us more about your inquiry or special requests..."
                      rows={6}
                      className="border-amber-200/50 focus:border-amber-400 focus:ring-amber-400/20 resize-none"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg py-3 text-base font-medium transition-all duration-300"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Map & Additional Info */}
            <div className="space-y-6">
              {/* Map Placeholder */}
              <Card className="border-2 border-amber-200/50 shadow-xl bg-white/90 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200/50">
                  <CardTitle className="text-xl font-semibold text-gray-800">Our Location</CardTitle>
                  <CardDescription className="text-base text-gray-600">
                    Located in the heart of Klein Windhoek, easily accessible from the city center.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg h-64 flex items-center justify-center border border-amber-200/50">
                    <div className="text-center">
                      <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-4 rounded-full mb-4 mx-auto w-fit shadow-sm">
                        <MapPin className="h-12 w-12 text-amber-600" />
                      </div>
                      <p className="text-sm text-gray-600 mb-4 font-medium">Interactive Map</p>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 hover:border-amber-300 text-amber-800 font-medium shadow-sm"
                      >
                        View on Google Maps
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="border-2 border-amber-200/50 shadow-xl bg-white/90 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200/50">
                  <CardTitle className="text-xl font-semibold text-gray-800">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 hover:border-amber-300 h-12 text-amber-800 font-medium shadow-sm"
                    onClick={() => navigate("/book")}
                  >
                    <Calendar className="h-5 w-5 mr-3 text-amber-600" />
                    <span className="font-medium">Make a Reservation</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 hover:border-amber-300 h-12 text-amber-800 font-medium shadow-sm"
                    onClick={() => navigate("/rooms")}
                  >
                    <Camera className="h-5 w-5 mr-3 text-amber-600" />
                    <span className="font-medium">View Our Rooms</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 hover:border-amber-300 h-12 text-amber-800 font-medium shadow-sm"
                  >
                    <Phone className="h-5 w-5 mr-3 text-amber-600" />
                    <span className="font-medium">Call Us Now</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50/50 to-orange-50/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">
              Quick answers to common questions about Sand Rose
            </p>
          </div>
          
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <Card key={index} className="border border-amber-200/50 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Ready to Visit Sand Rose?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Don't wait to experience the luxury and warmth of our Namibian hospitality.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate("/book")}
              className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg transition-all duration-300"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Book Now
            </Button>
            <Button 
              variant="ghost" 
              size="lg" 
              onClick={() => navigate("/about")}
              className="px-8 py-3 bg-white/80 backdrop-blur-sm border border-amber-200 hover:bg-amber-50 text-gray-700 hover:text-amber-800 shadow-sm"
            >
              <Info className="h-5 w-5 mr-2" />
              Learn More About Us
            </Button>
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
