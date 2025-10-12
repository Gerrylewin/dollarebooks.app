"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Send, X } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

const CATEGORIES = [
  "Product update",
  "For Readers",
  "For Authors",
  "Development",
]

const COMMON_TAGS = [
  "Product update",
  "For Readers",
  "For Authors",
  "vibe coding",
  "Features",
  "Performance",
  "Privacy",
]

export default function CreateUpdatePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    content: "",
    excerpt: "",
    slug: "",
    category: "",
    tags: [] as string[],
    status: "draft" as "draft" | "published",
    sendEmail: false,
  })

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  }

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: generateSlug(title),
    }))
  }

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tag],
      }))
    }
  }

  const removeTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }))
  }

  const handleSubmit = async (e: React.FormEvent, publish: boolean = false) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Create the update
      const response = await fetch("/api/updates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          status: publish ? "published" : "draft",
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create update")
      }

      // If publishing and should send email, send it
      if (publish && formData.sendEmail) {
        const emailResponse = await fetch("/api/updates/publish", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            post_id: data.post.id,
            send_email: true,
          }),
        })

        if (!emailResponse.ok) {
          throw new Error("Update created but failed to send email")
        }

        toast({
          title: "Success!",
          description: "Update published and email sent to all users",
        })
      } else {
        toast({
          title: "Success!",
          description: publish ? "Update published" : "Update saved as draft",
        })
      }

      router.push("/dashboard/updates")
      router.refresh()
    } catch (error: any) {
      console.error("Submit error:", error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/dashboard/updates"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Updates
      </Link>

      <h1 className="text-3xl font-bold mb-8">Create New Update</h1>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Announcing New Features..."
                required
              />
            </div>

            <div>
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, slug: e.target.value }))
                }
                placeholder="announcing-new-features"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                URL: /updates/{formData.slug || "your-slug"}
              </p>
            </div>

            <div>
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input
                id="subtitle"
                value={formData.subtitle}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                placeholder="A brief description of what's new"
              />
            </div>

            <div>
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, excerpt: e.target.value }))
                }
                placeholder="Short preview text for the update list"
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="content">Content * (HTML/Markdown)</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder="<h2>What's New</h2><p>We're excited to announce...</p>"
                rows={15}
                required
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                You can use HTML tags for formatting
              </p>
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {COMMON_TAGS.filter((tag) => !formData.tags.includes(tag)).map(
                  (tag) => (
                    <Button
                      key={tag}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addTag(tag)}
                    >
                      + {tag}
                    </Button>
                  )
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="sendEmail"
                checked={formData.sendEmail}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    sendEmail: e.target.checked,
                  }))
                }
                className="rounded"
              />
              <Label htmlFor="sendEmail" className="font-normal cursor-pointer">
                Send email to all users when publishing
              </Label>
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="outline" disabled={isSubmitting}>
            <Save className="mr-2 h-4 w-4" />
            Save as Draft
          </Button>
          <Button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={isSubmitting}
          >
            <Send className="mr-2 h-4 w-4" />
            Publish {formData.sendEmail && "& Send Email"}
          </Button>
        </div>
      </form>
    </div>
  )
}

