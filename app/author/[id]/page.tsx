"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import Image from "next/image"
import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { BookCard } from "@/components/book-card"
import { User, BookOpen, Globe, MessageCircle, Loader2 } from "lucide-react"

export default function AuthorProfilePage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = use(paramsPromise)
  const [author, setAuthor] = useState<any>(null)
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchAuthorData = async () => {
      try {
        if (!supabase) return

        // Fetch profile
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", params.id)
          .single()

        setAuthor(profile)

        // Fetch books
        const { data: booksData } = await supabase
          .from("books")
          .select("*")
          .eq("author_id", params.id)
          .order("created_at", { ascending: false })

        if (booksData) {
          setBooks(booksData.map((book: any) => ({
            id: book.id,
            title: book.title,
            description: book.description,
            genre: [book.genre],
            price: Number(book.price),
            coverUrl: book.cover_url,
            authorName: profile?.display_name || profile?.email || "Author",
            aiGenerated: book.is_ai_generated,
          })))
        }
      } catch (err) {
        console.error("Author profile error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchAuthorData()
  }, [supabase, params.id])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!author) {
    return (
       <div className="flex min-h-screen flex-col items-center justify-center">
          <h1 className="text-2xl font-bold">Author not found</h1>
          <Button asChild className="mt-4">
             <Link href="/marketplace">Back to Marketplace</Link>
          </Button>
       </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Author Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-12 w-12 text-primary" />
                </div>
                <h2 className="mb-1 text-2xl font-bold text-foreground">
                  {author.display_name || "Unknown Author"}
                </h2>
                <p className="mb-4 text-sm text-muted-foreground">{author.email}</p>
                <div className="flex justify-center gap-2 mb-6">
                   <Badge variant="secondary">Author</Badge>
                   {author.author_status === 'approved' && <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Verified</Badge>}
                </div>

                <p className="mb-6 text-sm text-muted-foreground line-clamp-4">
                   {author.bio || "This author hasn't added a bio yet."}
                </p>

                <div className="space-y-2">
                   <Button className="w-full" asChild>
                      <Link href={`/chat?user=${params.id}`}>
                         <MessageCircle className="mr-2 h-4 w-4" />
                         Message Author
                      </Link>
                   </Button>
                   <Button variant="outline" className="w-full">
                      <Globe className="mr-2 h-4 w-4" />
                      Website
                   </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Books List */}
          <div className="lg:col-span-3">
            <div className="mb-8 flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">Published Books</h1>
              <span className="text-muted-foreground">{books.length} Books</span>
            </div>

            {books.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                 <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                 <h3 className="text-xl font-semibold">No books published yet</h3>
                 <p className="text-muted-foreground">This author is just getting started.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
