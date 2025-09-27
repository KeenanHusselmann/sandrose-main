import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReviewSubmissionForm from "@/components/ReviewSubmissionForm";
import ReviewsSection from "@/components/ReviewsSection";
import { BottomHomeButton } from "@/components/BottomHomeButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Users, Award, TrendingUp } from "lucide-react";

const ReviewsPage = () => {
  const [activeTab, setActiveTab] = useState("view");

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-sand-light to-sand py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Guest Reviews
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover what our guests say about their experiences at Sand Rose Luxury Guesthouse
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="text-center">
              <CardContent className="p-6">
                <Star className="h-8 w-8 text-luxury-gold mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-foreground">4.9</h3>
                <p className="text-sm text-muted-foreground">Average Rating</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-6">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-foreground">500+</h3>
                <p className="text-sm text-muted-foreground">Happy Guests</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-6">
                <Award className="h-8 w-8 text-earth mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-foreground">98%</h3>
                <p className="text-sm text-muted-foreground">Recommend Us</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-6">
                <TrendingUp className="h-8 w-8 text-luxury-gold mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-foreground">Excellence</h3>
                <p className="text-sm text-muted-foreground">Award Winner</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-6xl mx-auto">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
              <TabsTrigger value="view">Read Reviews</TabsTrigger>
              <TabsTrigger value="write">Write Review</TabsTrigger>
            </TabsList>
            
            <TabsContent value="view" className="space-y-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-4">What Our Guests Say</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Read authentic reviews from guests who have experienced the luxury and hospitality of Sand Rose.
                </p>
              </div>
              <ReviewsSection />
            </TabsContent>
            
            <TabsContent value="write" className="space-y-8">
              <ReviewSubmissionForm />
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <BottomHomeButton />
      {/* Add bottom padding for mobile to prevent overlap */}
      <div className="h-20 md:hidden"></div>
    </div>
  );
};

export default ReviewsPage;
