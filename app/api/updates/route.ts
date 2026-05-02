import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const searchParams = request.nextUrl.searchParams
    
    const category = searchParams.get("category")
    const tag = searchParams.get("tag")
    const limit = parseInt(searchParams.get("limit") || "10")
    const offset = parseInt(searchParams.get("offset") || "0")

    let query = supabase
      .from("updates_posts")
      .select("*", { count: "exact" })
      .eq("status", "published")
      .order("published_at", { ascending: false })

    if (category) {
      query = query.eq("category", category)
    }

    if (tag) {
      query = query.contains("tags", [tag])
    }

    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query

    if (error) {
      throw error
    }

    return NextResponse.json({
      posts: data,
      total: count,
      limit,
      offset,
    })
  } catch (error: any) {
    console.error("Fetch updates error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch updates" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    // Check if user is authenticated and is an admin
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const postData = await request.json()

    // Create the post
    const { data, error } = await supabase
      .from("updates_posts")
      .insert({
        ...postData,
        author_id: user.id,
        source: "internal",
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      post: data,
    })
  } catch (error: any) {
    console.error("Create update error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create update" },
      { status: 500 }
    )
  }
}

