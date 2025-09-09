-- Update sample rooms with proper placeholder images
UPDATE public.rooms SET images = ARRAY['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&crop=center'] WHERE name = 'Desert Suite';
UPDATE public.rooms SET images = ARRAY['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&crop=center'] WHERE name = 'Savanna Villa';
UPDATE public.rooms SET images = ARRAY['https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&h=600&fit=crop&crop=center'] WHERE name = 'Oasis Room';
