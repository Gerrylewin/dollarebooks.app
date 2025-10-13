"use client"

// Quick diagnostic page to check if environment variables are loaded
export default function TestEnvPage() {
  const hasSupabaseUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL
  const hasSupabaseKey = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Environment Check</h1>
      <div className="space-y-2">
        <div className={hasSupabaseUrl ? "text-green-600" : "text-red-600"}>
          {hasSupabaseUrl ? "✅" : "❌"} NEXT_PUBLIC_SUPABASE_URL
          {hasSupabaseUrl && (
            <span className="ml-2 text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30)}...
            </span>
          )}
        </div>
        <div className={hasSupabaseKey ? "text-green-600" : "text-red-600"}>
          {hasSupabaseKey ? "✅" : "❌"} NEXT_PUBLIC_SUPABASE_ANON_KEY
          {hasSupabaseKey && (
            <span className="ml-2 text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...
            </span>
          )}
        </div>
      </div>
      
      {hasSupabaseUrl && hasSupabaseKey ? (
        <div className="mt-4 p-4 bg-green-50 rounded">
          <p className="text-green-800 font-semibold">✅ Environment variables are loaded!</p>
          <p className="text-sm text-green-600 mt-2">
            Go to <a href="/auth/sign-up" className="underline">/auth/sign-up</a> to create your account
          </p>
        </div>
      ) : (
        <div className="mt-4 p-4 bg-red-50 rounded">
          <p className="text-red-800 font-semibold">❌ Missing environment variables</p>
          <p className="text-sm text-red-600 mt-2">
            Restart your dev server: Ctrl+C then npm run dev
          </p>
        </div>
      )}
    </div>
  )
}

