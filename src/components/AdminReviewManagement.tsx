import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Star, Check, X, Eye, MessageSquare, Calendar, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReviewWithDetails {
  id: string;
  guest_name: string;
  rating: number;
  review_text: string;
  status: string;
  is_featured: boolean;
  created_at: string;
  updated_at?: string;
  admin_notes?: string;
  booking_reference?: string;
  room_name?: string;
  guest_email?: string;
}

const AdminReviewManagement = () => {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<ReviewWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedReview, setSelectedReview] = useState<ReviewWithDetails | null>(null);
  const [adminNotes, setAdminNotes] = useState<string>("");
  const [actionLoading, setActionLoading] = useState<string>("");

  useEffect(() => {
    fetchReviews();
  }, [selectedStatus]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("reviews")
        .select(`
          *,
          bookings!inner(
            booking_reference,
            rooms!inner(name),
            guests!inner(email)
          )
        `)
        .order("created_at", { ascending: false });

      if (selectedStatus !== "all") {
        query = query.eq("status", selectedStatus);
      }

      const { data, error } = await query;

      if (error) throw error;

      const formattedReviews = data.map(review => ({
        ...review,
        booking_reference: review.bookings?.booking_reference,
        room_name: review.bookings?.rooms?.name,
        guest_email: review.bookings?.guests?.email,
      }));

      setReviews(formattedReviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({
        title: "Error",
        description: "Failed to load reviews. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateReviewStatus = async (reviewId: string, newStatus: string, notes?: string) => {
    setActionLoading(reviewId);
    try {
      const { error } = await supabase
        .from("reviews")
        .update({ 
          status: newStatus,
          admin_notes: notes || null,
          updated_at: new Date().toISOString()
        })
        .eq("id", reviewId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Review ${newStatus} successfully.`,
      });

      fetchReviews();
    } catch (error) {
      console.error("Error updating review:", error);
      toast({
        title: "Error",
        description: "Failed to update review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading("");
    }
  };

  const toggleFeatured = async (reviewId: string, currentFeatured: boolean) => {
    setActionLoading(reviewId);
    try {
      const { error } = await supabase
        .from("reviews")
        .update({ 
          is_featured: !currentFeatured,
          updated_at: new Date().toISOString()
        })
        .eq("id", reviewId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Review ${!currentFeatured ? 'featured' : 'unfeatured'} successfully.`,
      });

      fetchReviews();
    } catch (error) {
      console.error("Error updating featured status:", error);
      toast({
        title: "Error",
        description: "Failed to update featured status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading("");
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating 
            ? "text-luxury-gold fill-current" 
            : "text-muted-foreground"
        }`}
      />
    ));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const filteredReviews = reviews.filter(review => 
    selectedStatus === "all" || review.status === selectedStatus
  );

  const pendingCount = reviews.filter(r => r.status === 'pending').length;
  const approvedCount = reviews.filter(r => r.status === 'approved').length;
  const rejectedCount = reviews.filter(r => r.status === 'rejected').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="animate-pulse">
              <div className="bg-muted h-24 rounded-lg"></div>
            </div>
          ))}
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className="bg-muted h-32 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="h-8 w-8 text-primary mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{reviews.length}</h3>
            <p className="text-sm text-muted-foreground">Total Reviews</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Check className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{approvedCount}</h3>
            <p className="text-sm text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{pendingCount}</h3>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <X className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{rejectedCount}</h3>
            <p className="text-sm text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Review Management</h2>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reviews</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <Card key={review.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-semibold text-lg">{review.guest_name}</h3>
                    {getStatusBadge(review.status)}
                    {review.is_featured && (
                      <Badge variant="outline" className="bg-luxury-gold/10 text-luxury-gold border-luxury-gold">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{review.guest_email}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>Room: {review.room_name}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>Booking: #{review.booking_reference}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="flex space-x-1">{renderStars(review.rating)}</div>
                    <span className="text-sm text-muted-foreground">{review.rating}/5</span>
                  </div>
                  <p className="text-foreground mb-3">{review.review_text}</p>
                  <div className="text-sm text-muted-foreground">
                    Submitted: {new Date(review.created_at).toLocaleDateString()}
                    {review.updated_at && review.updated_at !== review.created_at && (
                      <span> • Updated: {new Date(review.updated_at).toLocaleDateString()}</span>
                    )}
                  </div>
                  {review.admin_notes && (
                    <div className="mt-3 p-3 bg-muted rounded-md">
                      <p className="text-sm"><strong>Admin Notes:</strong> {review.admin_notes}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {review.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => updateReviewStatus(review.id, 'approved')}
                      disabled={actionLoading === review.id}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedReview(review);
                            setAdminNotes(review.admin_notes || "");
                          }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reject Review</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p>Are you sure you want to reject this review?</p>
                          <div>
                            <label className="block text-sm font-medium mb-2">
                              Reason for rejection (optional):
                            </label>
                            <Textarea
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              placeholder="Enter reason for rejection..."
                            />
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline">Cancel</Button>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                if (selectedReview) {
                                  updateReviewStatus(selectedReview.id, 'rejected', adminNotes);
                                  setSelectedReview(null);
                                  setAdminNotes("");
                                }
                              }}
                              disabled={actionLoading === selectedReview?.id}
                            >
                              Reject Review
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </>
                )}

                {review.status === 'approved' && (
                  <Button
                    size="sm"
                    variant={review.is_featured ? "default" : "outline"}
                    onClick={() => toggleFeatured(review.id, review.is_featured)}
                    disabled={actionLoading === review.id}
                  >
                    <Star className="h-4 w-4 mr-1" />
                    {review.is_featured ? "Unfeature" : "Feature"}
                  </Button>
                )}

                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Review Details</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Guest Name:</label>
                          <p>{review.guest_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Email:</label>
                          <p>{review.guest_email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Room:</label>
                          <p>{review.room_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Booking:</label>
                          <p>#{review.booking_reference}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Rating:</label>
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">{renderStars(review.rating)}</div>
                            <span>{review.rating}/5</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Status:</label>
                          <div>{getStatusBadge(review.status)}</div>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Review Text:</label>
                        <p className="mt-1 p-3 bg-muted rounded">{review.review_text}</p>
                      </div>
                      {review.admin_notes && (
                        <div>
                          <label className="text-sm font-medium">Admin Notes:</label>
                          <p className="mt-1 p-3 bg-muted rounded">{review.admin_notes}</p>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Reviews Found</h3>
            <p className="text-muted-foreground">
              {selectedStatus === "all" 
                ? "No reviews have been submitted yet." 
                : `No ${selectedStatus} reviews found.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminReviewManagement;
