-- Function to increment book sales and revenue
CREATE OR REPLACE FUNCTION increment_book_sales(book_id UUID, amount NUMERIC)
RETURNS void AS $$
BEGIN
  UPDATE books
  SET 
    sales_count = sales_count + 1,
    total_revenue = total_revenue + amount
  WHERE id = book_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment author earnings
CREATE OR REPLACE FUNCTION increment_author_earnings(author_id UUID, amount NUMERIC)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET total_earned = total_earned + amount
  WHERE id = author_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add credits to user
CREATE OR REPLACE FUNCTION add_user_credits(user_id UUID, credits_to_add INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET credits = credits + credits_to_add
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to deduct credits from user
CREATE OR REPLACE FUNCTION deduct_user_credits(user_id UUID, credits_to_deduct INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET credits = GREATEST(0, credits - credits_to_deduct)
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
