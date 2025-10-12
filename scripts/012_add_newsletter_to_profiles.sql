-- Add newsletter subscription fields to profiles table

-- Add newsletter columns if they don't exist
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS newsletter_subscribed BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS newsletter_subscribed_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS beehiiv_subscriber_id TEXT;

-- Create index for newsletter queries
CREATE INDEX IF NOT EXISTS idx_profiles_newsletter_subscribed 
  ON profiles(newsletter_subscribed) 
  WHERE newsletter_subscribed = true;

-- Update existing users to be subscribed by default
UPDATE profiles 
SET newsletter_subscribed = true,
    newsletter_subscribed_at = NOW()
WHERE newsletter_subscribed IS NULL;

