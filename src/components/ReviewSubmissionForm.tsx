import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Calendar, MapPin, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface EligibleBooking {
  booking_id: string;
  booking_reference: string;
  room_name: string;
  check_in_date: string;
  check_out_date: string;
  total_amount: number;
  has_review: boolean;
}

interface SubmittedReview {
  id: string;
  rating: number;
  review_text: string;
  status: string;
  created_at: string;
  booking_id: string;
  room_name?: string;
}

const ReviewSubmissionForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [eligibleBookings, setEligibleBookings] = useState<EligibleBooking[]>([]);
  const [submittedReviews, setSubmittedReviews] = useState<SubmittedReview[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<string>("");
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user?.email) {
      fetchEligibleBookings();
      fetchSubmittedReviews();
    }
  }, [user]);

  const fetchEligibleBookings = async () => {
    if (!user?.email) return;

    try {
      const { data, error } = await supabase.rpc('get_eligible_bookings_for_review', {
        guest_email: user.email
      });

      if (error) throw error;
      setEligibleBookings(data || []);
    } catch (error) {
      console.error("Error fetching eligible bookings:", error);
      toast({
        title: "Error",
        description: "Failed to load your bookings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmittedReviews = async () => {
    if (!user?.email) return;

    try {
      // Get guest ID first
      const { data: guestData, error: guestError } = await supabase
        .from('guests')
        .select('id')
        .eq('email', user.email)
        .single();

      if (guestError) throw guestError;

      // Fetch reviews for this guest
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
          id,
          rating,
          review_text,
          status,
          created_at,
          booking_id,
          bookings!inner(
            rooms!inner(name)
          )
        `)
        .eq('guest_id', guestData.id)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      const formattedReviews = reviewsData.map(review => ({
        ...review,
        room_name: review.bookings?.rooms?.name || 'Unknown Room'
      }));

      setSubmittedReviews(formattedReviews);
    } catch (error) {
      console.error("Error fetching submitted reviews:", error);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedBooking || rating === 0 || !reviewText.trim()) {
      toast({
        title: "Incomplete Form",
        description: "Please select a booking, provide a rating, and write your review.",
        variant: "destructive",
      });
      return;
    }

    if (!user?.email) {
      toast({
        title: "Authentication Error",
        description: "Please log in to submit a review.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Get guest ID
      const { data: guestData, error: guestError } = await supabase
        .from('guests')
        .select('id, first_name, last_name')
        .eq('email', user.email)
        .single();

      if (guestError) throw guestError;

      // Submit review
      const { error: reviewError } = await supabase
        .from('reviews')
        .insert({
          guest_id: guestData.id,
          booking_id: selectedBooking,
          guest_name: `${guestData.first_name} ${guestData.last_name}`,
          rating,
          review_text: reviewText.trim(),
          status: 'pending'
        });

      if (reviewError) throw reviewError;

      toast({
        title: "Review Submitted!",
        description: "Thank you for your review. It will be published after moderation.",
      });

      // Reset form
      setSelectedBooking("");
      setRating(0);
      setReviewText("");
      
      // Refresh data
      fetchEligibleBookings();
      fetchSubmittedReviews();

    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (currentRating: number, interactive: boolean = false) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-6 w-6 cursor-pointer transition-colors ${
          i < (interactive ? (hoverRating || currentRating) : currentRating)
            ? "text-luxury-gold fill-current" 
            : "text-gray-300"
        }`}
        onClick={interactive ? () => setRating(i + 1) : undefined}
        onMouseEnter={interactive ? () => setHoverRating(i + 1) : undefined}
        onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
      />
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'rejected':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Published';
      case 'pending':
        return 'Under Review';
      case 'rejected':
        return 'Not Approved';
      default:
        return 'Unknown';
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
            <p className="text-muted-foreground">
              Please sign in to write a review for your stay at Sand Rose Luxury Guesthouse.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const availableBookings = eligibleBookings.filter(booking => !booking.has_review);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Share Your Experience</h1>
          <p className="text-xl text-muted-foreground">
            Help future guests by sharing your experience at Sand Rose Luxury Guesthouse
          </p>
        </div>

        {/* Review Submission Form */}
        {availableBookings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Write a New Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Booking Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Your Stay
                </label>
                <div className="grid gap-3">
                  {availableBookings.map((booking) => (
                    <Card 
                      key={booking.booking_id}
                      className={`cursor-pointer transition-all ${
                        selectedBooking === booking.booking_id 
                          ? 'ring-2 ring-primary bg-primary/5' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedBooking(booking.booking_id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{booking.room_name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground mt-1">
                              <Calendar className="h-4 w-4 mr-1" />
                              {new Date(booking.check_in_date).toLocaleDateString()} - {new Date(booking.check_out_date).toLocaleDateString()}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Booking #{booking.booking_reference}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${booking.total_amount}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Overall Rating *
                </label>
                <div className="flex space-x-1">
                  {renderStars(rating, true)}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {rating} out of 5 stars
                  </p>
                )}
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Your Review *
                </label>
                <Textarea
                  placeholder="Share your experience at Sand Rose Luxury Guesthouse. What did you love most about your stay?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="min-h-32"
                  maxLength={1000}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  {reviewText.length}/1000 characters
                </p>
              </div>

              {/* Submit Button */}
              <Button 
                onClick={handleSubmitReview}
                disabled={!selectedBooking || rating === 0 || !reviewText.trim() || isSubmitting}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* No Available Bookings */}
        {availableBookings.length === 0 && eligibleBookings.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Completed Stays</h3>
              <p className="text-muted-foreground">
                You can write a review after completing a stay at Sand Rose Luxury Guesthouse.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Already Reviewed */}
        {availableBookings.length === 0 && eligibleBookings.length > 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Thank You!</h3>
              <p className="text-muted-foreground">
                You have already submitted reviews for all your completed stays.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Submitted Reviews */}
        {submittedReviews.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {submittedReviews.map((review) => (
                  <Card key={review.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold">{review.room_name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex space-x-1">
                              {renderStars(review.rating)}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {review.rating}/5
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(review.status)}
                          <span className="text-sm font-medium">
                            {getStatusText(review.status)}
                          </span>
                        </div>
                      </div>
                      <p className="text-foreground mb-3">{review.review_text}</p>
                      <p className="text-sm text-muted-foreground">
                        Submitted on {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ReviewSubmissionForm;
