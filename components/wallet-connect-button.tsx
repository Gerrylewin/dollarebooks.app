"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Wallet, LogOut, AlertCircle } from "lucide-react"
import { connectWallet, disconnectWallet, setupWalletListeners, type WalletState } from "@/lib/wallet"
import { useToast } from "@/hooks/use-toast"

export function WalletConnectButton() {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: 0,
    network: "",
  })
  const [isConnecting, setIsConnecting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Check if wallet is already connected on page load
    const checkConnection = async () => {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        try {
          const accounts = await (window as any).ethereum.request({ method: "eth_accounts" })
          if (accounts && accounts.length > 0) {
            // Auto-connect if already authorized
            const walletState = await connectWallet()
            setWallet(walletState)
          }
        } catch (error) {
          console.error("[v0] Failed to check wallet connection:", error)
        }
      }
    }

    checkConnection()

    // Setup listeners for account and network changes
    setupWalletListeners(
      (address) => {
        if (address) {
          // Account changed, update wallet state
          handleConnect()
        } else {
          // Account disconnected
          setWallet({
            connected: false,
            address: null,
            balance: 0,
            network: "",
          })
          toast({
            title: "Wallet Disconnected",
            description: "Your wallet has been disconnected.",
          })
        }
      },
      (network) => {
        setWallet((prev) => ({ ...prev, network }))
        toast({
          title: "Network Changed",
          description: `Switched to ${network}`,
        })
      },
    )
  }, [])

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      const walletState = await connectWallet()
      setWallet(walletState)
      toast({
        title: "Wallet Connected",
        description: `Connected to ${walletState.address?.slice(0, 10)}...${walletState.address?.slice(-8)}`,
      })
    } catch (error: any) {
      console.error("[v0] Failed to connect wallet:", error)
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message || "Failed to connect wallet. Please try again.",
      })
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnectWallet()
      setWallet({
        connected: false,
        address: null,
        balance: 0,
        network: "",
      })
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been disconnected.",
      })
    } catch (error) {
      console.error("[v0] Failed to disconnect wallet:", error)
    }
  }

  if (typeof window !== "undefined" && !(window as any).ethereum && !wallet.connected) {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          toast({
            variant: "destructive",
            title: "No Wallet Found",
            description: "Please install MetaMask or another Web3 wallet to continue.",
          })
          window.open("https://metamask.io/download/", "_blank")
        }}
      >
        <AlertCircle className="h-4 w-4 sm:mr-2" />
        <span className="hidden sm:inline">Install Wallet</span>
      </Button>
    )
  }

  if (wallet.connected && wallet.address) {
    return (
      <div className="flex items-center gap-2">
        <div className="hidden sm:block text-right">
          <div className="text-sm font-medium text-foreground">
            {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
          </div>
          <div className="text-xs text-muted-foreground">{wallet.balance.toFixed(4)} ETH</div>
        </div>
        <Button variant="outline" size="sm" onClick={handleDisconnect}>
          <LogOut className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Disconnect</span>
        </Button>
      </div>
    )
  }

  return (
    <Button size="sm" onClick={handleConnect} disabled={isConnecting}>
      <Wallet className="h-4 w-4 sm:mr-2" />
      <span className="hidden sm:inline">{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
    </Button>
  )
}
