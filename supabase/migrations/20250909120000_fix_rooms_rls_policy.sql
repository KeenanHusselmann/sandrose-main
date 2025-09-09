-- Fix RLS policy for rooms table to allow proper public read access
-- This fixes the 500 error when querying rooms

-- Drop the existing policy and recreate it
DROP POLICY IF EXISTS "Anyone can view rooms" ON public.rooms;

-- Create a simpler, more explicit policy for public read access
CREATE POLICY "Enable read access for everyone" ON public.rooms
    FOR SELECT USING (true);

-- Ensure the policy for write access is correct
DROP POLICY IF EXISTS "Staff and admin can manage rooms" ON public.rooms;

CREATE POLICY "Enable full access for authenticated admin and staff" ON public.rooms
    FOR ALL 
    USING (
        auth.role() = 'authenticated' AND
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE user_id = auth.uid() AND role IN ('admin', 'staff')
        )
    );
