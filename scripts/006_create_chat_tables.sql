-- Create chat channels table
CREATE TABLE IF NOT EXISTS public.channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create channel members table
CREATE TABLE IF NOT EXISTS public.channel_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(channel_id, user_id)
);

-- Insert default public channel
INSERT INTO public.channels (name, description, is_public)
VALUES ('general', 'Public general discussion', true)
ON CONFLICT (name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_members ENABLE ROW LEVEL SECURITY;

-- Channels policies
CREATE POLICY "Public channels are viewable by everyone"
  ON public.channels FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view channels they are members of"
  ON public.channels FOR SELECT
  USING (
    id IN (
      SELECT channel_id FROM public.channel_members
      WHERE user_id = auth.uid()
    )
  );

-- Messages policies
CREATE POLICY "Users can view public channel messages"
  ON public.messages FOR SELECT
  USING (
    is_private = false AND
    channel_id IN (
      SELECT id FROM public.channels WHERE is_public = true
    )
  );

CREATE POLICY "Users can view their private messages"
  ON public.messages FOR SELECT
  USING (
    is_private = true AND
    (sender_id = auth.uid() OR recipient_id = auth.uid())
  );

CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Channel members policies
CREATE POLICY "Users can view channel members"
  ON public.channel_members FOR SELECT
  USING (true);

CREATE POLICY "Users can join public channels"
  ON public.channel_members FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    channel_id IN (SELECT id FROM public.channels WHERE is_public = true)
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_channel_id ON public.messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_id ON public.messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_channel_members_user_id ON public.channel_members(user_id);
CREATE INDEX IF NOT EXISTS idx_channel_members_channel_id ON public.channel_members(channel_id);

-- Create function to update channel updated_at
CREATE OR REPLACE FUNCTION update_channel_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.channels
  SET updated_at = NOW()
  WHERE id = NEW.channel_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updating channel timestamp on new message
CREATE TRIGGER update_channel_on_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION update_channel_timestamp();
