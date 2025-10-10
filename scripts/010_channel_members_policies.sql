-- Channel Members: Users can see members of channels they're in
CREATE POLICY "Users can view channel members"
  ON channel_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channel_members cm
      WHERE cm.channel_id = channel_members.channel_id 
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join channels"
  ON channel_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);
