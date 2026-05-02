import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { CREDIT_PACKS } from "@/lib/constants"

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
  const { pack_type, transaction_hash } = body

  // Validate pack type
  if (!["single", "medium", "large"].includes(pack_type)) {
    return NextResponse.json({ error: "Invalid pack type" }, { status: 400 })
  }

  const pack = CREDIT_PACKS[pack_type as keyof typeof CREDIT_PACKS]

  // Record credit purchase
  const { data: creditPurchase, error: purchaseError } = await supabase
    .from("generation_credits")
    .insert({
      user_id: user.id,
      credits_purchased: pack.credits,
      amount_paid: pack.price,
      transaction_hash,
    })
    .select()
    .single()

  if (purchaseError) {
    return NextResponse.json({ error: purchaseError.message }, { status: 500 })
  }

  // Add credits to user profile
  const { error: updateError } = await supabase.rpc("add_user_credits", {
    user_id: user.id,
    credits_to_add: pack.credits,
  })

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({ creditPurchase, credits_added: pack.credits })
}
