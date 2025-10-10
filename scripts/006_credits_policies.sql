-- Generation Credits: Users can only see their own credit purchases
CREATE POLICY "Users can view their own credit purchases"
  ON generation_credits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own credit purchases"
  ON generation_credits FOR INSERT
  WITH CHECK (auth.uid() = user_id);
