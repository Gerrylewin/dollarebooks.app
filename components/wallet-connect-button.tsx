"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Wallet, LogOut } from "lucide-react"
import { connectWallet, disconnectWallet, type WalletState } from "@/lib/wallet"

export function WalletConnectButton() {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: 0,
    network: "",
  })
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      const walletState = await connectWallet()
      setWallet(walletState)
    } catch (error) {
      console.error("Failed to connect wallet:", error)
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
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }

  if (wallet.connected && wallet.address) {
    return (
      <div className="flex items-center gap-2">
        <div className="hidden sm:block text-right">
          <div className="text-sm font-medium text-foreground">
            {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
          </div>
          <div className="text-xs text-muted-foreground">{wallet.balance.toFixed(2)} ETH</div>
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
