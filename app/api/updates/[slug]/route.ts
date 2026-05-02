import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { slug } = params

    const { data, error } = await supabase
      .from("updates_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .single()

    if (error || !data) {
      return NextResponse.json(
        { error: "Update not found" },
        { status: 404 }
      )
    }

    // Increment view count
    await supabase
      .from("updates_posts")
      .update({ view_count: data.view_count + 1 })
      .eq("id", data.id)

    return NextResponse.json({ post: data })
  } catch (error: any) {
    console.error("Fetch update error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch update" },
      { status: 500 }
    )
  }
}

