-- RLS Policies for updates_posts table

-- Anyone can view published updates
CREATE POLICY "Anyone can view published updates"
  ON updates_posts FOR SELECT
  USING (status = 'published');

-- Authenticated users can view all updates (including drafts if needed)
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

