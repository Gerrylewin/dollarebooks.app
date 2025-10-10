import { createThirdwebClient } from "thirdweb"

let _thirdwebClient: ReturnType<typeof createThirdwebClient> | null = null

export function getThirdwebClient() {
  if (!_thirdwebClient) {
    const clientId = process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID
    if (!clientId) {
      throw new Error("NEXT_PUBLIC_THIRDWEB_CLIENT_ID is not set")
    }
    _thirdwebClient = createThirdwebClient({ clientId })
  }
  return _thirdwebClient
}

// Re-export constants from constants file
export { CREDIT_PACKS, SUPPORTED_CHAINS } from "./constants"
export const BOOK_PRICE = 1
