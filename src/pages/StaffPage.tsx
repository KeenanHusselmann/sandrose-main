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
import {
  Calendar,
  LogOut,
  Eye,
  Home,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  MapPin
} from "lucide-react";

interface Booking {
  id: string;
  guest_name: string;
  email: string;
  phone?: string;
  check_in: string;
  check_out: string;
  room_type: string;
  status: string;
  total_amount: number;
  special_requests?: string;
}

const StaffPage = () => {
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [todayBookings, setTodayBookings] = useState({
    checkIns: 0,
    checkOuts: 0,
    currentGuests: 8
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
    loadStaffData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin/login");
      return;
    }
    
    setUser(session.user);
    
    // Staff can access this page, but redirect admin to admin page
    const userRole = session.user.user_metadata?.role;
    if (userRole === 'admin') {
      navigate("/admin");
      return;
    }
  };

  const loadStaffData = async () => {
    try {
      // Mock data for staff dashboard - limited to operational data
      setTodayBookings({
        checkIns: 3,
        checkOuts: 2,
        currentGuests: 8
      });

      // Mock bookings data - staff only sees current/upcoming bookings
      setBookings([
        {
          id: "1",
          guest_name: "Alessandro Romano",
          email: "alessandro@email.com",
          phone: "+264 81 123 4567",
          check_in: "2025-09-08",
          check_out: "2025-09-11",
          room_type: "Tuscany Suite",
          status: "checked-in",
          total_amount: 1350,
          special_requests: "Late check-in requested"
        },
        {
          id: "2",
          guest_name: "Sophia Martinez",
          email: "sophia@email.com",
          phone: "+264 81 765 4321",
          check_in: "2025-09-08",
          check_out: "2025-09-12",
          room_type: "Roma Villa",
          status: "arriving-today",
          total_amount: 3750,
          special_requests: "Vegetarian breakfast, ground floor room"
        },
        {
          id: "3",
          guest_name: "Marco Bianchi",
          email: "marco@email.com",
          phone: "+264 81 555 0123",
          check_in: "2025-09-07",
          check_out: "2025-09-08",
          room_type: "Venice Room",
          status: "checking-out",
          total_amount: 850
        },
        {
          id: "4",
          guest_name: "Isabella Ferrari",
          email: "isabella@email.com",
          check_in: "2025-09-09",
          check_out: "2025-09-13",
          room_type: "Florence Suite",
          status: "confirmed",
          total_amount: 2400
        }
      ]);
    } catch (error) {
      console.error("Error loading staff data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "checked-in": return "bg-blue-100 text-blue-800";
      case "arriving-today": return "bg-green-100 text-green-800";
      case "checking-out": return "bg-orange-100 text-orange-800";
      case "confirmed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "checked-in": return <CheckCircle className="h-4 w-4" />;
      case "arriving-today": return <Clock className="h-4 w-4" />;
      case "checking-out": return <AlertCircle className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  const handleCheckIn = (bookingId: string) => {
    toast({
      title: "Guest Checked In",
      description: "Guest has been successfully checked in.",
    });
  };

  const handleCheckOut = (bookingId: string) => {
    toast({
      title: "Guest Checked Out",
      description: "Guest has been successfully checked out.",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-4">
            <SandRoseLogo size="sm" />
            <div className="text-xl font-semibold text-foreground">Staff Dashboard</div>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={() => navigate("/")}>
              <Home className="h-4 w-4 mr-2" />
              Back to Website
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-muted/30 min-h-screen p-6">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground mb-4">
              Welcome, {user?.user_metadata?.full_name || user?.email}
            </div>
            <Button variant="ghost" className="w-full justify-start">
              <Calendar className="h-4 w-4 mr-2" />
              Today's Schedule
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              Guest Management
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Today's Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Check-ins Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{todayBookings.checkIns}</div>
                <p className="text-xs text-muted-foreground">Guests arriving today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Check-outs Today</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{todayBookings.checkOuts}</div>
                <p className="text-xs text-muted-foreground">Guests departing today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Guests</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{todayBookings.currentGuests}</div>
                <p className="text-xs text-muted-foreground">Currently staying</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different sections */}
          <Tabs defaultValue="today" className="space-y-4">
            <TabsList>
              <TabsTrigger value="today">Today's Schedule</TabsTrigger>
              <TabsTrigger value="guests">Current Guests</TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming Arrivals</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="space-y-4">
              <h3 className="text-lg font-semibold">Today's Check-ins & Check-outs</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {bookings
                  .filter(b => b.status === 'arriving-today' || b.status === 'checking-out')
                  .map((booking) => (
                    <Card key={booking.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{booking.guest_name}</CardTitle>
                            <CardDescription>{booking.room_type}</CardDescription>
                          </div>
                          <Badge className={getStatusColor(booking.status)}>
                            {getStatusIcon(booking.status)}
                            <span className="ml-1">{booking.status.replace('-', ' ')}</span>
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{booking.email}</span>
                          </div>
                          {booking.phone && (
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{booking.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">
                              {new Date(booking.check_in).toLocaleDateString()} - {new Date(booking.check_out).toLocaleDateString()}
                            </span>
                          </div>
                          {booking.special_requests && (
                            <div className="bg-yellow-50 p-3 rounded-md">
                              <p className="text-sm font-medium text-yellow-800">Special Requests:</p>
                              <p className="text-sm text-yellow-700">{booking.special_requests}</p>
                            </div>
                          )}
                          <div className="flex space-x-2 mt-4">
                            {booking.status === 'arriving-today' && (
                              <Button size="sm" onClick={() => handleCheckIn(booking.id)}>
                                Check In
                              </Button>
                            )}
                            {booking.status === 'checking-out' && (
                              <Button size="sm" onClick={() => handleCheckOut(booking.id)}>
                                Check Out
                              </Button>
                            )}
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="guests" className="space-y-4">
              <h3 className="text-lg font-semibold">Current Guests</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {bookings
                  .filter(b => b.status === 'checked-in')
                  .map((booking) => (
                    <Card key={booking.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{booking.guest_name}</CardTitle>
                            <CardDescription>{booking.room_type}</CardDescription>
                          </div>
                          <Badge className={getStatusColor(booking.status)}>
                            {getStatusIcon(booking.status)}
                            <span className="ml-1">Checked In</span>
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{booking.email}</span>
                          </div>
                          {booking.phone && (
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{booking.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">
                              Staying until {new Date(booking.check_out).toLocaleDateString()}
                            </span>
                          </div>
                          {booking.special_requests && (
                            <div className="bg-blue-50 p-3 rounded-md">
                              <p className="text-sm font-medium text-blue-800">Notes:</p>
                              <p className="text-sm text-blue-700">{booking.special_requests}</p>
                            </div>
                          )}
                          <div className="flex space-x-2 mt-4">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="upcoming" className="space-y-4">
              <h3 className="text-lg font-semibold">Upcoming Arrivals</h3>
              <div className="space-y-4">
                {bookings
                  .filter(b => b.status === 'confirmed')
                  .map((booking) => (
                    <Card key={booking.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="font-semibold text-lg">{booking.guest_name}</div>
                            <div className="text-muted-foreground">{booking.room_type}</div>
                            <div className="flex items-center space-x-4 text-sm">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>Arriving {new Date(booking.check_in).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Mail className="h-4 w-4" />
                                <span>{booking.email}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(booking.status)}>
                              Confirmed
                            </Badge>
                            <div className="text-sm text-muted-foreground mt-2">
                              {Math.ceil((new Date(booking.check_in).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
      <ScrollToTopButton />
    </div>
  );
};

export default StaffPage;
