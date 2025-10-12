import { env } from "./env"

const BEEHIIV_API_BASE = "https://api.beehiiv.com/v2"

interface BeehiivSubscriber {
  email: string
  reactivate_existing?: boolean
  send_welcome_email?: boolean
  utm_source?: string
  custom_fields?: Record<string, any>
}

interface BeehiivPost {
  title: string
  content: string
  status: "draft" | "confirmed"
  platform: "web" | "email" | "both"
  content_type: "free" | "premium"
}

export class BeehiivService {
  private apiKey: string
  private publicationId: string

  constructor() {
    if (!env.beehiiv.apiKey || !env.beehiiv.publicationId) {
      throw new Error("Beehiiv API credentials not configured")
    }
    this.apiKey = env.beehiiv.apiKey
    this.publicationId = env.beehiiv.publicationId
  }

  private async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<any> {
    const url = `${BEEHIIV_API_BASE}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Beehiiv API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  /**
   * Subscribe a user to the newsletter
   */
  async subscribeUser(data: BeehiivSubscriber) {
    return this.request(
      `/publications/${this.publicationId}/subscriptions`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  /**
   * Get subscriber by email
   */
  async getSubscriber(email: string) {
    try {
      return await this.request(
        `/publications/${this.publicationId}/subscriptions/${encodeURIComponent(email)}`
      )
    } catch (error) {
      // Subscriber doesn't exist
      return null
    }
  }

  /**
   * Create and publish a post
   */
  async createPost(data: BeehiivPost) {
    return this.request(
      `/publications/${this.publicationId}/posts`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  /**
   * Unsubscribe a user
   */
  async unsubscribeUser(email: string) {
    return this.request(
      `/publications/${this.publicationId}/subscriptions/${encodeURIComponent(email)}`,
      {
        method: "DELETE",
      }
    )
  }
}

// Singleton instance
let beehiivService: BeehiivService | null = null

export function getBeehiivService(): BeehiivService {
  if (!beehiivService) {
    beehiivService = new BeehiivService()
  }
  return beehiivService
}

