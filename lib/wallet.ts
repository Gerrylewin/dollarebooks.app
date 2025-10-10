"use client"

const ETH_PRICE_USD = 3000 // Update this or fetch from price oracle
const PLATFORM_FEE = 0.1 // 10% platform fee
const AUTHOR_PAYOUT = 1 - PLATFORM_FEE // 90% to author

export interface WalletState {
  connected: boolean
  address: string | null
  balance: number
  network: string
}

export const connectWallet = async (): Promise<WalletState> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("Please install MetaMask or another Web3 wallet to continue")
  }

  const ethereum = (window as any).ethereum

  try {
    const accounts = await ethereum.request({ method: "eth_requestAccounts" })

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts found. Please unlock your wallet.")
    }

    const address = accounts[0]

    const balanceWei = await ethereum.request({
      method: "eth_getBalance",
      params: [address, "latest"],
    })

    const balanceEth = Number.parseInt(balanceWei, 16) / 1e18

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
  return Promise.resolve()
}

export const processPayment = async (amountUSD: number, authorAddress: string): Promise<{ txHash: string }> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("Web3 wallet not found")
  }

  const ethereum = (window as any).ethereum

  try {
    const accounts = await ethereum.request({ method: "eth_accounts" })
    if (!accounts || accounts.length === 0) {
      throw new Error("No wallet connected")
    }

    const fromAddress = accounts[0]

    const amountETH = amountUSD / ETH_PRICE_USD
    const authorPayoutETH = amountETH * AUTHOR_PAYOUT

    const amountWei = Math.floor(authorPayoutETH * 1e18)
    const amountHex = "0x" + amountWei.toString(16)

    const txHash = await ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: fromAddress,
          to: authorAddress,
          value: amountHex,
          gas: "0x5208",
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

  ethereum.on("accountsChanged", (accounts: string[]) => {
    console.log("[v0] Accounts changed:", accounts)
    onAccountChange(accounts.length > 0 ? accounts[0] : null)
  })

  ethereum.on("chainChanged", (chainId: string) => {
    console.log("[v0] Network changed:", chainId)
    onNetworkChange(getNetworkName(chainId))
    window.location.reload()
  })
}

export const getEthPriceUSD = (): number => {
  return ETH_PRICE_USD
}

export const estimateNetworkFee = (): number => {
  return 0.05 // Simplified estimate, can be made dynamic
}
