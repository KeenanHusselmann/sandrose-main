import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Users, Award, Star, Heart, Leaf, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageNavigation } from "@/components/PageNavigation";
import ScrollToTopButton from "@/components/ScrollToTopButton";

export default function AboutPage() {
  const navigate = useNavigate();

  const values = [
    {
      icon: <Heart className="h-8 w-8 text-primary" />,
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
      <PageNavigation />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-4" variant="secondary">
            <MapPin className="h-4 w-4 mr-2" />
            Windhoek, Namibia
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            About Sand Rose
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            A luxury guesthouse where Mediterranean elegance meets Namibian warmth, 
            creating unforgettable experiences in the heart of Africa.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <div className="flex items-center space-x-2 text-sm bg-muted px-4 py-2 rounded-full">
              <Clock className="h-4 w-4 text-primary" />
              <span>Est. 2018</span>
            </div>
            <div className="flex items-center space-x-2 text-sm bg-muted px-4 py-2 rounded-full">
              <Users className="h-4 w-4 text-primary" />
              <span>500+ Happy Guests</span>
            </div>
            <div className="flex items-center space-x-2 text-sm bg-muted px-4 py-2 rounded-full">
              <Star className="h-4 w-4 text-yellow-500" />
              <span>4.9/5 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">Our Story</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Sand Rose was born from a dream to create a sanctuary where the timeless 
                  beauty of Mediterranean architecture harmonizes with the raw splendor of 
                  the Namibian landscape. Founded in 2018 by passionate hospitality veterans, 
                  our guesthouse represents more than just accommodation—it's a gateway to 
                  authentic Namibian experiences.
                </p>
                <p>
                  Every detail has been thoughtfully crafted, from the locally sourced 
                  sandstone that gives our walls their warm glow to the indigenous plants 
                  that grace our gardens. We believe that luxury lies not just in comfort, 
                  but in creating meaningful connections between our guests, our community, 
                  and the breathtaking environment that surrounds us.
                </p>
                <p>
                  Today, Sand Rose stands as a testament to sustainable luxury tourism, 
                  supporting local artisans and communities while providing our guests 
                  with an unforgettable taste of Namibian hospitality.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop&crop=center" 
                alt="Sand Rose Guesthouse exterior" 
                className="rounded-lg shadow-xl w-full h-[400px] object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-lg shadow-lg">
                <div className="text-2xl font-bold">7</div>
                <div className="text-sm">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Our Values</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The principles that guide everything we do at Sand Rose
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="flex justify-center mb-4">
                    {value.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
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
              <img 
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop&crop=center" 
                alt="Sand Rose interior" 
                className="rounded-lg shadow-xl w-full h-[400px] object-cover"
              />
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">What Makes Us Special</h2>
              <div className="space-y-3">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <Button 
                  onClick={() => navigate("/rooms")}
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Explore Our Rooms
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Meet Our Team</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The passionate individuals dedicated to making your stay extraordinary
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index}>
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/70 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{member.name}</h3>
                  <Badge variant="secondary" className="mb-3">{member.role}</Badge>
                  <p className="text-muted-foreground text-sm">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Experience Sand Rose?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join hundreds of satisfied guests who have made Sand Rose their home away from home.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate("/book")}
              className="px-8"
            >
              Book Your Stay
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => navigate("/contact")}
              className="px-8"
            >
              Get in Touch
            </Button>
          </div>
        </div>
      </section>

      <ScrollToTopButton />
    </div>
  );
}
