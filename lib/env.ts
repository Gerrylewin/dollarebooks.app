// Environment variable configuration for Thirdweb and Privy
export const env = {
  // Thirdweb
  thirdweb: {
    clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID || "fab3e4c365806de8cb6e0fa7e26a6869",
    secretKey: process.env.THIRDWEB_SECRET_KEY,
  },
  // Privy
  privy: {
    appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID || "cmbuacors01qajr0ocs8aubkx",
    appSecret: process.env.PRIVY_APP_SECRET,
  },
  // Supabase
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  },
  // Groq
  groq: {
    apiKey: process.env.GROQ_API_KEY!,
  },
}
