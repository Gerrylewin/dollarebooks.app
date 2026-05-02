import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Navigation } from "@/components/navigation"
import Link from "next/link"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"

export const metadata = {
  title: "Updates - Million Dollar eBooks",
  description: "Stay up to date with the latest news and updates from Million Dollar eBooks",
}

async function getUpdates() {
  const supabase = await createClient()
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from("updates_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false })

  if (error) {
    console.error("Error fetching updates:", error)
    return []
  }

  return data || []
}

export default async function UpdatesPage() {
  const updates = await getUpdates()

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Platform Updates
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Stay informed about new features, improvements, and important announcements
        </p>
      </div>

      {updates.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No updates yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {updates.map((update) => (
            <Link key={update.id} href={`/updates/${update.slug}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
                {update.cover_image_url && (
                  <div className="relative h-48 w-full">
                    <Image
                      src={update.cover_image_url}
                      alt={update.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    {update.source === "beehiiv" ? (
                      <Badge variant="outline" className="text-xs">
                        📰 Newsletter Archive
                      </Badge>
                    ) : (
                      <Badge className="text-xs">
                        🆕 Latest Update
                      </Badge>
                    )}
                    
                    {update.category && (
                      <Badge variant="secondary" className="text-xs">
                        {update.category}
                      </Badge>
                    )}
                  </div>

                  <h2 className="text-xl font-semibold mb-2 line-clamp-2">
                    {update.title}
                  </h2>
                  
                  {update.subtitle && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {update.subtitle}
                    </p>
                  )}
                  
                  {update.excerpt && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                      {update.excerpt}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-4 border-t">
                    <span>
                      {formatDistanceToNow(new Date(update.published_at), { addSuffix: true })}
                    </span>
                    {update.view_count > 0 && (
                      <span>{update.view_count} views</span>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

