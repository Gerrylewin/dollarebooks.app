"use client"

import { useState, useMemo, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { BookCard } from "@/components/book-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { Search, SlidersHorizontal, Loader2, AlertCircle } from "lucide-react"

const genres = [
  "All",
  "Fiction",
  "Non-Fiction",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Fantasy",
  "Thriller",
  "Biography",
  "Self-Help",
  "Business",
]

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("All")
  const [showAIOnly, setShowAIOnly] = useState(false)
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const supabaseClient = createClient()
        if (!supabaseClient) {
          setBooks([])
          setLoading(false)
          return
        }

        const { data, error: fetchError } = await supabaseClient
          .from("books")
          .select(
            `
          *,
          profiles:author_id (
            display_name,
            email
          )
        `,
          )
          .order("created_at", { ascending: false })

        if (fetchError) throw fetchError

        if (data) {
          const transformedBooks = data.map((book: any) => ({
            id: book.id,
            title: book.title,
            description: book.description,
            genre: [book.genre],
            price: book.price,
            coverUrl: book.cover_url,
            fileUrl: book.file_url,
            authorId: book.author_id,
            authorName: book.profiles?.display_name || book.profiles?.email || "Unknown Author",
            wordCount: book.word_count || 0,
            pages: book.pages || 0,
            aiGenerated: book.is_ai_generated,
            publishedAt: new Date(book.published_at || book.created_at),
            tags: [],
          }))
          setBooks(transformedBooks)
        }
      } catch (err) {
        console.error("[v0] Error fetching books:", err)
        setError(err instanceof Error ? err.message : "Failed to load books")
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [supabase])

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.authorName.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesGenre = selectedGenre === "All" || book.genre.includes(selectedGenre)

      const matchesAI = !showAIOnly || book.aiGenerated

      return matchesSearch && matchesGenre && matchesAI
    })
  }, [books, searchQuery, selectedGenre, showAIOnly])

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-foreground">Browse Books</h1>
          <p className="text-lg text-muted-foreground">Discover your next favorite read. Every book is $1.</p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by title, author, or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <Badge
                  key={genre}
                  variant={selectedGenre === genre ? "default" : "outline"}
                  className="cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground"
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={showAIOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setShowAIOnly(!showAIOnly)}
              className="gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showAIOnly ? "Showing AI-Generated Only" : "Show All Books"}
            </Button>
            <span className="text-sm text-muted-foreground">
              {filteredBooks.length} {filteredBooks.length === 1 ? "book" : "books"} found
            </span>
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center py-16">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="mb-2 text-xl font-semibold text-foreground">Failed to load books</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading books...</p>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 text-6xl">📚</div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {books.length === 0 ? "No books available yet" : "No books found"}
            </h3>
            <p className="mb-4 text-muted-foreground">
              {books.length === 0 ? "Be the first to publish a book!" : "Try adjusting your search or filters"}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("")
                setSelectedGenre("All")
                setShowAIOnly(false)
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
