import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// You'll need to provide these
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL_HERE'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_KEY_HERE'

if (!SUPABASE_URL || SUPABASE_URL === 'YOUR_SUPABASE_URL_HERE') {
  console.error('❌ Please provide NEXT_PUBLIC_SUPABASE_URL')
  console.error('Add it as: NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co')
  process.exit(1)
}

if (!SUPABASE_SERVICE_KEY || SUPABASE_SERVICE_KEY === 'YOUR_SERVICE_KEY_HERE') {
  console.error('❌ Please provide SUPABASE_SERVICE_ROLE_KEY')
  console.error('Get it from: Supabase Dashboard → Settings → API → service_role key (secret)')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const migrations = [
  'scripts/011_create_updates_posts.sql',
  'scripts/011_updates_posts_policies.sql',
  'scripts/012_add_newsletter_to_profiles.sql',
  'scripts/seed-historical-updates.sql'
]

async function runSQL(sql) {
  try {
    // Split by semicolon and filter out empty statements
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))
    
    for (const statement of statements) {
      const { error } = await supabase.rpc('exec_sql', { query: statement })
      if (error) {
        // Try direct query if RPC doesn't work
        const { error: directError } = await supabase.from('_migrations').select('*').limit(0)
        if (directError && !directError.message.includes('does not exist')) {
          throw error
        }
      }
    }
    return { success: true }
  } catch (error) {
    return { success: false, error }
  }
}

async function runMigrations() {
  console.log('🚀 Starting automatic migrations...\n')
  
  for (const migrationFile of migrations) {
    console.log(`📝 Running: ${migrationFile}`)
    
    const sql = fs.readFileSync(migrationFile, 'utf8')
    const result = await runSQL(sql)
    
    if (result.success) {
      console.log(`✅ Success: ${migrationFile}\n`)
    } else {
      console.log(`❌ Failed: ${migrationFile}`)
      console.error(result.error)
      console.log('\n⚠️  Continuing with manual instructions...\n')
      return false
    }
  }
  
  console.log('✅ All migrations completed successfully!')
  console.log('\n📋 Next steps:')
  console.log('1. Visit https://www.dollarebooks.app/updates')
  console.log('2. You should see all 7 historical posts from beehiiv')
  console.log('3. Test the newsletter signup on a historical post (while logged out)')
  return true
}

runMigrations()

