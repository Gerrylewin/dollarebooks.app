// Database types for the ebook marketplace

export interface User {
  id: string
  email: string
  walletAddress?: string
  role: "reader" | "author" | "both"
  createdAt: Date
  updatedAt: Date
}

export interface Book {
  id: string
  title: string
  description: string
  authorId: string
  authorName: string
  coverUrl: string
  fileUrl: string
  price: number // Always $1.00
  genre: string[]
  tags: string[]
  wordCount: number
  aiGenerated: boolean
  publishedAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  bookId: string
  buyerId: string
  amount: number // $1.00
  authorPayout: number // $0.90
  platformFee: number // $0.10
  txHash?: string
  status: "pending" | "completed" | "failed"
  paymentMethod: "crypto" | "card"
  createdAt: Date
}

export interface AIGeneration {
  id: string
  authorId: string
  status: "pending" | "generating" | "completed" | "failed"
  promptData: {
    genre: string
    topic: string
    targetAudience: string
    length: "novella" | "standard" | "epic"
    style: string
    keyPoints?: string[]
  }
  cost: number
  bookId?: string
  createdAt: Date
  completedAt?: Date
}

export interface AuthorStats {
  totalBooks: number
  totalSales: number
  totalRevenue: number
  aiGeneratedBooks: number
  uploadedBooks: number
}

export interface UpdatePost {
  id: string
  title: string
  subtitle?: string
  content: string
  excerpt?: string
  slug: string
  coverImageUrl?: string
  authorId?: string
  publishedAt: Date
  source: "beehiiv" | "internal"
  externalUrl?: string
  beehiivPostId?: string
  category?: string
  tags: string[]
  emailSent: boolean
  emailSentAt?: Date
  viewCount: number
  status: "draft" | "published" | "archived"
  createdAt: Date
  updatedAt: Date
}