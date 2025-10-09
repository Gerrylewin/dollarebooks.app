"use client"

import { useState, useEffect } from "react"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { PurchaseModal } from "@/components/purchase-modal"
import { mockBooks } from "@/lib/mock-data"
import { createClient } from "@/lib/supabase/client"
import { ShoppingCart, BookOpen, Calendar, FileText, Sparkles, ArrowLeft, Star, MessageCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface BookPageProps {
  params: {
    id: string
  }
}

export default function BookPage({ params }: BookPageProps) {
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [hasPurchased, setHasPurchased] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()
  const book = mockBooks.find((b) => b.id === params.id)

  if (!book) {
    notFound()
  }

  useEffect(() => {
    if (!supabase) return

    // Check if user has purchased this book
    const checkPurchase = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setCurrentUserId(user.id)

        const { data } = await supabase
          .from("purchases")
          .select("id")
          .eq("user_id", user.id)
          .eq("book_id", params.id)
          .single()

        if (data) {
          setHasPurchased(true)
        }
      }
    }

    checkPurchase()
  }, [supabase, params.id])

  const publishedDate = book.publishedAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const handlePurchaseSuccess = () => {
    setShowPurchaseModal(false)
    setHasPurchased(true)
  }

  const handleMessageAuthor = () => {
    // Redirect to chat with author's user ID pre-selected
    router.push(`/chat?user=${book.authorId}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href="/marketplace">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Marketplace
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Book Cover and Purchase */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <div className="relative mb-6 aspect-[3/4] overflow-hidden rounded-lg bg-muted">
                  <Image src={book.coverUrl || "/placeholder.svg"} alt={book.title} fill className="object-cover" />
                  {book.aiGenerated && (
                    <div className="absolute top-3 right-3">
                      <Badge variant="secondary" className="gap-1">
                        <Sparkles className="h-3 w-3" />
                        AI Generated
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="mb-4 flex items-baseline justify-between">
                  <div className="text-4xl font-bold text-primary">$1.00</div>
                  <div className="text-sm text-muted-foreground">Fixed Price</div>
                </div>

                {hasPurchased ? (
                  <>
                    <Button size="lg" variant="outline" className="w-full mb-3 bg-transparent" asChild>
                      <Link href="/library">
                        <BookOpen className="mr-2 h-5 w-5" />
                        View in Library
                      </Link>
                    </Button>
                    <Button size="lg" className="w-full" onClick={handleMessageAuthor}>
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Message Author
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="lg" className="w-full mb-3" onClick={() => setShowPurchaseModal(true)}>
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Purchase Book
                    </Button>
                    <Button size="lg" variant="outline" className="w-full bg-transparent">
                      <BookOpen className="mr-2 h-5 w-5" />
                      Preview First Chapter
                    </Button>
                  </>
                )}

                <div className="mt-6 space-y-3 border-t border-border pt-6">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Published:</span>
                    <span className="font-medium text-foreground">{publishedDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Length:</span>
                    <span className="font-medium text-foreground">{book.wordCount.toLocaleString()} words</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Rating:</span>
                    <span className="font-medium text-foreground">4.5/5 (128 reviews)</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Book Details */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h1 className="mb-2 text-4xl font-bold text-foreground text-balance">{book.title}</h1>
              <p className="text-xl text-muted-foreground">
                by{" "}
                <Link href={`/author/${book.authorId}`} className="text-primary hover:underline">
                  {book.authorName}
                </Link>
              </p>
            </div>

            {/* Genres */}
            <div className="mb-6 flex flex-wrap gap-2">
              {book.genre.map((genre) => (
                <Badge key={genre} variant="secondary">
                  {genre}
                </Badge>
              ))}
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="mb-3 text-2xl font-semibold text-foreground">About This Book</h2>
              <p className="text-base leading-relaxed text-muted-foreground">{book.description}</p>
            </div>

            {/* Additional Details */}
            <div className="mb-8">
              <h2 className="mb-3 text-2xl font-semibold text-foreground">What You'll Get</h2>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Instant download in EPUB, PDF, and MOBI formats</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Read on any device - phone, tablet, e-reader, or computer</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Unlimited re-downloads from your library</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>DRM-free - you own it forever</span>
                </li>
              </ul>
            </div>

            {/* Tags */}
            <div className="mb-8">
              <h2 className="mb-3 text-2xl font-semibold text-foreground">Topics Covered</h2>
              <div className="flex flex-wrap gap-2">
                {book.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Reviews Section Placeholder */}
            <div>
              <h2 className="mb-3 text-2xl font-semibold text-foreground">Reader Reviews</h2>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-muted-foreground">
                    Reviews coming soon. Be the first to review this book!
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Related Books Section */}
        <div className="mt-16">
          <h2 className="mb-6 text-3xl font-bold text-foreground">More Books Like This</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {mockBooks
              .filter((b) => b.id !== book.id && b.genre.some((g) => book.genre.includes(g)))
              .slice(0, 4)
              .map((relatedBook) => (
                <Card key={relatedBook.id} className="group overflow-hidden transition-all hover:shadow-lg">
                  <Link href={`/book/${relatedBook.id}`}>
                    <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                      <Image
                        src={relatedBook.coverUrl || "/placeholder.svg"}
                        alt={relatedBook.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="mb-1 font-semibold text-card-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {relatedBook.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{relatedBook.authorName}</p>
                      <div className="mt-2 text-xl font-bold text-primary">$1</div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
          </div>
        </div>
      </div>

      {showPurchaseModal && (
        <PurchaseModal book={book} onClose={() => setShowPurchaseModal(false)} onSuccess={handlePurchaseSuccess} />
      )}
    </div>
  )
}
