import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = await createServerClient()
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 })
  }

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { transaction_hash, payment_method } = body

  // Check if already purchased
  const { data: existingPurchase } = await supabase
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("book_id", params.id)
    .single()

  if (existingPurchase) {
    return NextResponse.json({ error: "Book already purchased" }, { status: 400 })
  }

  // Get book details
  const { data: book, error: bookError } = await supabase
    .from("books")
    .select("price, author_id")
    .eq("id", params.id)
    .single()

  if (bookError || !book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 })
  }

  // Create purchase record
  const { data: purchase, error: purchaseError } = await supabase
    .from("purchases")
    .insert({
      user_id: user.id,
      book_id: params.id,
      price: book.price,
      transaction_hash,
      payment_method,
    })
    .select()
    .single()

  if (purchaseError) {
    return NextResponse.json({ error: purchaseError.message }, { status: 500 })
  }

  // Update book sales count and revenue
  await supabase.rpc("increment_book_sales", {
    book_id: params.id,
    amount: book.price,
  })

  // Update author earnings (90% revenue share)
  const authorEarnings = book.price * 0.9
  await supabase.rpc("increment_author_earnings", {
    author_id: book.author_id,
    amount: authorEarnings,
  })

  return NextResponse.json({ purchase })
}
