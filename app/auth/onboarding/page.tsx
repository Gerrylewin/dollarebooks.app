"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, PenTool } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function OnboardingPage() {
  const router = useRouter()

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">Welcome to DollarEbooks</CardTitle>
            <CardDescription className="text-base">Are you here to read or write?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Reader Option */}
              <button
                onClick={() => router.push("/auth/onboarding/reader")}
                className="group relative overflow-hidden rounded-lg border-2 border-border bg-card p-8 text-left transition-all hover:border-primary hover:shadow-lg"
              >
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="rounded-full bg-primary/10 p-4">
                    <BookOpen className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">I&apos;m a Reader</h3>
                    <p className="mt-2 text-sm text-muted-foreground">Discover amazing eBooks for just $1 each</p>
                  </div>
                </div>
              </button>

              {/* Author Option */}
              <button
                onClick={() => router.push("/auth/onboarding/author")}
                className="group relative overflow-hidden rounded-lg border-2 border-border bg-card p-8 text-left transition-all hover:border-primary hover:shadow-lg"
              >
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="rounded-full bg-primary/10 p-4">
                    <PenTool className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">I&apos;m an Author</h3>
                    <p className="mt-2 text-sm text-muted-foreground">Publish your books and earn 90% commissions</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-foreground underline underline-offset-4 hover:text-primary">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
