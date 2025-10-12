"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Log environment variables on component mount
  React.useEffect(() => {
    console.log("🔧 [SignUpPage] Component mounted - checking environment...")
    console.log("🔧 [SignUpPage] NEXT_PUBLIC_SUPABASE_URL exists:", !!process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log("🔧 [SignUpPage] NEXT_PUBLIC_SUPABASE_ANON_KEY exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log("🔧 [SignUpPage] URL prefix:", process.env.NEXT_PUBLIC_SUPABASE_URL.substring(0, 30))
    }
    if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log("🔧 [SignUpPage] Key prefix:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 20))
    }
  }, [])

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("🚀 [handleSignUp] Starting sign-up process...")
    console.log("📧 [handleSignUp] Email:", email)
    console.log("👤 [handleSignUp] Display Name:", displayName)
    
    const supabase = createClient()
    
    if (!supabase) {
      console.error("❌ [handleSignUp] Failed to create Supabase client")
      setError("Configuration error: Unable to connect to authentication service. Please check environment variables.")
      return
    }
    
    console.log("✅ [handleSignUp] Supabase client created successfully")
    
    setIsLoading(true)
    setError(null)

    try {
      const redirectUrl = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`
      console.log("🔗 [handleSignUp] Redirect URL:", redirectUrl)
      
      console.log("📤 [handleSignUp] Calling supabase.auth.signUp...")
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            display_name: displayName,
          },
        },
      })
      
      console.log("📥 [handleSignUp] Response received:")
      console.log("  - Data:", data)
      console.log("  - Error:", error)
      
      if (error) {
        console.error("❌ [handleSignUp] Sign-up error:", error)
        throw error
      }
      
      console.log("✅ [handleSignUp] Sign-up successful, redirecting...")
      router.push("/auth/sign-up-success")
    } catch (error: unknown) {
      console.error("❌ [handleSignUp] Caught error:", error)
      const errorMessage = error instanceof Error ? error.message : "An error occurred"
      console.error("❌ [handleSignUp] Error message:", errorMessage)
      setError(errorMessage)
    } finally {
      setIsLoading(false)
      console.log("🏁 [handleSignUp] Sign-up process completed")
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Sign up</CardTitle>
            <CardDescription>Create your seller account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="display-name">Display Name</Label>
                  <Input
                    id="display-name"
                    type="text"
                    placeholder="John Doe"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating account..." : "Sign up"}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Link href="/auth/login" className="underline underline-offset-4">
                  Login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
