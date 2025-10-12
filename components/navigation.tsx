"use client"

import Link from "next/link"
import { WalletConnectButton } from "@/components/wallet-connect-button"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import { BookOpen, LayoutDashboard, Library, LogOut, User, MessageCircle, Newspaper } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { User as SupabaseUser } from "@supabase/supabase-js"

export function Navigation() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    try {
      const supabase = createClient()

      if (!supabase) {
        console.error("[v0] Supabase client not initialized - auth features disabled")
        setIsLoading(false)
        return
      }

      // Get initial session
      supabase.auth
        .getUser()
        .then(({ data: { user } }) => {
          setUser(user)
          setIsLoading(false)
        })
        .catch((error) => {
          console.error("[v0] Failed to get user:", error)
          setIsLoading(false)
        })

      // Listen for auth changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null)
      })

      return () => subscription.unsubscribe()
    } catch (error) {
      console.error("[v0] Navigation initialization error:", error)
      setIsLoading(false)
    }
  }, [])

  const handleSignOut = async () => {
    try {
      const supabase = createClient()
      if (!supabase) return

      await supabase.auth.signOut()
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("[v0] Sign out error:", error)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex min-h-[4.5rem] max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-primary" />
          <span className="text-2xl font-bold text-foreground">Dollar eBooks</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/marketplace"
            className="text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            Browse Books
          </Link>
          <Link href="/genres" className="text-base font-medium text-foreground hover:text-primary transition-colors">
            Genres
          </Link>
          <Link
            href="/updates"
            className="flex items-center gap-1 text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            <Newspaper className="h-4 w-4" />
            Updates
          </Link>
          <Link
            href="/chat"
            className="flex items-center gap-1 text-base font-medium text-foreground hover:text-primary transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Chat
          </Link>
          {user && (
            <>
              <Link
                href="/library"
                className="flex items-center gap-1 text-base font-medium text-foreground hover:text-primary transition-colors"
              >
                <Library className="h-4 w-4" />
                Library
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-1 text-base font-medium text-foreground hover:text-primary transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <WalletConnectButton />
          {user && <NotificationsDropdown />}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/library">My Library</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/updates">
                    <Newspaper className="mr-2 h-4 w-4" />
                    Updates
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/chat">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Chat
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="relative flex items-center gap-3">
              <Button asChild variant="default" size="sm">
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Link
                href="/auth/onboarding"
                className="absolute left-1/2 -translate-x-1/2 mt-10 text-[10px] text-muted-foreground hover:text-foreground transition-colors underline whitespace-nowrap"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
