-- Create default admin and staff users for local development
-- Note: These are for development only and should not be used in production

-- Insert sample guests for testing bookings
INSERT INTO public.guests (full_name, email, phone, nationality) VALUES
    ('John Smith', 'john.smith@email.com', '+264-81-123-4567', 'US'),
    ('Sarah Johnson', 'sarah.johnson@email.com', '+264-81-987-6543', 'UK'),
    ('Michael Brown', 'michael.brown@email.com', '+264-81-555-0123', 'CA');

-- Insert sample bookings for testing
-- First booking: John Smith - Desert Suite - Today to +3 days
INSERT INTO public.bookings (
    guest_id, 
    room_id, 
    check_in_date, 
    check_out_date, 
    guests_count, 
    total_amount, 
    status, 
    booking_source, 
    special_requests
)
SELECT 
    g.id,
    r.id,
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '3 days',
    2,
    1350.00,
    'confirmed',
    'direct',
    'Late check-in requested'
FROM public.guests g, public.rooms r
WHERE g.full_name = 'John Smith' AND r.name = 'Desert Suite';

-- Second booking: Sarah Johnson - Savanna Villa - Tomorrow to +4 days
INSERT INTO public.bookings (
    guest_id, 
    room_id, 
    check_in_date, 
    check_out_date, 
    guests_count, 
    total_amount, 
    status, 
    booking_source, 
    special_requests
)
SELECT 
    g.id,
    r.id,
    CURRENT_DATE + INTERVAL '1 day',
    CURRENT_DATE + INTERVAL '5 days',
    4,
    2600.00,
    'pending',
    'booking_com',
    'Vegetarian breakfast preferred'
FROM public.guests g, public.rooms r
WHERE g.full_name = 'Sarah Johnson' AND r.name = 'Savanna Villa';

-- Third booking: Michael Brown - Oasis Room - +5 days to +7 days
INSERT INTO public.bookings (
    guest_id, 
    room_id, 
    check_in_date, 
    check_out_date, 
    guests_count, 
    total_amount, 
    status, 
    booking_source
)
SELECT 
    g.id,
    r.id,
    CURRENT_DATE + INTERVAL '5 days',
    CURRENT_DATE + INTERVAL '7 days',
    1,
    700.00,
    'confirmed',
    'direct'
FROM public.guests g, public.rooms r
WHERE g.full_name = 'Michael Brown' AND r.name = 'Oasis Room';

-- For authentication, you can sign up with these credentials:
-- Admin: admin@sandrose.com / admin123
-- Staff: staff@sandrose.com / staff123

-- The profiles will be created automatically when users sign up
-- due to the trigger we set up in the migration
