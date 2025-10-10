"use client"

import { signUpAuthor } from "@/app/auth/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, ArrowRight, Check, Calendar } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

const BOOK_TYPES = [
  "Fiction",
  "Non-Fiction",
  "Poetry",
  "Self-Help",
  "Educational",
  "Religious",
  "Children's Books",
  "Other",
]

export default function AuthorOnboardingPage() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [bookTypes, setBookTypes] = useState<string[]>([])
  const [hasBooks, setHasBooks] = useState("")
  const [wantsAI, setWantsAI] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleNext = () => {
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const toggleBookType = (type: string) => {
    setBookTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  const handleSignUp = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await signUpAuthor({
        email,
        password,
        displayName,
        bookTypes,
        hasBooks: hasBooks === "yes",
        wantsAI: wantsAI === "yes",
      })

      if (result.error) {
        setError(result.error)
      } else {
        setStep(4)
      }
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
              {step === 1 && "Create Your Author Account"}
              {step === 2 && "Tell Us About Your Writing"}
              {step === 3 && "Author Benefits"}
              {step === 4 && "Book Your Qualification Meeting"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Let's get you started as an author"}
              {step === 2 && "Help us understand your publishing goals"}
              {step === 3 && "See what makes Dollar eBooks special"}
              {step === 4 && "Schedule a meeting to get qualified"}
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

            {/* Step 2: Writing Preferences */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label>What types of books are you looking to publish? (Select all that apply)</Label>
                  <div className="space-y-3">
                    {BOOK_TYPES.map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={type.toLowerCase().replace(/'/g, "").replace(/\s+/g, "-")}
                          checked={bookTypes.includes(type.toLowerCase())}
                          onCheckedChange={() => toggleBookType(type.toLowerCase())}
                        />
                        <Label
                          htmlFor={type.toLowerCase().replace(/'/g, "").replace(/\s+/g, "-")}
                          className="font-normal cursor-pointer"
                        >
                          {type}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3">
                  <Label>Do you already have books written?</Label>
                  <RadioGroup value={hasBooks} onValueChange={setHasBooks}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="has-yes" />
                      <Label htmlFor="has-yes" className="font-normal cursor-pointer">
                        Yes, I have completed manuscripts
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="has-no" />
                      <Label htmlFor="has-no" className="font-normal cursor-pointer">
                        No, I&apos;m just getting started
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid gap-3">
                  <Label>Would generating or editing books with AI be beneficial for you?</Label>
                  <RadioGroup value={wantsAI} onValueChange={setWantsAI}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="ai-yes" />
                      <Label htmlFor="ai-yes" className="font-normal cursor-pointer">
                        Yes, I&apos;d like AI assistance
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="ai-no" />
                      <Label htmlFor="ai-no" className="font-normal cursor-pointer">
                        No, I prefer to write manually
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
                    disabled={bookTypes.length === 0 || !hasBooks || !wantsAI}
                  >
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Platform Benefits */}
            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">90% Commission Rate</h4>
                      <p className="text-sm text-muted-foreground">
                        Keep 90% of every sale. Traditional publishers only offer 35-70%.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Get Paid Globally</h4>
                      <p className="text-sm text-muted-foreground">
                        Receive payments from readers anywhere in the world, instantly.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Instant Crypto Payments</h4>
                      <p className="text-sm text-muted-foreground">
                        No waiting 60-90 days. Get paid immediately when your book sells.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">AI-Powered Tools</h4>
                      <p className="text-sm text-muted-foreground">
                        Generate, edit, and enhance your books with cutting-edge AI technology.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Direct Reader Connection</h4>
                      <p className="text-sm text-muted-foreground">
                        Chat with your readers, build your audience, and get instant feedback.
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

            {/* Step 4: Book Qualification Meeting */}
            {step === 4 && (
              <div className="flex flex-col gap-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="font-semibold text-lg">Almost There!</h3>
                  <p className="text-sm text-muted-foreground">
                    To ensure quality and authenticity, all authors must complete a brief qualification meeting before
                    publishing.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ve sent a verification email to <strong>{email}</strong>. Please verify your email, then
                    book your meeting using the link below.
                  </p>
                </div>

                <Button asChild className="w-full">
                  <a href="YOUR_BOOKING_LINK_HERE" target="_blank" rel="noopener noreferrer">
                    <Calendar className="mr-2 h-4 w-4" />
                    Book Qualification Meeting
                  </a>
                </Button>

                <div className="rounded-lg border bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">
                    <strong>Note:</strong> Your author account will be activated after your qualification meeting. In
                    the meantime, you can browse the marketplace and explore the platform.
                  </p>
                </div>

                <Button onClick={() => router.push("/marketplace")} variant="outline" className="w-full">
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
