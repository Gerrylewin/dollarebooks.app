"use client"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import {
  DollarSign,
  BookOpen,
  TrendingUp,
  Eye,
  Plus,
  MoreVertical,
  Download,
  Edit,
  Trash2,
  Sparkles,
  Upload,
  PenTool,
  Loader2,
} from "lucide-react"

export default function DashboardPage() {
  const [authorBooks, setAuthorBooks] = useState<any[]>([])
  const [recentSales, setRecentSales] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!supabase) {
        setLoading(false)
        return
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      // Fetch author's books
      const { data: booksData } = await supabase
        .from("books")
        .select("*")
        .eq("author_id", user.id)
        .order("created_at", { ascending: false })

      if (booksData) {
        const transformedBooks = booksData.map((book: any) => ({
          id: book.id,
          title: book.title,
          description: book.description,
          genre: [book.genre],
          coverUrl: book.cover_url,
          revenue: book.total_revenue || 0,
          sales: book.sales_count || 0,
          views: 0, // Can track this later
          aiGenerated: book.is_ai_generated,
        }))
        setAuthorBooks(transformedBooks)
      }

      // Fetch recent sales
      const { data: salesData } = await supabase
        .from("purchases")
        .select(`
          *,
          books!inner (
            title,
            author_id
          ),
          profiles:user_id (
            wallet_address
          )
        `)
        .eq("books.author_id", user.id)
        .order("purchased_at", { ascending: false })
        .limit(10)

      if (salesData) {
        const transformedSales = salesData.map((sale: any) => ({
          id: sale.id,
          bookTitle: sale.books.title,
          amount: sale.price,
          buyerAddress: sale.profiles?.wallet_address || "Anonymous",
          date: new Date(sale.purchased_at),
        }))
        setRecentSales(transformedSales)
      }

      setLoading(false)
    }

    fetchDashboardData()
  }, [supabase])

  const totalRevenue = authorBooks.reduce((sum, book) => sum + book.revenue, 0)
  const totalSales = authorBooks.reduce((sum, book) => sum + book.sales, 0)
  const totalViews = authorBooks.reduce((sum, book) => sum + book.views, 0)

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <Navigation />

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold text-foreground">Author Dashboard</h1>
              <p className="text-lg text-muted-foreground">Manage your books and track your earnings</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" asChild>
                <Link href="/generate">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Book
                </Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard/publish">
                  <Plus className="mr-2 h-4 w-4" />
                  Publish Book
                </Link>
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          ) : (
            <>
              {/* Action Cards */}
              <div className="mb-8 grid gap-4 sm:grid-cols-3">
                <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-lg">
                  <CardContent className="p-6 text-center">
                    <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                      <PenTool className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-foreground">Write</h3>
                    <p className="mb-4 text-sm text-muted-foreground">Write your book using our editor</p>
                    <Button className="w-full bg-transparent" variant="outline">
                      Start Writing
                    </Button>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-lg">
                  <Link href="/dashboard/publish">
                    <CardContent className="p-6 text-center">
                      <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="mb-2 text-xl font-bold text-foreground">Upload</h3>
                      <p className="mb-4 text-sm text-muted-foreground">Upload your existing manuscript</p>
                      <Button className="w-full bg-transparent" variant="outline">
                        Upload Book
                      </Button>
                    </CardContent>
                  </Link>
                </Card>

                <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-lg">
                  <Link href="/generate">
                    <CardContent className="p-6 text-center">
                      <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <Sparkles className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="mb-2 text-xl font-bold text-foreground">Generate</h3>
                      <p className="mb-4 text-sm text-muted-foreground">AI-powered book generation</p>
                      <Button className="w-full bg-transparent" variant="outline">
                        Generate with AI
                      </Button>
                    </CardContent>
                  </Link>
                </Card>
              </div>

              {/* Stats Cards */}
              <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                        <p className="text-3xl font-bold text-foreground">${totalRevenue.toFixed(2)}</p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="text-primary">+12%</span> from last month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
                        <p className="text-3xl font-bold text-foreground">{totalSales}</p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <TrendingUp className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="text-primary">+8%</span> from last month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Published Books</p>
                        <p className="text-3xl font-bold text-foreground">{authorBooks.length}</p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Across all genres</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                        <p className="text-3xl font-bold text-foreground">{totalViews.toLocaleString()}</p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <Eye className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="text-primary">+24%</span> from last month
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="books" className="space-y-6">
                <TabsList>
                  <TabsTrigger value="books">My Books</TabsTrigger>
                  <TabsTrigger value="sales">Recent Sales</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                {/* My Books Tab */}
                <TabsContent value="books" className="space-y-4">
                  {authorBooks.map((book) => (
                    <Card key={book.id}>
                      <CardContent className="p-6">
                        <div className="flex gap-6">
                          {/* Book Cover */}
                          <div className="relative h-32 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={book.coverUrl || "/placeholder.svg"}
                              alt={book.title}
                              fill
                              className="object-cover"
                            />
                            {book.aiGenerated && (
                              <div className="absolute top-1 right-1">
                                <Badge variant="secondary" className="gap-1 text-xs">
                                  <Sparkles className="h-2 w-2" />
                                  AI
                                </Badge>
                              </div>
                            )}
                          </div>

                          {/* Book Info */}
                          <div className="flex-1">
                            <div className="mb-2 flex items-start justify-between">
                              <div>
                                <h3 className="mb-1 text-xl font-bold text-foreground">{book.title}</h3>
                                <div className="mb-2 flex flex-wrap gap-2">
                                  {book.genre.map((genre: string) => (
                                    <Badge key={genre} variant="outline">
                                      {genre}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </div>

                            <p className="mb-4 text-sm text-muted-foreground line-clamp-2">{book.description}</p>

                            {/* Stats */}
                            <div className="mb-4 grid grid-cols-3 gap-4">
                              <div>
                                <p className="text-xs text-muted-foreground">Revenue</p>
                                <p className="text-lg font-bold text-primary">${book.revenue.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Sales</p>
                                <p className="text-lg font-bold text-foreground">{book.sales}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Views</p>
                                <p className="text-lg font-bold text-foreground">{book.views}</p>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" asChild>
                                <Link href={`/book/${book.id}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View
                                </Link>
                              </Button>
                              <Button size="sm" variant="outline">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </Button>
                              <Button size="sm" variant="outline">
                                <Download className="mr-2 h-4 w-4" />
                                Download
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-destructive hover:text-destructive bg-transparent"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {authorBooks.length === 0 && (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-2 text-xl font-semibold text-foreground">No books yet</h3>
                        <p className="mb-4 text-muted-foreground">Start by generating or publishing your first book</p>
                        <div className="flex gap-3">
                          <Button asChild>
                            <Link href="/generate">
                              <Sparkles className="mr-2 h-4 w-4" />
                              Generate with AI
                            </Link>
                          </Button>
                          <Button variant="outline" asChild>
                            <Link href="/dashboard/publish">
                              <Plus className="mr-2 h-4 w-4" />
                              Publish Book
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Recent Sales Tab */}
                <TabsContent value="sales">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Sales</CardTitle>
                      <CardDescription>Your latest book sales and transactions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentSales.map((sale) => (
                          <div
                            key={sale.id}
                            className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-foreground">{sale.bookTitle}</p>
                              <p className="text-sm text-muted-foreground">
                                Buyer: {sale.buyerAddress} •{" "}
                                {sale.date.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-primary">${sale.amount.toFixed(2)}</p>
                              <Badge variant="secondary" className="text-xs">
                                Completed
                              </Badge>
                            </div>
                          </div>
                        ))}
                        {recentSales.length === 0 && (
                          <p className="text-center text-muted-foreground py-8">No sales yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Analytics Tab */}
                <TabsContent value="analytics">
                  <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Sales Overview</CardTitle>
                        <CardDescription>Your sales performance over time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex h-64 items-center justify-center text-muted-foreground">
                          Chart visualization coming soon
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Top Performing Books</CardTitle>
                        <CardDescription>Books ranked by revenue</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {authorBooks
                            .sort((a, b) => b.revenue - a.revenue)
                            .slice(0, 5)
                            .map((book, index) => (
                              <div key={book.id} className="flex items-center gap-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                  {index + 1}
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-foreground line-clamp-1">{book.title}</p>
                                  <p className="text-sm text-muted-foreground">{book.sales} sales</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-foreground">${book.revenue.toFixed(2)}</p>
                                </div>
                              </div>
                            ))}
                          {authorBooks.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">No books published yet</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Genre Distribution</CardTitle>
                        <CardDescription>Your books by genre</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex h-64 items-center justify-center text-muted-foreground">
                          Chart visualization coming soon
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Reader Engagement</CardTitle>
                        <CardDescription>Views and conversion rates</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Conversion Rate</span>
                              <span className="font-medium text-foreground">6.8%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div className="h-full w-[6.8%] bg-primary" />
                            </div>
                          </div>
                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Avg. Time on Page</span>
                              <span className="font-medium text-foreground">2m 34s</span>
                            </div>
                          </div>
                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Return Visitors</span>
                              <span className="font-medium text-foreground">42%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div className="h-full w-[42%] bg-primary" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}
