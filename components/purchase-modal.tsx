"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { connectWallet, processPayment, estimateNetworkFee, type WalletState } from "@/lib/wallet"
import { Wallet, CheckCircle2, Loader2, AlertCircle } from "lucide-react"
import type { Book } from "@/lib/types"

interface PurchaseModalProps {
  book: Book
  onClose: () => void
  onSuccess: () => void
}

type PurchaseStep = "connect" | "confirm" | "processing" | "success" | "error"

export function PurchaseModal({ book, onClose, onSuccess }: PurchaseModalProps) {
  const [step, setStep] = useState<PurchaseStep>("connect")
  const [wallet, setWallet] = useState<WalletState | null>(null)
  const [txHash, setTxHash] = useState<string>("")
  const [error, setError] = useState<string>("")
  const networkFee = estimateNetworkFee()

  const handleConnectWallet = async () => {
    try {
      const walletState = await connectWallet()
      setWallet(walletState)
      setStep("confirm")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet. Please try again.")
      setStep("error")
    }
  }

  const handleConfirmPurchase = async () => {
    if (!wallet) return

    setStep("processing")
    try {
      const result = await processPayment(book.price, book.authorId)
      setTxHash(result.txHash)
      setStep("success")
      setTimeout(() => {
        onSuccess()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.")
      setStep("error")
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <Card className="w-full max-w-md">
        {step === "connect" && (
          <>
            <CardHeader>
              <CardTitle>Connect Your Wallet</CardTitle>
              <CardDescription>Connect your crypto wallet to purchase this book</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border p-4">
                <h4 className="mb-2 font-semibold text-foreground">{book.title}</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Price</span>
                  <span className="text-2xl font-bold text-primary">${book.price.toFixed(2)}</span>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handleConnectWallet}>
                <Wallet className="mr-2 h-5 w-5" />
                Connect Wallet
              </Button>

              <Button variant="outline" className="w-full bg-transparent" onClick={onClose}>
                Cancel
              </Button>

              <div className="text-center text-xs text-muted-foreground">
                We support MetaMask, WalletConnect, and other Web3 wallets
              </div>
            </CardContent>
          </>
        )}

        {step === "confirm" && wallet && (
          <>
            <CardHeader>
              <CardTitle>Confirm Purchase</CardTitle>
              <CardDescription>Review your purchase details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border p-4 space-y-3">
                <div>
                  <h4 className="mb-1 font-semibold text-foreground">{book.title}</h4>
                  <p className="text-sm text-muted-foreground">by {book.authorName}</p>
                </div>

                <div className="border-t border-border pt-3 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Book Price</span>
                    <span className="font-medium text-foreground">${book.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Network Fee</span>
                    <span className="font-medium text-foreground">~${networkFee.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="text-xl font-bold text-primary">${(book.price + networkFee).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-muted p-3 text-sm">
                <div className="mb-1 font-medium text-foreground">Your Wallet</div>
                <div className="text-muted-foreground">
                  {wallet.address?.slice(0, 10)}...{wallet.address?.slice(-8)}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">Balance: {wallet.balance.toFixed(4)} ETH</div>
              </div>

              <Button className="w-full" size="lg" onClick={handleConfirmPurchase}>
                Confirm & Pay ${(book.price + networkFee).toFixed(2)}
              </Button>

              <Button variant="outline" className="w-full bg-transparent" onClick={onClose}>
                Cancel
              </Button>
            </CardContent>
          </>
        )}

        {step === "processing" && (
          <>
            <CardHeader>
              <CardTitle>Processing Payment</CardTitle>
              <CardDescription>Please wait while we process your transaction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="mb-4 h-16 w-16 animate-spin text-primary" />
                <p className="text-center text-muted-foreground">
                  Confirming transaction on the blockchain...
                  <br />
                  This may take a few moments.
                </p>
              </div>

              <div className="space-y-2">
                <Progress value={66} className="h-2" />
                <p className="text-center text-xs text-muted-foreground">Processing payment...</p>
              </div>
            </CardContent>
          </>
        )}

        {step === "success" && (
          <>
            <CardHeader>
              <CardTitle>Purchase Complete!</CardTitle>
              <CardDescription>Your book is ready to download</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center py-8">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <CheckCircle2 className="h-10 w-10 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-foreground">Payment Successful!</h3>
                <p className="text-center text-muted-foreground">
                  You now own <span className="font-semibold text-foreground">{book.title}</span>
                </p>
              </div>

              <div className="rounded-lg bg-muted p-3 text-sm">
                <div className="mb-1 font-medium text-foreground">Transaction Hash</div>
                <div className="break-all text-xs text-muted-foreground font-mono">{txHash}</div>
              </div>

              <div className="space-y-2">
                <Button className="w-full" size="lg">
                  Download Book
                </Button>
                <Button variant="outline" className="w-full bg-transparent" onClick={onClose}>
                  View in Library
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {step === "error" && (
          <>
            <CardHeader>
              <CardTitle>Payment Failed</CardTitle>
              <CardDescription>There was an issue processing your payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center py-8">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                  <AlertCircle className="h-10 w-10 text-destructive" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-foreground">Transaction Failed</h3>
                <p className="text-center text-muted-foreground">{error}</p>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  setStep("confirm")
                  setError("")
                }}
              >
                Try Again
              </Button>

              <Button variant="outline" className="w-full bg-transparent" onClick={onClose}>
                Cancel
              </Button>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
