import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Check if Supabase credentials are configured
  const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const rawSupabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const supabaseUrl = rawSupabaseUrl?.trim()
  const supabaseKey = rawSupabaseKey?.trim()

  if (rawSupabaseUrl && rawSupabaseUrl !== supabaseUrl) {
    console.warn("⚠️ [middleware] NEXT_PUBLIC_SUPABASE_URL contained trailing whitespace and was trimmed")
  }

  if (rawSupabaseKey && rawSupabaseKey !== supabaseKey) {
    console.warn("⚠️ [middleware] NEXT_PUBLIC_SUPABASE_ANON_KEY contained trailing whitespace and was trimmed")
  }

  if (!supabaseUrl || !supabaseKey) {
    console.warn("[v0] Supabase not configured - auth features disabled")
    return supabaseResponse
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const protectedRoutes = ["/dashboard", "/library", "/chat"]
  const isProtectedRoute = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route))

  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
