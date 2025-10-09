"use client"

// Simulated wallet connection for demo purposes
// In production, this would integrate with Web3 libraries like ethers.js or wagmi

export interface WalletState {
  connected: boolean
  address: string | null
  balance: number
  network: string
}

export const connectWallet = async (): Promise<WalletState> => {
  // Simulate wallet connection delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Mock wallet data
  return {
    connected: true,
    address: "0x742d35Cc6634C0532925a3b844Bc9e7595f3f8a",
    balance: 5.42,
    network: "Ethereum Mainnet",
  }
}

export const disconnectWallet = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export const processPayment = async (amount: number, recipientAddress: string): Promise<{ txHash: string }> => {
  // Simulate payment processing
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Mock transaction hash
  return {
    txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
  }
}
