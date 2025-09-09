-- Create storage bucket for room images
INSERT INTO storage.buckets (id, name, public) VALUES ('room-images', 'room-images', true);

-- Set up policies for room images bucket
-- Allow public read access to room images
CREATE POLICY "Public read access for room images" ON storage.objects
  FOR SELECT USING (bucket_id = 'room-images');

-- Allow authenticated users to upload room images
CREATE POLICY "Authenticated users can upload room images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'room-images' AND
    auth.role() = 'authenticated'
  );

-- Allow authenticated users to update room images
CREATE POLICY "Authenticated users can update room images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'room-images' AND
    auth.role() = 'authenticated'
  );

-- Allow authenticated users to delete room images
CREATE POLICY "Authenticated users can delete room images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'room-images' AND
    auth.role() = 'authenticated'
  );
