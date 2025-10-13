import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createClient() {
  console.log("🔍 [createServerClient] Starting server client creation...")
  
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const url = rawUrl?.trim()
  const key = rawKey?.trim()

  if (rawUrl && rawUrl !== url) {
    console.warn("⚠️ [createServerClient] NEXT_PUBLIC_SUPABASE_URL contained trailing whitespace and was trimmed")
  }

  if (rawKey && rawKey !== key) {
    console.warn("⚠️ [createServerClient] NEXT_PUBLIC_SUPABASE_ANON_KEY contained trailing whitespace and was trimmed")
  }

  console.log("🔍 [createServerClient] Environment variables check:")
  console.log("  - NEXT_PUBLIC_SUPABASE_URL:", url ? `${url.substring(0, 30)}...` : "❌ MISSING")
  console.log("  - NEXT_PUBLIC_SUPABASE_ANON_KEY:", key ? `${key.substring(0, 20)}...` : "❌ MISSING")

  if (!url || !key) {
    console.error(
      "❌ [createServerClient] Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY",
    )
    throw new Error("Configuration error: Missing Supabase environment variables")
  }

  console.log("✅ [createServerClient] Getting cookie store...")
  const cookieStore = await cookies()

  console.log("✅ [createServerClient] Creating Supabase server client...")
  const client = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // The "setAll" method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  })
  
  console.log("✅ [createServerClient] Server client created successfully")
  return client
}

export { createClient as createServerClient }
