-- This migration is no longer needed as bookings table was created in the first migration
-- The existing bookings table structure is:
-- - check_in_date (not check_in)
-- - check_out_date (not check_out)
-- - guest_id (references guests table)
-- - room_id (references rooms table)

-- Add any additional indexes if needed
CREATE INDEX IF NOT EXISTS bookings_check_in_date_idx ON public.bookings(check_in_date);
CREATE INDEX IF NOT EXISTS bookings_check_out_date_idx ON public.bookings(check_out_date);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON public.bookings(status);
CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON public.bookings(created_at);

-- Allow public insert for guest bookings (visitors making bookings)
CREATE POLICY "Allow public insert for guest bookings" ON public.bookings 
  FOR INSERT WITH CHECK (true);
