import pg from 'pg'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseDbPassword = process.env.SUPABASE_DB_PASSWORD

if (!supabaseUrl) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL')
  console.error('Please add it to your .env.local file')
  process.exit(1)
}

if (!supabaseDbPassword) {
  console.error('❌ Missing SUPABASE_DB_PASSWORD')
  console.error('This is your database password, not the API key')
  console.error('Get it from: Supabase Dashboard → Project Settings → Database')
  console.error('Add it to your .env.local file as: SUPABASE_DB_PASSWORD=your_password')
  process.exit(1)
}

// Extract project ref from URL
const projectRef = supabaseUrl.replace('https://', '').split('.')[0]

// Connection string for Supabase
const connectionString = `postgresql://postgres.${projectRef}:${supabaseDbPassword}@aws-0-us-west-1.pooler.supabase.com:6543/postgres`

console.log(`🔗 Connecting to Supabase project: ${projectRef}`)

const client = new pg.Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
})

const migrations = [
  '011_create_updates_posts.sql',
  '011_updates_posts_policies.sql',
  '012_add_newsletter_to_profiles.sql',
  'seed-historical-updates.sql'
]

async function runMigration(filename) {
  console.log(`\n📝 Running migration: ${filename}`)
  
  const filePath = path.join(__dirname, filename)
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`)
    return false
  }
  
  const sql = fs.readFileSync(filePath, 'utf8')
  
  try {
    await client.query(sql)
    console.log(`✅ Successfully ran: ${filename}`)
    return true
  } catch (error) {
    console.error(`❌ Error running ${filename}:`)
    console.error(error.message)
    return false
  }
}

async function runAllMigrations() {
  try {
    console.log('🚀 Starting migrations...\n')
    
    await client.connect()
    console.log('✅ Connected to database\n')
    
    let success = true
    
    for (const migration of migrations) {
      const result = await runMigration(migration)
      if (!result) {
        console.log('\n⚠️  Migration failed, stopping...')
        success = false
        break
      }
      // Wait a bit between migrations
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    if (success) {
      console.log('\n✅ All migrations completed successfully!')
      console.log('\n📋 Next steps:')
      console.log('1. Add your beehiiv API credentials to .env.local')
      console.log('2. Test the Updates section at /updates')
      console.log('3. Create your first update as admin')
    } else {
      console.log('\n❌ Migrations failed.')
      console.log('\nTo run manually:')
      console.log('1. Go to your Supabase Dashboard → SQL Editor')
      console.log('2. Copy and paste the content of each migration file')
      console.log('3. Run them in order')
    }
  } catch (error) {
    console.error('\n❌ Connection error:')
    console.error(error.message)
    console.log('\nPlease check:')
    console.log('1. NEXT_PUBLIC_SUPABASE_URL is correct in .env.local')
    console.log('2. SUPABASE_DB_PASSWORD is correct')
    console.log('3. Your IP is whitelisted in Supabase (or RLS is properly configured)')
  } finally {
    await client.end()
  }
}

runAllMigrations()

