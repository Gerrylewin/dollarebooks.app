-- Drop existing policies before creating to avoid "already exists" errors
DROP POLICY IF EXISTS "Public channels are viewable by everyone" ON channels;
DROP POLICY IF EXISTS "Private channels viewable by members" ON channels;

-- Channels: Public channels viewable by all, private only by members
CREATE POLICY "Public channels are viewable by everyone"
  ON channels FOR SELECT
  USING (is_public = true);

CREATE POLICY "Private channels viewable by members"
  ON channels FOR SELECT
  USING (
    is_public = false AND EXISTS (
      SELECT 1 FROM channel_members 
      WHERE channel_id = channels.id 
      AND user_id = auth.uid()
    )
  );
