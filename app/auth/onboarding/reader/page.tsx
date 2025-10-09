"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function ReaderOnboardingPage() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [favoriteGenre, setFavoriteGenre] = useState("")
  const [readingFrequency, setReadingFrequency] = useState("")
  const [wantsGoals, setWantsGoals] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleNext = () => {
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleSignUp = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/marketplace`,
          data: {
            display_name: displayName,
            user_type: "reader",
            favorite_genre: favoriteGenre,
            reading_frequency: readingFrequency,
            wants_reading_goals: wantsGoals === "yes",
          },
        },
      })
      if (error) throw error
      setStep(4)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {step === 1 && "Create Your Account"}
              {step === 2 && "Tell Us About Your Reading"}
              {step === 3 && "Welcome to DollarEbooks"}
              {step === 4 && "Check Your Email"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Let's get you started as a reader"}
              {step === 2 && "Help us personalize your experience"}
              {step === 3 && "Discover amazing features"}
              {step === 4 && "Verify your email to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Step 1: Account Creation */}
            {step === 1 && (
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
                <Button onClick={handleNext} className="w-full" disabled={!email || !password || !displayName}>
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Step 2: Reading Preferences */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label>What&apos;s your favorite genre to read?</Label>
                  <RadioGroup value={favoriteGenre} onValueChange={setFavoriteGenre}>
                    {["Fiction", "Non-Fiction", "Mystery", "Romance", "Sci-Fi", "Fantasy", "Self-Help"].map((genre) => (
                      <div key={genre} className="flex items-center space-x-2">
                        <RadioGroupItem value={genre.toLowerCase()} id={genre.toLowerCase()} />
                        <Label htmlFor={genre.toLowerCase()} className="font-normal cursor-pointer">
                          {genre}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="grid gap-3">
                  <Label>How often do you find yourself reading?</Label>
                  <RadioGroup value={readingFrequency} onValueChange={setReadingFrequency}>
                    {[
                      { value: "daily", label: "Daily" },
                      { value: "weekly", label: "A few times a week" },
                      { value: "monthly", label: "A few times a month" },
                      { value: "occasionally", label: "Occasionally" },
                    ].map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <RadioGroupItem value={option.value} id={option.value} />
                        <Label htmlFor={option.value} className="font-normal cursor-pointer">
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="grid gap-3">
                  <Label>Would setting reading goals and having tools to track them be beneficial for you?</Label>
                  <RadioGroup value={wantsGoals} onValueChange={setWantsGoals}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="yes" />
                      <Label htmlFor="yes" className="font-normal cursor-pointer">
                        Yes, that would be helpful
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="no" />
                      <Label htmlFor="no" className="font-normal cursor-pointer">
                        No, I prefer to read at my own pace
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex gap-3">
                  <Button onClick={handleBack} variant="outline" className="flex-1 bg-transparent">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button
                    onClick={handleNext}
                    className="flex-1"
                    disabled={!favoriteGenre || !readingFrequency || !wantsGoals}
                  >
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Platform Features */}
            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Crypto-Focused Payments</h4>
                      <p className="text-sm text-muted-foreground">
                        Buy books instantly with cryptocurrency. Fast, secure, and global.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Read at Your Own Pace</h4>
                      <p className="text-sm text-muted-foreground">
                        No subscriptions, no pressure. Buy what you want, when you want.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Discover New Authors</h4>
                      <p className="text-sm text-muted-foreground">
                        Find undiscovered talent and support independent authors directly.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Connect with Authors</h4>
                      <p className="text-sm text-muted-foreground">
                        Chat directly with authors, share feedback, and build relationships.
                      </p>
                    </div>
                  </div>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}

                <div className="flex gap-3">
                  <Button onClick={handleBack} variant="outline" className="flex-1 bg-transparent">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button onClick={handleSignUp} className="flex-1" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Email Verification */}
            {step === 4 && (
              <div className="flex flex-col gap-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Check className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ve sent a verification email to <strong>{email}</strong>. Please check your inbox and click
                    the verification link to complete your registration.
                  </p>
                </div>
                <Button onClick={() => router.push("/marketplace")} className="w-full">
                  Browse Marketplace
                </Button>
              </div>
            )}

            {step < 4 && (
              <div className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-foreground underline underline-offset-4 hover:text-primary">
                  Sign in
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
