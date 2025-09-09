-- Re-enable RLS and create a working policy for rooms table
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

-- Create a simple, working policy for public read access
CREATE POLICY "Allow public read access to rooms" ON public.rooms
    FOR SELECT 
    TO anon, authenticated
    USING (true);

-- Create policy for admin/staff write access
CREATE POLICY "Allow admin and staff full access to rooms" ON public.rooms
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE user_id = auth.uid() AND role IN ('admin', 'staff')
        )
    );
