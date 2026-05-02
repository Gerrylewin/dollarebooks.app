"use server"

import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { getBeehiivService } from "@/lib/beehiiv"

async function subscribeToNewsletter(
  email: string,
  userId: string,
  displayName?: string
) {
  try {
    const beehiiv = getBeehiivService()
    
    await beehiiv.subscribeUser({
      email,
      reactivate_existing: true,
      send_welcome_email: true,
      utm_source: "dollarebooks_signup",
      custom_fields: {
        user_id: userId,
        name: displayName || null,
        signup_date: new Date().toISOString(),
      },
    })

    // Update profile to mark as subscribed
    const supabase = await createServerClient()
    if (supabase) {
      await supabase
        .from("profiles")
        .update({
          newsletter_subscribed: true,
          newsletter_subscribed_at: new Date().toISOString(),
        })
        .eq("id", userId)
    }
  } catch (error) {
    console.error("Failed to subscribe user to newsletter:", error)
    // Don't fail the signup if newsletter subscription fails
  }
}

export async function signUpReader(formData: {
  email: string
  password: string
  displayName: string
  favoriteGenre: string
  readingFrequency: string
  wantsGoals: boolean
}) {
  console.log("🚀 [signUpReader] Starting reader sign-up...")
  console.log("📧 [signUpReader] Email:", formData.email)
  console.log("👤 [signUpReader] Display Name:", formData.displayName)
  
  const supabase = await createServerClient()

  if (!supabase) {
    console.error("❌ [signUpReader] Failed to create Supabase server client")
    return { error: "Failed to initialize authentication service" }
  }

  console.log("✅ [signUpReader] Server client created successfully")
  console.log("📤 [signUpReader] Calling supabase.auth.signUp...")
  
  const { data, error } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/marketplace`,
      data: {
        display_name: formData.displayName,
        user_type: "reader",
        favorite_genre: formData.favoriteGenre,
        reading_frequency: formData.readingFrequency,
        wants_reading_goals: formData.wantsGoals,
      },
    },
  })

  console.log("📥 [signUpReader] Response received:")
  console.log("  - Data:", data)
  console.log("  - Error:", error)

  if (error) {
    console.error("❌ [signUpReader] Sign-up error:", error.message)
    return { error: error.message }
  }

  console.log("✅ [signUpReader] Sign-up successful!")

  // Subscribe to newsletter
  if (data.user) {
    console.log("📧 [signUpReader] Subscribing to newsletter...")
    await subscribeToNewsletter(
      formData.email,
      data.user.id,
      formData.displayName
    )
  }

  console.log("🏁 [signUpReader] Reader sign-up completed successfully")
  return { success: true }
}

export async function signUpAuthor(formData: {
  email: string
  password: string
  displayName: string
  bookTypes: string[]
  hasBooks: boolean
  wantsAI: boolean
}) {
  console.log("🚀 [signUpAuthor] Starting author sign-up...")
  console.log("📧 [signUpAuthor] Email:", formData.email)
  console.log("👤 [signUpAuthor] Display Name:", formData.displayName)
  
  const supabase = await createServerClient()

  if (!supabase) {
    console.error("❌ [signUpAuthor] Failed to create Supabase server client")
    return { error: "Failed to initialize authentication service" }
  }

  console.log("✅ [signUpAuthor] Server client created successfully")
  console.log("📤 [signUpAuthor] Calling supabase.auth.signUp...")
  
  const { data, error } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || process.env.NEXT_PUBLIC_SUPABASE_URL}/dashboard`,
      data: {
        display_name: formData.displayName,
        user_type: "author",
        book_types: formData.bookTypes,
        has_existing_books: formData.hasBooks,
        wants_ai_tools: formData.wantsAI,
        author_status: "pending",
      },
    },
  })

  console.log("📥 [signUpAuthor] Response received:")
  console.log("  - Data:", data)
  console.log("  - Error:", error)

  if (error) {
    console.error("❌ [signUpAuthor] Sign-up error:", error.message)
    return { error: error.message }
  }

  console.log("✅ [signUpAuthor] Sign-up successful!")

  // Subscribe to newsletter
  if (data.user) {
    console.log("📧 [signUpAuthor] Subscribing to newsletter...")
    await subscribeToNewsletter(
      formData.email,
      data.user.id,
      formData.displayName
    )
  }

  console.log("🏁 [signUpAuthor] Author sign-up completed successfully")
  return { success: true }
}

export async function signIn(email: string, password: string) {
  const supabase = await createServerClient()

  if (!supabase) {
    return { error: "Failed to initialize authentication service" }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect("/dashboard")
}
