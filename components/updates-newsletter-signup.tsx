"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
import { useReadingEngagement } from "@/hooks/use-reading-engagement"
import { createClient } from "@/lib/supabase/client"

interface UpdatesNewsletterSignupProps {
  post: {
    id: string
    source: "beehiiv" | "internal"
    title: string
  }
}

const STORAGE_KEY = "newsletter_signup_dismissed"
const STORAGE_SUBSCRIBED_KEY = "newsletter_subscribed"

export function UpdatesNewsletterSignup({ post }: UpdatesNewsletterSignupProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const { shouldShowSignup } = useReadingEngagement({
    scrollThreshold: 70,
    timeThreshold: 45,
    enabled: post.source === "beehiiv" && !isLoggedIn,
  })

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setIsLoggedIn(!!user)
    }
    
    checkAuth()

    // Check localStorage for dismissed/subscribed status
    const dismissed = localStorage.getItem(STORAGE_KEY)
    const subscribed = localStorage.getItem(STORAGE_SUBSCRIBED_KEY)

    if (dismissed) {
      const dismissedData = JSON.parse(dismissed)
      const dismissedTime = new Date(dismissedData.timestamp).getTime()
      const now = Date.now()
      const daysSinceDismissed = (now - dismissedTime) / (1000 * 60 * 60 * 24)

      // Don't show if dismissed less than 7 days ago
      if (daysSinceDismissed < 7) {
        setIsDismissed(true)
      }
    }

    if (subscribed === "true") {
      setIsSubscribed(true)
    }
  }, [])

  useEffect(() => {
    // Only show if:
    // 1. Post is from beehiiv (historical)
    // 2. User is NOT logged in
    // 3. Engagement threshold met
    // 4. Not dismissed in last 7 days
    // 5. Not already subscribed

    if (
      post.source === "beehiiv" &&
      !isLoggedIn &&
      shouldShowSignup &&
      !isDismissed &&
      !isSubscribed
    ) {
      setIsVisible(true)
    }
  }, [post.source, isLoggedIn, shouldShowSignup, isDismissed, isSubscribed])

  const handleDismiss = () => {
    setIsVisible(false)
    setIsDismissed(true)
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        timestamp: new Date().toISOString(),
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch("/api/newsletter/subscribe-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to subscribe")
      }

      setMessage({
        type: "success",
        text: "🎉 Successfully subscribed! Check your email for confirmation.",
      })
      setIsSubscribed(true)
      localStorage.setItem(STORAGE_SUBSCRIBED_KEY, "true")
      
      // Hide after 3 seconds
      setTimeout(() => {
        setIsVisible(false)
      }, 3000)
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Something went wrong. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isVisible) {
    return null
  }

  return (
    <div className="fixed bottom-8 right-8 z-50 max-w-md animate-in slide-in-from-bottom-5 duration-500">
      <Card className="p-6 shadow-lg border-2">
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">
            📬 Enjoying these updates?
          </h3>
          <p className="text-sm text-muted-foreground">
            Get new posts delivered to your inbox. No spam, just product updates and news.
          </p>
        </div>

        {message ? (
          <div
            className={`p-3 rounded-md text-sm ${
              message.type === "success"
                ? "bg-green-500/10 text-green-600 dark:text-green-400"
                : "bg-red-500/10 text-red-600 dark:text-red-400"
            }`}
          >
            {message.text}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
        )}

        <p className="text-xs text-muted-foreground mt-3 text-center">
          Powered by beehiiv
        </p>
      </Card>
    </div>
  )
}

