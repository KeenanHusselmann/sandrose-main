-- Enhanced Reviews System Migration
-- This migration enhances the reviews table to support authenticated guest reviews

-- First, add new columns to the reviews table
ALTER TABLE public.reviews 
ADD COLUMN IF NOT EXISTS guest_id UUID REFERENCES public.guests(id),
ADD COLUMN IF NOT EXISTS booking_id UUID REFERENCES public.bookings(id),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS admin_notes TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_reviews_guest_id ON public.reviews(guest_id);
CREATE INDEX IF NOT EXISTS idx_reviews_booking_id ON public.reviews(booking_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON public.reviews(status);

-- Update RLS policies for the new review system
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admin can manage reviews" ON public.reviews;

-- New RLS policies
-- Allow anyone to view approved reviews
CREATE POLICY "Anyone can view approved reviews" ON public.reviews 
  FOR SELECT USING (status = 'approved');

-- Allow guests to view their own reviews (any status)
CREATE POLICY "Guests can view their own reviews" ON public.reviews 
  FOR SELECT USING (
    guest_id IN (
      SELECT id FROM public.guests WHERE email = auth.jwt() ->> 'email'
    )
  );

-- Allow guests to insert reviews for their own completed bookings
CREATE POLICY "Guests can create reviews for completed bookings" ON public.reviews 
  FOR INSERT WITH CHECK (
    guest_id IN (
      SELECT g.id FROM public.guests g 
      WHERE g.email = auth.jwt() ->> 'email'
    )
    AND booking_id IN (
      SELECT b.id FROM public.bookings b
      JOIN public.guests g ON b.guest_id = g.id
      WHERE g.email = auth.jwt() ->> 'email'
      AND b.status = 'confirmed'
      AND b.check_out_date < CURRENT_DATE
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.reviews r 
      WHERE r.booking_id = reviews.booking_id
    )
  );

-- Allow guests to update their own pending reviews
CREATE POLICY "Guests can update their own pending reviews" ON public.reviews 
  FOR UPDATE USING (
    guest_id IN (
      SELECT id FROM public.guests WHERE email = auth.jwt() ->> 'email'
    )
    AND status = 'pending'
  )
  WITH CHECK (
    guest_id IN (
      SELECT id FROM public.guests WHERE email = auth.jwt() ->> 'email'
    )
    AND status = 'pending'
  );

-- Allow admins to manage all reviews
CREATE POLICY "Admins can manage all reviews" ON public.reviews 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_reviews_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS reviews_updated_at_trigger ON public.reviews;
CREATE TRIGGER reviews_updated_at_trigger
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_reviews_updated_at();

-- Create function to get eligible bookings for reviews
CREATE OR REPLACE FUNCTION public.get_eligible_bookings_for_review(guest_email TEXT)
RETURNS TABLE (
  booking_id UUID,
  booking_reference TEXT,
  room_name TEXT,
  check_in_date DATE,
  check_out_date DATE,
  total_amount DECIMAL,
  has_review BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id as booking_id,
    b.booking_reference,
    r.name as room_name,
    b.check_in_date,
    b.check_out_date,
    b.total_amount,
    EXISTS(SELECT 1 FROM public.reviews rev WHERE rev.booking_id = b.id) as has_review
  FROM public.bookings b
  JOIN public.guests g ON b.guest_id = g.id
  JOIN public.rooms r ON b.room_id = r.id
  WHERE g.email = guest_email
    AND b.status = 'confirmed'
    AND b.check_out_date < CURRENT_DATE
  ORDER BY b.check_out_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_eligible_bookings_for_review(TEXT) TO authenticated;

-- Update existing reviews to set default status
UPDATE public.reviews SET status = 'approved' WHERE status IS NULL;
