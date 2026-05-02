import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getBeehiivService } from "@/lib/beehiiv"

export async function POST(request: NextRequest) {
  try {
    const { email, name, user_id } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      )
    }

    const beehiiv = getBeehiivService()
    const supabase = await createClient()

    // Subscribe to beehiiv
    const subscription = await beehiiv.subscribeUser({
      email,
      reactivate_existing: true,
      send_welcome_email: true,
      utm_source: "dollarebooks_signup",
      custom_fields: {
        user_id: user_id || null,
        name: name || null,
        signup_date: new Date().toISOString(),
      },
    })

    // Update user profile if user_id provided
    if (supabase && user_id) {
      await supabase
        .from("profiles")
        .update({
          newsletter_subscribed: true,
          newsletter_subscribed_at: new Date().toISOString(),
          beehiiv_subscriber_id: subscription.data?.id || null,
        })
        .eq("id", user_id)
    }

    return NextResponse.json({
      success: true,
      message: "Successfully subscribed to newsletter",
      subscription,
    })
  } catch (error: any) {
    console.error("Newsletter subscription error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to subscribe to newsletter" },
      { status: 500 }
    )
  }
}

