import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  console.log("🔍 [createClient] Starting client creation...")
  
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const url = rawUrl?.trim()
  const key = rawKey?.trim()

  if (rawUrl && rawUrl !== url) {
    console.warn("⚠️ [createClient] NEXT_PUBLIC_SUPABASE_URL contained trailing whitespace and was trimmed")
  }

  if (rawKey && rawKey !== key) {
    console.warn("⚠️ [createClient] NEXT_PUBLIC_SUPABASE_ANON_KEY contained trailing whitespace and was trimmed")
  }

  console.log("🔍 [createClient] Environment variables check:")
  console.log("  - NEXT_PUBLIC_SUPABASE_URL:", url ? `${url.substring(0, 30)}...` : "❌ MISSING")
  console.log("  - NEXT_PUBLIC_SUPABASE_ANON_KEY:", key ? `${key.substring(0, 20)}...` : "❌ MISSING")

  if (!url || !key) {
    console.error(
      "❌ [createClient] Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY",
    )
    return null
  }

  console.log("✅ [createClient] Creating Supabase browser client...")
  const client = createBrowserClient(url, key)
  console.log("✅ [createClient] Client created successfully")
  
  return client
}
