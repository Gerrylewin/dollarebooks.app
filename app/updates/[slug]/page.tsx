import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Navigation } from "@/components/navigation"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { UpdatesNewsletterSignup } from "@/components/updates-newsletter-signup"

interface UpdatePageProps {
  params: {
    slug: string
  }
}

async function getUpdate(slug: string) {
  const supabase = await createClient()
  if (!supabase) {
    return null
  }

  const { data, error } = await supabase
    .from("updates_posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single()

  if (error || !data) {
    return null
  }

  // Increment view count
  await supabase
    .from("updates_posts")
    .update({ view_count: data.view_count + 1 })
    .eq("id", data.id)

  return data
}

export async function generateMetadata({ params }: UpdatePageProps) {
  const update = await getUpdate(params.slug)
  
  if (!update) {
    return {
      title: "Update Not Found",
    }
  }

  return {
    title: `${update.title} - Million Dollar eBooks`,
    description: update.subtitle || update.excerpt,
    openGraph: {
      title: update.title,
      description: update.subtitle || update.excerpt,
      images: update.cover_image_url ? [update.cover_image_url] : [],
    },
  }
}

export default async function UpdatePage({ params }: UpdatePageProps) {
  const update = await getUpdate(params.slug)

  if (!update) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container max-w-4xl mx-auto px-4 py-12">
      <Link href="/updates" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Updates
      </Link>

      <article>
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            {update.source === "beehiiv" ? (
              <Badge variant="outline">
                📰 Newsletter Archive
              </Badge>
            ) : (
              <Badge>
                🆕 Latest Update
              </Badge>
            )}
            
            {update.category && (
              <Badge variant="secondary">
                {update.category}
              </Badge>
            )}

            {update.tags && update.tags.length > 0 && (
              <>
                {update.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </>
            )}
          </div>

          <h1 className="text-4xl font-bold tracking-tight mb-4">
            {update.title}
          </h1>
          
          {update.subtitle && (
            <p className="text-xl text-muted-foreground mb-6">
              {update.subtitle}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <time dateTime={update.published_at}>
              {format(new Date(update.published_at), "MMMM d, yyyy")}
            </time>
            {update.view_count > 0 && (
              <>
                <span>•</span>
                <span>{update.view_count} views</span>
              </>
            )}
          </div>
        </header>

        {/* Cover Image */}
        {update.cover_image_url && (
          <div className="relative w-full h-[400px] mb-8 rounded-lg overflow-hidden">
            <Image
              src={update.cover_image_url}
              alt={update.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div 
          className="prose prose-lg dark:prose-invert max-w-none mb-12"
          dangerouslySetInnerHTML={{ __html: update.content }}
        />

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t">
          {update.source === "beehiiv" && update.external_url && (
            <div className="bg-muted/50 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground mb-3">
                This update was originally published on our newsletter
              </p>
              <Button asChild variant="outline" size="sm">
                <a href={update.external_url} target="_blank" rel="noopener noreferrer">
                  View on Newsletter
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          )}

          {update.source === "internal" && (
            <div className="bg-muted/50 rounded-lg p-6 mb-8">
              <p className="text-sm text-muted-foreground">
                ✉️ All registered users receive updates like this via email automatically
              </p>
            </div>
          )}
        </footer>
      </article>

      {/* Newsletter signup for historical posts only */}
      <UpdatesNewsletterSignup post={update} />
      </div>
    </div>
  )
}

