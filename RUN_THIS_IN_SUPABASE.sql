-- ============================================================================
-- COMPLETE MIGRATION FOR UPDATES SECTION
-- Copy this entire file and paste into Supabase SQL Editor, then click RUN
-- ============================================================================

-- STEP 1: Create updates_posts table
-- ============================================================================

CREATE TABLE IF NOT EXISTS updates_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  content TEXT NOT NULL,
  excerpt TEXT,
  slug TEXT UNIQUE NOT NULL,
  cover_image_url TEXT,
  author_id UUID REFERENCES profiles(id),
  published_at TIMESTAMP DEFAULT NOW(),
  
  -- Source tracking
  source TEXT DEFAULT 'internal' CHECK (source IN ('beehiiv', 'internal')),
  external_url TEXT,
  beehiiv_post_id TEXT,
  
  -- Categorization
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  
  -- Email status
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMP,
  
  -- Analytics
  view_count INTEGER DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_updates_posts_slug ON updates_posts(slug);
CREATE INDEX IF NOT EXISTS idx_updates_posts_status ON updates_posts(status);
CREATE INDEX IF NOT EXISTS idx_updates_posts_published_at ON updates_posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_updates_posts_source ON updates_posts(source);
CREATE INDEX IF NOT EXISTS idx_updates_posts_author ON updates_posts(author_id);

-- Enable RLS
ALTER TABLE updates_posts ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_updates_posts_updated_at
  BEFORE UPDATE ON updates_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- STEP 2: Add role column to profiles if it doesn't exist
-- ============================================================================

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='profiles' AND column_name='role') THEN
    ALTER TABLE profiles ADD COLUMN role TEXT DEFAULT 'reader';
    CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
  END IF;
END $$;


-- STEP 3: RLS Policies
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view published updates" ON updates_posts;
DROP POLICY IF EXISTS "Authenticated users can view all updates" ON updates_posts;
DROP POLICY IF EXISTS "Admins can create updates" ON updates_posts;
DROP POLICY IF EXISTS "Admins can update updates" ON updates_posts;
DROP POLICY IF EXISTS "Admins can delete updates" ON updates_posts;

-- Anyone can view published updates
CREATE POLICY "Anyone can view published updates"
  ON updates_posts FOR SELECT
  USING (status = 'published');

-- Authenticated users can view all updates
CREATE POLICY "Authenticated users can view all updates"
  ON updates_posts FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can insert updates
CREATE POLICY "Admins can create updates"
  ON updates_posts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Only admins can update updates
CREATE POLICY "Admins can update updates"
  ON updates_posts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Only admins can delete updates
CREATE POLICY "Admins can delete updates"
  ON updates_posts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );


-- STEP 4: Add newsletter fields to profiles
-- ============================================================================

ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS newsletter_subscribed BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS newsletter_subscribed_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS beehiiv_subscriber_id TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_newsletter_subscribed 
  ON profiles(newsletter_subscribed) 
  WHERE newsletter_subscribed = true;

UPDATE profiles 
SET newsletter_subscribed = true,
    newsletter_subscribed_at = NOW()
WHERE newsletter_subscribed IS NULL;


-- STEP 4: Import Historical Posts from Beehiiv
-- ============================================================================

