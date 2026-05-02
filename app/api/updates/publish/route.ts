import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getBeehiivService } from "@/lib/beehiiv"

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

    const { post_id, send_email = true } = await request.json()

    if (!post_id) {
      return NextResponse.json(
        { error: "Post ID is required" },
        { status: 400 }
      )
    }

    // Get the post
    const { data: post, error: postError } = await supabase
      .from("updates_posts")
      .select("*")
      .eq("id", post_id)
      .single()

    if (postError || !post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      )
    }

    let beehiivPostData = null

    // Send email via beehiiv if requested
    if (send_email && !post.email_sent) {
      const beehiiv = getBeehiivService()

      // Convert markdown to HTML if needed
      // For now, we'll send the content as-is
      // You may want to add a markdown-to-html converter here

      beehiivPostData = await beehiiv.createPost({
        title: post.title,
        content: post.content,
        status: "confirmed", // Send immediately
        platform: "both", // Web + Email
        content_type: "free",
      })

      // Update post to mark email as sent
      await supabase
        .from("updates_posts")
        .update({
          email_sent: true,
          email_sent_at: new Date().toISOString(),
          beehiiv_post_id: beehiivPostData.data?.id || null,
        })
        .eq("id", post_id)
    }

    return NextResponse.json({
      success: true,
      message: send_email
        ? "Post published and email sent"
        : "Post published",
      beehiiv_post: beehiivPostData,
    })
  } catch (error: any) {
    console.error("Publish update error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to publish update" },
      { status: 500 }
    )
  }
}

