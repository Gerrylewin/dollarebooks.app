import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  const { data: book, error } = await supabase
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
    .eq("id", params.id)
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 })
  }

  return NextResponse.json({ book })
}