INSERT INTO updates_posts (
  title,
  subtitle,
  content,
  excerpt,
  slug,
  cover_image_url,
  published_at,
  source,
  external_url,
  category,
  tags,
  status
) VALUES
(
  'Launch Day',
  'It''s not usually on the same day you build it, except w/ Lovable.',
  '<p>It''s not usually on the same day you build it, except w/ Lovable.</p><p>We''re excited to announce the official launch of Million Dollar eBooks! This platform represents a new way for authors and readers to connect directly, with fair compensation and instant payments powered by blockchain technology.</p>',
  'It''s not usually on the same day you build it, except w/ Lovable.',
  'launch-day',
  '/placeholder.jpg',
  '2025-06-02 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/launch-day',
  'Product update',
  ARRAY['Product update', 'vibe coding'],
  'published'
),
(
  'Million Dollar eBooks: Exciting New Features & Smoother Experiences Await!🚀',
  'Permanent message deletion, smarter onboarding, and more in our latest updates!',
  '<p>We''ve been working hard to improve your experience on Million Dollar eBooks. This update brings several key improvements:</p><ul><li><strong>Permanent Message Deletion:</strong> You now have full control over your chat messages</li><li><strong>Smarter Onboarding:</strong> New users get a better introduction to the platform</li><li><strong>Performance Improvements:</strong> Faster loading times across the board</li></ul>',
  'Permanent message deletion, smarter onboarding, and more in our latest updates!',
  'exciting-new-features-june-2025',
  '/placeholder.jpg',
  '2025-06-05 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/million-dollar-ebooks-exciting-new-features-smoother-experiences-await',
  'Product update',
  ARRAY['Product update', 'vibe coding'],
  'published'
),
(
  'Unlock a Smoother, Smarter Book Management Experience with v2.1.3!',
  'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
  '<p>Version 2.1.3 is here with major improvements to book management:</p><ul><li>Seamless book updates and editing</li><li>Crystal-clear feedback on all actions</li><li>Improved upload process</li><li>Better error handling</li></ul><p>This update focuses on making the platform more intuitive and responsive for authors.</p>',
  'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
  'v2-1-3-book-management',
  '/placeholder.jpg',
  '2025-06-08 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/unlock-a-smoother-smarter-book-management-experience-with-v2-1-3',
  'For Readers',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'Dollarebooks.app Just Got Better: New Features, Stronger Privacy, and a Smoother Experience!',
  'I''ve been listening to your feedback, and this release is all about connection, privacy, and performance. Here''s the story behind the update:',
  '<p>This release brings together three key pillars:</p><h3>Enhanced Privacy</h3><p>Your data security is our priority. We''ve implemented additional encryption and privacy controls.</p><h3>Better Performance</h3><p>40-60% faster loading times across the platform. Pages load instantly, even on slower connections.</p><h3>Improved Connections</h3><p>New chat features make it easier to connect with other readers and authors.</p>',
  'I''ve been listening to your feedback, and this release is all about connection, privacy, and performance.',
  'new-features-privacy-june-2025',
  '/placeholder.jpg',
  '2025-06-10 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/dollarebooks-app-just-got-better-new-features-stronger-privacy-and-a-smoother-experience',
  'For Readers',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'A Quiet Revolution for Creators',
  'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
  '<p>Traditional publishing takes 70% or more of every sale. That changes today.</p><p>With Million Dollar eBooks, creators receive 90% of every sale, paid instantly via blockchain. No intermediaries, no waiting weeks for royalties, no complex contracts.</p><p>This is more than a platform—it''s a movement toward fair compensation for creative work.</p>',
  'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
  'quiet-revolution-for-creators',
  '/placeholder.jpg',
  '2025-06-13 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/a-quiet-revolution-for-creators',
  'For Authors',
  ARRAY['For Authors', 'Product update'],
  'published'
),
(
  'Development Update',
  'Slowing down production, looking for help building, any other news.',
  '<p>A transparent update on where we are and where we''re going:</p><h3>Current Status</h3><p>We''re taking a more measured approach to development to ensure quality over speed.</p><h3>Looking for Contributors</h3><p>If you''re a developer interested in the future of digital publishing, we''d love to hear from you.</p><h3>What''s Next</h3><p>Focus on stability, user feedback, and building features that truly matter to our community.</p>',
  'Slowing down production, looking for help building, any other news.',
  'development-update-june-2025',
  '/placeholder.jpg',
  '2025-06-22 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/development-update-june-2025',
  'Product update',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'The Reading Revolution: Your Next Chapter Awaits',
  'Something extraordinary is happening in the world of digital publishing. And you''re about to be part of it.',
  '<h2>The Future of Reading Is Here</h2><p>Imagine opening a book that not only captivates your mind but also transforms the life of the person who wrote it. Every page you turn, every story you devour, every moment you spend lost in someone else''s world—now it all means something deeper.</p><p>That future isn''t coming. It''s here.</p><h2>What Your Brain Craves: The Perfect Reading Experience</h2><p>Your mind processes information in patterns. It seeks rhythm, flow, and seamless transitions. That''s exactly what our new Intelligent Pagination Engine delivers.</p><p>Every page now contains precisely 250 words—the sweet spot your brain naturally gravitates toward.</p><h2>Why This Matters</h2><p>When you buy a book on traditional platforms, only 70% of your dollar reaches the creator. But every time you read on dollarebooks.app, 90% flows directly to the author.</p>',
  'Something extraordinary is happening in the world of digital publishing. And you''re about to be part of it.',
  'reading-revolution-july-2025',
  '/placeholder.jpg',
  '2025-07-15 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/the-reading-revolution-your-next-chapter-awaits',
  'For Readers',
  ARRAY['For Readers'],
  'published'
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- MIGRATION COMPLETE!
-- ============================================================================
-- Visit https://www.dollarebooks.app/updates to see your 7 historical posts!

