export const APP_NAME = "Dollar eBooks"
export const BOOK_PRICE = 1.0
export const AUTHOR_PAYOUT_PERCENTAGE = 0.9
export const PLATFORM_FEE_PERCENTAGE = 0.1

export const GENRES = [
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
  "Religious",
] as const

export const CREDIT_COSTS = {
  GENERATE_BOOK: 10,
  GENERATE_COVER: 5,
} as const

export const CREDIT_PACKS = {
  single: { credits: 1, price: 1 },
  medium: { credits: 50, price: 10 },
  large: { credits: 200, price: 20 },
} as const

export const SUPPORTED_CHAINS = {
  ethereum: 1,
  polygon: 137,
  base: 8453,
} as const
