-- Drop existing policies before creating to avoid "already exists" errors
DROP POLICY IF EXISTS "Users can view their own purchases" ON purchases;
DROP POLICY IF EXISTS "Users can create their own purchases" ON purchases;

-- Purchases: Users can only see their own purchases
CREATE POLICY "Users can view their own purchases"
  ON purchases FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own purchases"
  ON purchases FOR INSERT
  WITH CHECK (auth.uid() = user_id);
