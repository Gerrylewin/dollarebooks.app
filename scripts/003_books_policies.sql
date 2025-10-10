-- Drop existing policies before creating to avoid "already exists" errors
DROP POLICY IF EXISTS "Books are viewable by everyone" ON books;
DROP POLICY IF EXISTS "Authors can insert their own books" ON books;
DROP POLICY IF EXISTS "Authors can update their own books" ON books;
DROP POLICY IF EXISTS "Authors can delete their own books" ON books;

-- Books: Everyone can read, only authors can create/update/delete their own
CREATE POLICY "Books are viewable by everyone"
  ON books FOR SELECT
  USING (true);

CREATE POLICY "Authors can insert their own books"
  ON books FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own books"
  ON books FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own books"
  ON books FOR DELETE
  USING (auth.uid() = author_id);
