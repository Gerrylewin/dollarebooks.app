-- Create updates_posts table for platform updates/news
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
  external_url TEXT, -- Original beehiiv URL for historical posts
  beehiiv_post_id TEXT,
  
  -- Categorization
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  
  -- Email status (for internal posts)
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMP,
  
  -- Analytics
  view_count INTEGER DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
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

