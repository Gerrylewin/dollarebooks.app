-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL, -- 'sale', 'message', 'purchase'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  book_id UUID REFERENCES public.books(id) ON DELETE CASCADE,
  purchase_id UUID REFERENCES public.purchases(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

-- Create function to notify author on book sale
CREATE OR REPLACE FUNCTION notify_author_on_sale()
RETURNS TRIGGER AS $$
DECLARE
  author_id_var UUID;
  book_title_var TEXT;
BEGIN
  -- Get author_id and book title
  SELECT author_id, title INTO author_id_var, book_title_var
  FROM public.books
  WHERE id = NEW.book_id;

  -- Create notification for author
  INSERT INTO public.notifications (user_id, type, title, message, book_id, purchase_id)
  VALUES (
    author_id_var,
    'sale',
    'New Book Sale!',
    'Your book "' || book_title_var || '" was just purchased for $' || NEW.price::TEXT,
    NEW.book_id,
    NEW.id
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for book sales
CREATE TRIGGER notify_author_on_purchase
  AFTER INSERT ON public.purchases
  FOR EACH ROW
  EXECUTE FUNCTION notify_author_on_sale();
