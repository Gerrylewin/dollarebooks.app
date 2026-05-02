import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Edit, Trash2, Send } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

async function getProfile() {
  const supabase = await createClient()
  if (!supabase) {
    redirect("/")
  }

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") {
    redirect("/dashboard")
  }

  return profile
}

async function getUpdates() {
  const supabase = await createClient()
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from("updates_posts")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching updates:", error)
    return []
  }

  return data || []
}

export default async function AdminUpdatesPage() {
  await getProfile()
  const updates = await getUpdates()

  return (
    <div className="container max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Manage Updates</h1>
          <p className="text-muted-foreground">
            Create and manage platform updates that will be sent to all users
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/updates/create">
            <Plus className="mr-2 h-4 w-4" />
            New Update
          </Link>
        </Button>
      </div>

      <div className="space-y-4">
        {updates.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No updates yet</p>
            <Button asChild>
              <Link href="/dashboard/updates/create">
                <Plus className="mr-2 h-4 w-4" />
                Create First Update
              </Link>
            </Button>
          </Card>
        ) : (
          updates.map((update) => (
            <Card key={update.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={update.status === "published" ? "default" : "secondary"}>
                      {update.status}
                    </Badge>
                    <Badge variant="outline">
                      {update.source === "beehiiv" ? "📰 Archive" : "🆕 New"}
                    </Badge>
                    {update.category && (
                      <Badge variant="secondary">{update.category}</Badge>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-1">{update.title}</h3>
                  {update.subtitle && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {update.subtitle}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>
                      Created {formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}
                    </span>
                    {update.view_count > 0 && (
                      <>
                        <span>•</span>
                        <span>{update.view_count} views</span>
                      </>
                    )}
                    {update.email_sent && (
                      <>
                        <span>•</span>
                        <span className="text-green-600 dark:text-green-400">
                          ✓ Email sent
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {update.status === "published" && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/updates/${update.slug}`} target="_blank">
                        View
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/dashboard/updates/edit/${update.id}`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  {!update.email_sent && update.source === "internal" && (
                    <Button variant="default" size="sm">
                      <Send className="mr-2 h-4 w-4" />
                      Send Email
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

