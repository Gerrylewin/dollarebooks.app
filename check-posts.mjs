import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://ehbtbxdhcwltzuxzhdbe.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYnRieGRoY3dsdHp1eHpoZGJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2NzM3NjAsImV4cCI6MjA3NTI0OTc2MH0.BGKU9H5ZD0NAHVQm5mkOa8CNS_eWu30wmJnDu2CTaVA'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

async function checkPosts() {
  console.log('🔍 Checking if posts are queryable...\n')
  
  const { data, error, count } = await supabase
    .from('updates_posts')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
  
  if (error) {
    console.log('❌ Error querying posts:')
    console.log(error)
  } else {
    console.log(`✅ Found ${count} published posts\n`)
    
    if (data && data.length > 0) {
      console.log('Posts:')
      data.forEach((post, i) => {
        console.log(`${i + 1}. ${post.title}`)
        console.log(`   - Slug: ${post.slug}`)
        console.log(`   - Status: ${post.status}`)
        console.log(`   - Source: ${post.source}`)
        console.log(`   - Published: ${post.published_at}`)
        console.log('')
      })
    } else {
      console.log('⚠️  No posts returned - RLS policy might be blocking access')
    }
  }
}

checkPosts()




