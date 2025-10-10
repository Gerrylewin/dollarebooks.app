"use server"

import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function signUpReader(formData: {
  email: string
  password: string
  displayName: string
  favoriteGenre: string
  readingFrequency: string
  wantsGoals: boolean
}) {
  const supabase = await createServerClient()

  const { error } = await supabase.auth.signUp({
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

  if (error) {
    return { error: error.message }
  }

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
  const supabase = await createServerClient()

  const { error } = await supabase.auth.signUp({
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

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function signIn(email: string, password: string) {
  const supabase = await createServerClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect("/dashboard")
}
