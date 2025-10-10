"use client"

// Real Web3 wallet integration using ethers.js
// Supports MetaMask and other Web3 wallets

export interface WalletState {
  connected: boolean
  address: string | null
  balance: number
  network: string
}

export const connectWallet = async (): Promise<WalletState> => {
  // Check if MetaMask or another Web3 wallet is installed
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("Please install MetaMask or another Web3 wallet to continue")
  }

  const ethereum = (window as any).ethereum

  try {
    // Request account access
    const accounts = await ethereum.request({ method: "eth_requestAccounts" })

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts found. Please unlock your wallet.")
    }

    const address = accounts[0]

    // Get balance in Wei, then convert to ETH
    const balanceWei = await ethereum.request({
      method: "eth_getBalance",
      params: [address, "latest"],
    })

    // Convert Wei to ETH (1 ETH = 10^18 Wei)
    const balanceEth = Number.parseInt(balanceWei, 16) / 1e18

    // Get network information
    const chainId = await ethereum.request({ method: "eth_chainId" })
    const networkName = getNetworkName(chainId)

    return {
      connected: true,
      address,
      balance: balanceEth,
      network: networkName,
    }
  } catch (error: any) {
    console.error("[v0] Wallet connection error:", error)

    if (error.code === 4001) {
      throw new Error("Connection request rejected. Please approve the connection in your wallet.")
    }

    throw new Error(error.message || "Failed to connect wallet")
  }
}

export const disconnectWallet = async (): Promise<void> => {
  // Note: MetaMask doesn't have a programmatic disconnect
  // The user must disconnect from their wallet extension
  // We just clear the local state
  return Promise.resolve()
}

export const processPayment = async (amountUSD: number, authorAddress: string): Promise<{ txHash: string }> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("Web3 wallet not found")
  }

  const ethereum = (window as any).ethereum

  try {
    // Get current account
    const accounts = await ethereum.request({ method: "eth_accounts" })
    if (!accounts || accounts.length === 0) {
      throw new Error("No wallet connected")
    }

    const fromAddress = accounts[0]

    // Convert USD to ETH (simplified - in production, use a price oracle)
    // Assuming 1 ETH = $3000 for this example
    const ethPrice = 3000
    const amountETH = amountUSD / ethPrice

    // Calculate author payout (90%)
    const authorPayoutETH = amountETH * 0.9

    // Convert ETH to Wei (hex string)
    const amountWei = Math.floor(authorPayoutETH * 1e18)
    const amountHex = "0x" + amountWei.toString(16)

    // Send transaction
    const txHash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: fromAddress,
          to: authorAddress,
          value: amountHex,
          gas: "0x5208", // 21000 gas for simple transfer
        },
      ],
    })

    console.log("[v0] Transaction sent:", txHash)

    return { txHash }
  } catch (error: any) {
    console.error("[v0] Payment processing error:", error)

    if (error.code === 4001) {
      throw new Error("Transaction rejected by user")
    }

    if (error.code === -32603) {
      throw new Error("Insufficient funds for transaction")
    }

    throw new Error(error.message || "Payment failed")
  }
}

function getNetworkName(chainId: string): string {
  const networks: Record<string, string> = {
    "0x1": "Ethereum Mainnet",
    "0x5": "Goerli Testnet",
    "0xaa36a7": "Sepolia Testnet",
    "0x89": "Polygon Mainnet",
    "0x13881": "Mumbai Testnet",
    "0xa4b1": "Arbitrum One",
    "0xa": "Optimism",
    "0x38": "BSC Mainnet",
  }

  return networks[chainId] || `Unknown Network (${chainId})`
}

export const setupWalletListeners = (
  onAccountChange: (address: string | null) => void,
  onNetworkChange: (network: string) => void,
) => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    return
  }

  const ethereum = (window as any).ethereum

  // Listen for account changes
  ethereum.on("accountsChanged", (accounts: string[]) => {
    console.log("[v0] Accounts changed:", accounts)
    onAccountChange(accounts.length > 0 ? accounts[0] : null)
  })

  // Listen for network changes
  ethereum.on("chainChanged", (chainId: string) => {
    console.log("[v0] Network changed:", chainId)
    onNetworkChange(getNetworkName(chainId))
    // Reload the page as recommended by MetaMask
    window.location.reload()
  })
}
