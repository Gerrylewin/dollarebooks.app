-- Create storage bucket for book files
INSERT INTO storage.buckets (id, name, public)
VALUES ('book-files', 'book-files', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for book files
CREATE POLICY "Anyone can view book files"
ON storage.objects FOR SELECT
USING (bucket_id = 'book-files');

CREATE POLICY "Authenticated users can upload book files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'book-files' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own book files"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'book-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own book files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'book-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
