"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sparkles, BookOpen, Wand2, Download, Eye, Zap } from "lucide-react"
import { genres } from "@/lib/mock-data"

type GenerationStep = "idle" | "generating" | "complete"
type PricingPlan = "single" | "subscription"

export default function GeneratePage() {
  const [step, setStep] = useState<GenerationStep>("idle")
  const [progress, setProgress] = useState(0)
  const [pricingPlan, setPricingPlan] = useState<PricingPlan>("single")
  const [formData, setFormData] = useState({
    title: "",
    genre: "",
    description: "",
    targetLength: "30000",
    tone: "professional",
    additionalInstructions: "",
  })

  const handleGenerate = async () => {
    setStep("generating")
    setProgress(0)

    // Simulate AI generation progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setStep("complete")
          return 100
        }
        return prev + 5
      })
    }, 500)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <Navigation />

        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-semibold text-primary">AI-Powered Dollar eBooks</span>
            </div>
            <h1 className="mb-3 text-4xl font-bold text-foreground text-balance">Generate Your Book with AI</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Create complete books in minutes. $1 per book or 200 books for $20/month.
            </p>
          </div>

          {step === "idle" && (
            <div className="space-y-6">
              <Card className="border-primary/50">
                <CardHeader>
                  <CardTitle>Choose Your Plan</CardTitle>
                  <CardDescription>Select how you want to generate books</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <button
                      onClick={() => setPricingPlan("single")}
                      className={`relative rounded-lg border-2 p-6 text-left transition-all ${
                        pricingPlan === "single"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {pricingPlan === "single" && (
                        <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                          <Zap className="h-4 w-4 text-white" />
                        </div>
                      )}
                      <h3 className="mb-2 text-xl font-bold text-foreground">Single Book</h3>
                      <p className="text-sm text-muted-foreground">Generate one book for $1</p>
                    </button>
                    <button
                      onClick={() => setPricingPlan("subscription")}
                      className={`relative rounded-lg border-2 p-6 text-left transition-all ${
                        pricingPlan === "subscription"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {pricingPlan === "subscription" && (
                        <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                          <Zap className="h-4 w-4 text-white" />
                        </div>
                      )}
                      <h3 className="mb-2 text-xl font-bold text-foreground">Subscription</h3>
                      <p className="text-sm text-muted-foreground">Generate up to 200 books per month for $20</p>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Book Details Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Book Details</CardTitle>
                  <CardDescription>Tell us about the book you want to create</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Book Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., The Ultimate Guide to Remote Work"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="genre">Genre *</Label>
                    <select
                      id="genre"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={formData.genre}
                      onChange={(e) => handleInputChange("genre", e.target.value)}
                    >
                      <option value="">Select a genre...</option>
                      {genres
                        .filter((g) => g !== "All")
                        .map((genre) => (
                          <option key={genre} value={genre}>
                            {genre}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Book Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what your book should be about, key topics to cover, target audience, etc."
                      rows={5}
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Be as detailed as possible. The more context you provide, the better the AI can generate your
                      book.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="targetLength">Target Word Count</Label>
                      <select
                        id="targetLength"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={formData.targetLength}
                        onChange={(e) => handleInputChange("targetLength", e.target.value)}
                      >
                        <option value="15000">Short (15,000 words)</option>
                        <option value="30000">Medium (30,000 words)</option>
                        <option value="50000">Long (50,000 words)</option>
                        <option value="75000">Extra Long (75,000+ words)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tone">Writing Tone</Label>
                      <select
                        id="tone"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={formData.tone}
                        onChange={(e) => handleInputChange("tone", e.target.value)}
                      >
                        <option value="professional">Professional</option>
                        <option value="casual">Casual & Friendly</option>
                        <option value="academic">Academic</option>
                        <option value="conversational">Conversational</option>
                        <option value="inspirational">Inspirational</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="additionalInstructions">Additional Instructions (Optional)</Label>
                    <Textarea
                      id="additionalInstructions"
                      placeholder="Any specific requirements, chapter structure, examples to include, etc."
                      rows={3}
                      value={formData.additionalInstructions}
                      onChange={(e) => handleInputChange("additionalInstructions", e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Pricing Info */}
              <Card className="border-primary/50 bg-primary/5">
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <h3 className="mb-1 font-semibold text-foreground">Generation Cost</h3>
                    <p className="text-sm text-muted-foreground">AI book generation • Estimated time: 5-10 minutes</p>
                  </div>
                  <div className="text-3xl font-bold text-primary">{pricingPlan === "single" ? "$1" : "$20/month"}</div>
                </CardContent>
              </Card>

              {/* Generate Button */}
              <Button
                size="lg"
                className="w-full"
                onClick={handleGenerate}
                disabled={!formData.title || !formData.genre || !formData.description}
              >
                <Wand2 className="mr-2 h-5 w-5" />
                Generate Book with AI
              </Button>

              {/* Features */}
              <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="mb-2 text-2xl">⚡</div>
                    <h4 className="mb-1 font-semibold text-sm">Fast Generation</h4>
                    <p className="text-xs text-muted-foreground">Complete books in minutes</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="mb-2 text-2xl">✨</div>
                    <h4 className="mb-1 font-semibold text-sm">High Quality</h4>
                    <p className="text-xs text-muted-foreground">Professional-grade content</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="mb-2 text-2xl">🎨</div>
                    <h4 className="mb-1 font-semibold text-sm">Customizable</h4>
                    <p className="text-xs text-muted-foreground">Full control over style & tone</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {step === "generating" && (
            <Card>
              <CardContent className="p-8">
                <div className="mb-6 text-center">
                  <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <Sparkles className="h-8 w-8 animate-pulse text-primary" />
                  </div>
                  <h2 className="mb-2 text-2xl font-bold text-foreground">Generating Your Book</h2>
                  <p className="text-muted-foreground">
                    Our AI is crafting your manuscript. This may take a few minutes...
                  </p>
                </div>

                <div className="space-y-4">
                  <Progress value={progress} className="h-3" />
                  <div className="text-center text-sm font-medium text-foreground">{progress}% Complete</div>

                  <div className="space-y-2 rounded-lg bg-muted p-4">
                    <div className="flex items-center gap-2 text-sm">
                      <div className={progress >= 20 ? "text-primary" : "text-muted-foreground"}>
                        {progress >= 20 ? "✓" : "○"}
                      </div>
                      <span className={progress >= 20 ? "text-foreground" : "text-muted-foreground"}>
                        Analyzing your requirements
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className={progress >= 40 ? "text-primary" : "text-muted-foreground"}>
                        {progress >= 40 ? "✓" : "○"}
                      </div>
                      <span className={progress >= 40 ? "text-foreground" : "text-muted-foreground"}>
                        Creating chapter outline
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className={progress >= 60 ? "text-primary" : "text-muted-foreground"}>
                        {progress >= 60 ? "✓" : "○"}
                      </div>
                      <span className={progress >= 60 ? "text-foreground" : "text-muted-foreground"}>
                        Writing content
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className={progress >= 80 ? "text-primary" : "text-muted-foreground"}>
                        {progress >= 80 ? "✓" : "○"}
                      </div>
                      <span className={progress >= 80 ? "text-foreground" : "text-muted-foreground"}>
                        Refining and polishing
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className={progress >= 100 ? "text-primary" : "text-muted-foreground"}>
                        {progress >= 100 ? "✓" : "○"}
                      </div>
                      <span className={progress >= 100 ? "text-foreground" : "text-muted-foreground"}>
                        Finalizing manuscript
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {step === "complete" && (
            <div className="space-y-6">
              <Card className="border-primary/50 bg-primary/5">
                <CardContent className="p-8 text-center">
                  <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="mb-2 text-2xl font-bold text-foreground">Your Book is Ready!</h2>
                  <p className="mb-6 text-muted-foreground">
                    Your AI-generated manuscript has been created successfully
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button size="lg">
                      <Eye className="mr-2 h-5 w-5" />
                      Preview Book
                    </Button>
                    <Button size="lg" variant="outline">
                      <Download className="mr-2 h-5 w-5" />
                      Download Manuscript
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Book Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="mb-2 text-xl font-bold text-foreground">{formData.title}</h3>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <Badge>{formData.genre}</Badge>
                      <Badge variant="secondary">
                        <Sparkles className="mr-1 h-3 w-3" />
                        AI Generated
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">{formData.description}</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3 border-t border-border pt-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Word Count</div>
                      <div className="text-lg font-semibold text-foreground">
                        {Number.parseInt(formData.targetLength).toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Chapters</div>
                      <div className="text-lg font-semibold text-foreground">12</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Reading Time</div>
                      <div className="text-lg font-semibold text-foreground">~2.5 hours</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Next Steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Review & Edit</h4>
                      <p className="text-sm text-muted-foreground">
                        Read through your manuscript and make any desired changes
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Design Cover</h4>
                      <p className="text-sm text-muted-foreground">Create an eye-catching cover for your book</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Publish & Sell</h4>
                      <p className="text-sm text-muted-foreground">
                        List your book on the marketplace for $1 and start earning
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button size="lg" className="flex-1">
                  <BookOpen className="mr-2 h-5 w-5" />
                  Publish to Marketplace
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    setStep("idle")
                    setProgress(0)
                    setFormData({
                      title: "",
                      genre: "",
                      description: "",
                      targetLength: "30000",
                      tone: "professional",
                      additionalInstructions: "",
                    })
                  }}
                >
                  Generate Another Book
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}
