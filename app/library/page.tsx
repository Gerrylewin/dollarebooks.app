"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { Download, BookOpen, Search, Loader2, AlertCircle, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [purchasedBooks, setPurchasedBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    const fetchPurchasedBooks = async () => {
      try {
        if (!supabase) {
          throw new Error("Database connection not available")
        }

        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          setLoading(false)
          return
        }

        const { data, error: fetchError } = await supabase
          .from("purchases")
          .select(
            `
          *,
          books (
            *,
            profiles:author_id (
              display_name,
              email
            )
          )
        `,
          )
          .eq("user_id", user.id)
          .order("purchased_at", { ascending: false })

        if (fetchError) throw fetchError

        if (data) {
          const transformedBooks = data.map((purchase: any) => ({
            id: purchase.books.id,
            title: purchase.books.title,
            description: purchase.books.description,
            genre: [purchase.books.genre],
            coverUrl: purchase.books.cover_url,
            fileUrl: purchase.books.file_url,
            authorName: purchase.books.profiles?.display_name || purchase.books.profiles?.email || "Unknown Author",
            wordCount: purchase.books.word_count || 0,
            purchaseDate: new Date(purchase.purchased_at),
            downloadCount: 0,
          }))
          setPurchasedBooks(transformedBooks)
        }
      } catch (err) {
        console.error("[v0] Error fetching library:", err)
        setError(err instanceof Error ? err.message : "Failed to load your library")
      } finally {
        setLoading(false)
      }
    }

    fetchPurchasedBooks()
  }, [supabase])

  const filteredBooks = purchasedBooks.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.authorName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleDownload = (bookId: string, format: string) => {
    toast({
      title: "Download Started",
      description: `Your book is being prepared in ${format.toUpperCase()} format.`,
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-foreground">My Library</h1>
          <p className="text-lg text-muted-foreground">Access all your purchased books</p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary">{purchasedBooks.length}</div>
              <p className="text-sm text-muted-foreground">Books Owned</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary">
                {purchasedBooks.reduce((sum, book) => sum + book.downloadCount, 0)}
              </div>
              <p className="text-sm text-muted-foreground">Total Downloads</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary">
                {purchasedBooks.reduce((sum, book) => sum + book.wordCount, 0).toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground">Words to Read</p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search your library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center py-16">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="mb-2 text-xl font-semibold text-foreground">Failed to load library</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading your library...</p>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <Card key={book.id} className="overflow-hidden">
                <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                  <Image src={book.coverUrl || "/placeholder.svg"} alt={book.title} fill className="object-cover" />
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary">Owned</Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="mb-1 font-semibold text-foreground line-clamp-2">{book.title}</h3>
                  <p className="mb-3 text-sm text-muted-foreground">{book.authorName}</p>

                  <div className="mb-4 text-xs text-muted-foreground">
                    Purchased {book.purchaseDate.toLocaleDateString()}
                  </div>

                  <div className="space-y-2">
                    <Button className="w-full" asChild>
                       <Link href={`/book/${book.id}/read`}>
                          <BookOpen className="mr-2 h-4 w-4" />
                          Read Now
                       </Link>
                    </Button>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDownload(book.id, "epub")}>
                        <Download className="mr-2 h-4 w-4" />
                        EPUB
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleDownload(book.id, "pdf")}
                      >
                        PDF
                      </Button>
                    </div>
                    <Button size="sm" variant="ghost" className="w-full" asChild>
                      <Link href={`/book/${book.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-xl font-semibold text-foreground">
                {searchQuery ? "No books found" : "Your library is empty"}
              </h3>
              <p className="mb-4 text-muted-foreground">
                {searchQuery ? "Try a different search term" : "Start building your collection by purchasing books"}
              </p>
              {!searchQuery && (
                <Button asChild>
                  <Link href="/marketplace">Browse Marketplace</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
