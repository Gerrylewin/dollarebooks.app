import { createThirdwebClient } from "thirdweb"
import { env } from "./env"

export const thirdwebClient = createThirdwebClient({
  clientId: env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID,
})

// Supported chains for payments
export const SUPPORTED_CHAINS = {
  ethereum: 1,
  polygon: 137,
  base: 8453,
} as const

// Payment amounts in USD (converted to crypto at payment time)
export const CREDIT_PACKS = {
  single: { credits: 1, price: 1 },
  medium: { credits: 50, price: 10 },
  large: { credits: 200, price: 20 },
} as const

export const BOOK_PRICE = 1 // $1 per book
