"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload, Loader2 } from "lucide-react"
import Link from "next/link"

const GENRES = [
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
  "Other",
]

export default function PublishPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState(1)

  // Form data
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [genre, setGenre] = useState("")
  const [price, setPrice] = useState("")
  const [wordCount, setWordCount] = useState("")
  const [pages, setPages] = useState("")
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [manuscriptFile, setManuscriptFile] = useState<File | null>(null)

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCoverFile(e.target.files[0])
    }
  }

  const handleManuscriptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setManuscriptFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      if (!supabase) {
        throw new Error("Supabase is not configured. Please add environment variables.")
      }

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      // Upload cover image
      let coverUrl = ""
      if (coverFile) {
        const coverPath = `covers/${user.id}/${Date.now()}-${coverFile.name}`
        const { error: coverError } = await supabase.storage.from("book-files").upload(coverPath, coverFile)

        if (coverError) throw coverError

        const {
          data: { publicUrl },
        } = supabase.storage.from("book-files").getPublicUrl(coverPath)
        coverUrl = publicUrl
      }

      // Upload manuscript
      let fileUrl = ""
      if (manuscriptFile) {
        const filePath = `manuscripts/${user.id}/${Date.now()}-${manuscriptFile.name}`
        const { error: fileError } = await supabase.storage.from("book-files").upload(filePath, manuscriptFile)

        if (fileError) throw fileError

        const {
          data: { publicUrl },
        } = supabase.storage.from("book-files").getPublicUrl(filePath)
        fileUrl = publicUrl
      }

      // Insert book record
      const { error: insertError } = await supabase.from("books").insert({
        title,
        description,
        genre,
        price: Number.parseFloat(price),
        word_count: Number.parseInt(wordCount),
        pages: Number.parseInt(pages),
        cover_url: coverUrl,
        file_url: fileUrl,
        author_id: user.id,
        is_ai_generated: false,
        sales_count: 0,
        total_revenue: 0,
      })

      if (insertError) throw insertError

      router.push("/dashboard")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Publish Your eBook</CardTitle>
              <CardDescription>Fill in the details to list your eBook on the marketplace</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Step 1: Basic Information */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Basic Information</h3>

                    <div className="space-y-2">
                      <Label htmlFor="title">Book Title *</Label>
                      <Input
                        id="title"
                        placeholder="Enter your book title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe your book..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={5}
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="genre">Genre *</Label>
                        <Select value={genre} onValueChange={setGenre} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Select genre" />
                          </SelectTrigger>
                          <SelectContent>
                            {GENRES.map((g) => (
                              <SelectItem key={g} value={g}>
                                {g}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="price">Price (USD) *</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="9.99"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="word-count">Word Count</Label>
                        <Input
                          id="word-count"
                          type="number"
                          placeholder="50000"
                          value={wordCount}
                          onChange={(e) => setWordCount(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="pages">Pages</Label>
                        <Input
                          id="pages"
                          type="number"
                          placeholder="200"
                          value={pages}
                          onChange={(e) => setPages(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button type="button" onClick={() => setStep(2)} className="w-full">
                      Next: Upload Files
                    </Button>
                  </div>
                )}

                {/* Step 2: File Uploads */}
                {step === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Upload Files</h3>

                    <div className="space-y-2">
                      <Label htmlFor="cover">Cover Image *</Label>
                      <div className="flex items-center gap-4">
                        <Input
                          id="cover"
                          type="file"
                          accept="image/*"
                          onChange={handleCoverChange}
                          required
                          className="flex-1"
                        />
                        {coverFile && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Upload className="h-4 w-4" />
                            {coverFile.name}
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">Upload a cover image (JPG, PNG, or WebP)</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="manuscript">Manuscript File *</Label>
                      <div className="flex items-center gap-4">
                        <Input
                          id="manuscript"
                          type="file"
                          accept=".pdf,.epub,.mobi"
                          onChange={handleManuscriptChange}
                          required
                          className="flex-1"
                        />
                        {manuscriptFile && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Upload className="h-4 w-4" />
                            {manuscriptFile.name}
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">Upload your eBook file (PDF, EPUB, or MOBI)</p>
                    </div>

                    {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                        Back
                      </Button>
                      <Button type="submit" disabled={isLoading} className="flex-1">
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Publishing...
                          </>
                        ) : (
                          "Publish eBook"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}
