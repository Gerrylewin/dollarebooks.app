export const env = {
  thirdweb: {
    clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID,
    secretKey: process.env.THIRDWEB_SECRET_KEY,
  },
  privy: {
    appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID,
    appSecret: process.env.PRIVY_APP_SECRET,
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  groq: {
    apiKey: process.env.GROQ_API_KEY,
  },
  beehiiv: {
    apiKey: process.env.BEEHIIV_API_KEY,
    publicationId: process.env.BEEHIIV_PUBLICATION_ID,
  },
}

export const validateEnv = () => {
  const required = {
    NEXT_PUBLIC_SUPABASE_URL: env.supabase.url,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: env.supabase.anonKey,
  }

  const missing = Object.entries(required)
    .filter(([_, value]) => !value)
    .map(([key]) => key)

  if (missing.length > 0) {
    console.warn("[v0] Missing required environment variables:", missing.join(", "))
  }

  return missing.length === 0
}
