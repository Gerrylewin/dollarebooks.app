"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function DebugSignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    console.log(message)
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const testEnvironment = () => {
    addLog("=== TESTING ENVIRONMENT ===")
    addLog(`URL exists: ${!!process.env.NEXT_PUBLIC_SUPABASE_URL}`)
    addLog(`Key exists: ${!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`)
    
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      addLog(`URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL}`)
    } else {
      addLog("❌ NO URL FOUND!")
    }
    
    if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      addLog(`Key (first 30 chars): ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 30)}...`)
    } else {
      addLog("❌ NO KEY FOUND!")
    }
  }

  const testSupabaseClient = () => {
    addLog("=== TESTING SUPABASE CLIENT ===")
    try {
      const supabase = createClient()
      if (supabase) {
        addLog("✅ Client created successfully")
      } else {
        addLog("❌ Client returned null")
      }
    } catch (error) {
      addLog(`❌ Error creating client: ${error}`)
    }
  }

  const testSignup = async () => {
    if (!email || !password) {
      addLog("❌ Please enter email and password")
      return
    }

    addLog("=== TESTING SIGNUP ===")
    addLog(`Email: ${email}`)
    
    try {
      const supabase = createClient()
      
      if (!supabase) {
        addLog("❌ Failed to create Supabase client")
        return
      }

      addLog("Calling supabase.auth.signUp...")
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: "Test User",
          },
        },
      })

      addLog("Response received:")
      addLog(`  User ID: ${data.user?.id || 'null'}`)
      addLog(`  Email: ${data.user?.email || 'null'}`)
      addLog(`  Error: ${error?.message || 'none'}`)
      
      if (error) {
        addLog(`❌ SIGNUP FAILED: ${error.message}`)
      } else {
        addLog("✅ SIGNUP SUCCESSFUL!")
      }
    } catch (error: any) {
      addLog(`❌ Exception: ${error.message}`)
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">🔍 Sign-Up Debugger</h1>
      
      <div className="space-y-4 mb-6">
        <Button onClick={testEnvironment} className="mr-2">
          1. Test Environment
        </Button>
        <Button onClick={testSupabaseClient} className="mr-2">
          2. Test Supabase Client
        </Button>
      </div>

      <div className="space-y-4 mb-6 p-4 border rounded">
        <h2 className="font-bold">3. Test Actual Signup</h2>
        <Input
          type="email"
          placeholder="test@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button onClick={testSignup}>Test Signup</Button>
      </div>

      <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-96 overflow-auto">
        <div className="mb-2 text-yellow-400">CONSOLE OUTPUT:</div>
        {logs.length === 0 ? (
          <div className="text-gray-500">Click buttons above to see output...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))
        )}
      </div>

      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h3 className="font-bold mb-2">Instructions:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>Click "1. Test Environment" - this will show if your .env.local is loaded</li>
          <li>Click "2. Test Supabase Client" - this will test if client can be created</li>
          <li>Enter email/password and click "Test Signup" - this will try actual signup</li>
          <li>Read the output in the black console box above</li>
        </ol>
      </div>
    </div>
  )
}

