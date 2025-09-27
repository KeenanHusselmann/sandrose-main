import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Users, Award, Star, Heart, Leaf, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BottomHomeButton } from "@/components/BottomHomeButton";
import ScrollToTopButton from "@/components/ScrollToTopButton";

export default function AboutPage() {
  const navigate = useNavigate();

  const values = [
    {
      icon: <Heart className="h-8 w-8 text-amber-600" />,
      title: "Hospitality",
      description: "We believe in genuine warmth and personalized service that makes every guest feel at home."
    },
    {
      icon: <Leaf className="h-8 w-8 text-green-600" />,
      title: "Sustainability",
      description: "Committed to eco-friendly practices and supporting our local Namibian community."
    },
    {
      icon: <Award className="h-8 w-8 text-yellow-600" />,
      title: "Excellence",
      description: "We strive for perfection in every detail, from our rooms to our service."
    },
    {
      icon: <Shield className="h-8 w-8 text-blue-600" />,
      title: "Trust",
      description: "Building lasting relationships through transparency, reliability, and integrity."
    }
  ];

  const features = [
    "Award-winning Mediterranean architecture",
    "Locally sourced materials and artwork",
    "Solar-powered energy systems",
    "Organic garden and fresh herbs",
    "Curated local experience packages",
    "24/7 personalized concierge service"
  ];

  const team = [
    {
      name: "Elena Rodriguez",
      role: "General Manager",
      description: "With 15 years in luxury hospitality, Elena ensures every stay exceeds expectations."
    },
    {
      name: "James Mukamuri",
      role: "Head Chef",
      description: "Local culinary expert specializing in modern Namibian cuisine with international flair."
    },
    {
      name: "Sarah Williams",
      role: "Guest Experience Director",
      description: "Passionate about creating memorable experiences and connecting guests with Namibian culture."
    }
  ];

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
            <MapPin className="h-4 w-4 mr-2" />
            Windhoek, Namibia
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-600">
            About Sand Rose
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
            A luxury guesthouse where Mediterranean elegance meets Namibian warmth, 
            creating unforgettable experiences in the heart of Africa.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <div className="flex items-center space-x-3 text-sm bg-white/80 backdrop-blur-sm border border-amber-200/50 px-6 py-3 rounded-full hover:bg-amber-50 transition-colors shadow-sm">
              <Clock className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-gray-700">Est. 2018</span>
            </div>
            <div className="flex items-center space-x-3 text-sm bg-white/80 backdrop-blur-sm border border-amber-200/50 px-6 py-3 rounded-full hover:bg-amber-50 transition-colors shadow-sm">
              <Users className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-gray-700">500+ Happy Guests</span>
            </div>
            <div className="flex items-center space-x-3 text-sm bg-white/80 backdrop-blur-sm border border-amber-200/50 px-6 py-3 rounded-full hover:bg-amber-50 transition-colors shadow-sm">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="font-medium text-gray-700">4.9/5 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-6">Our Story</h2>
              <div className="space-y-6 text-gray-600">
                <p className="text-base leading-relaxed">
                  Sand Rose was born from a dream to create a sanctuary where the timeless 
                  beauty of Mediterranean architecture harmonizes with the raw splendor of 
                  the Namibian landscape. Founded in 2018 by passionate hospitality veterans, 
                  our guesthouse represents more than just accommodation—it's a gateway to 
                  authentic Namibian experiences.
                </p>
                <p className="text-base leading-relaxed">
                  Every detail has been thoughtfully crafted, from the locally sourced 
                  sandstone that gives our walls their warm glow to the indigenous plants 
                  that grace our gardens. We believe that luxury lies not just in comfort, 
                  but in creating meaningful connections between our guests, our community, 
                  and the breathtaking environment that surrounds us.
                </p>
                <p className="text-base leading-relaxed">
                  Today, Sand Rose stands as a testament to sustainable luxury tourism, 
                  supporting local artisans and communities while providing our guests 
                  with an unforgettable taste of Namibian hospitality.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative overflow-hidden rounded-lg shadow-xl">
                <img 
                  src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop&crop=center" 
                  alt="Sand Rose Guesthouse exterior" 
                  className="w-full h-[400px] object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
              <div className="absolute -bottom-6 -left-6 bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-lg shadow-lg backdrop-blur-sm">
                <div className="text-2xl font-bold">7</div>
                <div className="text-sm font-medium">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50/50 to-orange-50/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Our Values</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do at Sand Rose
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center border-2 border-amber-200/50 hover:border-amber-300/70 transition-all duration-300 hover:shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="flex justify-center mb-6">
                    <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-4 rounded-full shadow-sm">
                      {value.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-4 text-gray-800">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="relative overflow-hidden rounded-lg shadow-xl">
                <img 
                  src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop&crop=center" 
                  alt="Sand Rose interior" 
                  className="w-full h-[400px] object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-6">What Makes Us Special</h2>
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-amber-50 transition-colors">
                    <div className="w-3 h-3 bg-gradient-to-r from-amber-600 to-orange-600 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-600 font-medium">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <Button 
                  onClick={() => navigate("/rooms")}
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg transition-all duration-300"
                >
                  Explore Our Rooms
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50/50 to-orange-50/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Meet Our Team</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The passionate individuals dedicated to making your stay extraordinary
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="border border-amber-200/50 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300">
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                    <span className="text-2xl font-bold text-white">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">{member.name}</h3>
                  <Badge variant="secondary" className="mb-3 bg-amber-100 text-amber-800 border-amber-200">{member.role}</Badge>
                  <p className="text-gray-600 text-sm">{member.description}</p>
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
            Ready to Experience Sand Rose?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join hundreds of satisfied guests who have made Sand Rose their home away from home.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate("/book")}
              className="px-8 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg transition-all duration-300"
            >
              Book Your Stay
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => navigate("/contact")}
              className="px-8 border-amber-200 text-amber-800 hover:bg-amber-50 hover:border-amber-300"
            >
              Get in Touch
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
