import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { genres } from "@/lib/mock-data"
import { BookOpen } from "lucide-react"

export default function GenresPage() {
  const genreList = genres.filter((g) => g !== "All")

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-foreground">Browse by Genre</h1>
          <p className="text-lg text-muted-foreground">Explore books across all categories</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {genreList.map((genre) => (
            <Link key={genre} href={`/marketplace?genre=${encodeURIComponent(genre)}`}>
              <Card className="group transition-all hover:shadow-lg hover:border-primary">
                <CardContent className="flex items-center gap-3 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">
                      {genre}
                    </h3>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
