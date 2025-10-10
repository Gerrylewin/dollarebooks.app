-- Drop existing policies before creating to avoid "already exists" errors
DROP POLICY IF EXISTS "Users can view their own AI generations" ON ai_generations;
DROP POLICY IF EXISTS "Users can create their own AI generations" ON ai_generations;
DROP POLICY IF EXISTS "Users can update their own AI generations" ON ai_generations;
DROP POLICY IF EXISTS "Users can delete their own AI generations" ON ai_generations;

-- AI Generations: Users can only see and manage their own generations
CREATE POLICY "Users can view their own AI generations"
  ON ai_generations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own AI generations"
  ON ai_generations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own AI generations"
  ON ai_generations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own AI generations"
  ON ai_generations FOR DELETE
  USING (auth.uid() = user_id);
