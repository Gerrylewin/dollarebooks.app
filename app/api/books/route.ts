import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const supabase = await createServerClient()

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 })
  }

  const { searchParams } = new URL(request.url)
  const genre = searchParams.get("genre")
  const search = searchParams.get("search")
  const limit = Number.parseInt(searchParams.get("limit") || "20")
  const offset = Number.parseInt(searchParams.get("offset") || "0")

  let query = supabase
    .from("books")
    .select(
      `
      *,
      profiles:author_id (
        display_name,
        wallet_address
      )
    `,
    )
    .order("published_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (genre && genre !== "all") {
    query = query.eq("genre", genre)
  }

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  }

  const { data: books, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ books })
}

export async function POST(request: Request) {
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
  const { title, description, genre, cover_url, file_url, word_count, pages, is_ai_generated } = body

  // Insert book
  const { data: book, error } = await supabase
    .from("books")
    .insert({
      title,
      description,
      genre,
      cover_url,
      file_url,
      word_count,
      pages,
      is_ai_generated,
      author_id: user.id,
      price: 1, // Fixed $1 price
      published_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ book })
}
