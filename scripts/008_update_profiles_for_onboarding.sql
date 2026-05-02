-- Add onboarding fields to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS user_type TEXT CHECK (user_type IN ('reader', 'author')),
ADD COLUMN IF NOT EXISTS favorite_genre TEXT,
ADD COLUMN IF NOT EXISTS reading_frequency TEXT,
ADD COLUMN IF NOT EXISTS wants_reading_goals BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS book_type TEXT,
ADD COLUMN IF NOT EXISTS has_existing_books BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS wants_ai_tools BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS author_status TEXT CHECK (author_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending';

-- Create index for author status lookups
CREATE INDEX IF NOT EXISTS idx_profiles_author_status ON profiles(author_status) WHERE user_type = 'author';

-- Update RLS policies to check author status
CREATE POLICY "Authors can only publish if approved"
ON books
FOR INSERT
TO authenticated
WITH CHECK (
  author_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND user_type = 'author'
    AND author_status = 'approved'
  )
);

-- Add bio to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS bio TEXT;
