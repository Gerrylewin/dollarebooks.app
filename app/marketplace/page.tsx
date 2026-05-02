"use client"

import { useState, useMemo, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { BookCard } from "@/components/book-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { Search, SlidersHorizontal, Loader2, AlertCircle, TrendingUp, Clock } from "lucide-react"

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

function MarketplaceContent() {
  const searchParams = useSearchParams()
  const initialGenre = searchParams.get("genre") || "All"

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState(initialGenre)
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
          .select(`
          *,
          profiles:author_id (
            display_name,
            email
          )
        `)
          .order("created_at", { ascending: false })

        if (fetchError) throw fetchError

        if (data) {
          const transformedBooks = data.map((book: any) => ({
            id: book.id,
            title: book.title,
            description: book.description,
            genre: [book.genre],
            price: Number(book.price),
            coverUrl: book.cover_url,
            fileUrl: book.file_url,
            authorId: book.author_id,
            authorName: book.profiles?.display_name || book.profiles?.email || "Unknown Author",
            wordCount: book.word_count || 0,
            pages: book.pages || 0,
            aiGenerated: book.is_ai_generated,
            publishedAt: new Date(book.published_at || book.created_at),
            salesCount: book.sales_count || 0,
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

  const trendingBooks = useMemo(() => {
    return [...books].sort((a, b) => b.salesCount - a.salesCount).slice(0, 4)
  }, [books])

  const newReleases = useMemo(() => {
    return [...books].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()).slice(0, 4)
  }, [books])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold text-foreground">Marketplace</h1>
        <p className="text-lg text-muted-foreground">The world's first decentralized  bookstore.</p>
      </div>

      {/* Featured Sections */}
      {!searchQuery && selectedGenre === "All" && books.length > 0 && (
        <div className="mb-12 space-y-12">
          <section>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Trending Now</h2>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trendingBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </section>

          <section>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">New Releases</h2>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newReleases.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </section>
        </div>
      )}

      <div className="mb-8 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
             <Input
               type="text"
               placeholder="Search by title, author, or topic..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="pl-10 h-12 text-base"
             />
           </div>
           <Button
              variant={showAIOnly ? "default" : "outline"}
              size="lg"
              onClick={() => setShowAIOnly(!showAIOnly)}
              className="gap-2 h-12"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showAIOnly ? "AI Only" : "All Content"}
            </Button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <SlidersHorizontal className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
          <div className="flex gap-2">
            {genres.map((genre) => (
              <Badge
                key={genre}
                variant={selectedGenre === genre ? "default" : "outline"}
                className="cursor-pointer whitespace-nowrap transition-colors hover:bg-primary hover:text-primary-foreground"
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </Badge>
            ))}
          </div>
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
        <div>
          <h2 className="mb-6 text-2xl font-bold text-foreground">
             {searchQuery || selectedGenre !== "All" ? "Search Results" : "All Books"}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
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
  )
}

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Suspense fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <MarketplaceContent />
      </Suspense>
    </div>
  )
}
