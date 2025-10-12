import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://ehbtbxdhcwltzuxzhdbe.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYnRieGRoY3dsdHp1eHpoZGJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2NzM3NjAsImV4cCI6MjA3NTI0OTc2MH0.BGKU9H5ZD0NAHVQm5mkOa8CNS_eWu30wmJnDu2CTaVA'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

const historicalPosts = [
  {
    title: 'Launch Day',
    subtitle: "It's not usually on the same day you build it, except w/ Lovable.",
    content: "<p>It's not usually on the same day you build it, except w/ Lovable.</p><p>We're excited to announce the official launch of Million Dollar eBooks! This platform represents a new way for authors and readers to connect directly, with fair compensation and instant payments powered by blockchain technology.</p>",
    excerpt: "It's not usually on the same day you build it, except w/ Lovable.",
    slug: 'launch-day',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-02T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/launch-day',
    category: 'Product update',
    tags: ['Product update', 'vibe coding'],
    status: 'published'
  },
  {
    title: 'Million Dollar eBooks: Exciting New Features & Smoother Experiences Await!🚀',
    subtitle: 'Permanent message deletion, smarter onboarding, and more in our latest updates!',
    content: "<p>We've been working hard to improve your experience on Million Dollar eBooks. This update brings several key improvements:</p><ul><li><strong>Permanent Message Deletion:</strong> You now have full control over your chat messages</li><li><strong>Smarter Onboarding:</strong> New users get a better introduction to the platform</li><li><strong>Performance Improvements:</strong> Faster loading times across the board</li></ul>",
    excerpt: 'Permanent message deletion, smarter onboarding, and more in our latest updates!',
    slug: 'exciting-new-features-june-2025',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-05T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/million-dollar-ebooks-exciting-new-features-smoother-experiences-await',
    category: 'Product update',
    tags: ['Product update', 'vibe coding'],
    status: 'published'
  },
  {
    title: 'Unlock a Smoother, Smarter Book Management Experience with v2.1.3!',
    subtitle: 'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
    content: '<p>Version 2.1.3 is here with major improvements to book management:</p><ul><li>Seamless book updates and editing</li><li>Crystal-clear feedback on all actions</li><li>Improved upload process</li><li>Better error handling</li></ul><p>This update focuses on making the platform more intuitive and responsive for authors.</p>',
    excerpt: 'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
    slug: 'v2-1-3-book-management',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-08T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/unlock-a-smoother-smarter-book-management-experience-with-v2-1-3',
    category: 'For Readers',
    tags: ['For Readers', 'Product update'],
    status: 'published'
  },
  {
    title: 'Dollarebooks.app Just Got Better: New Features, Stronger Privacy, and a Smoother Experience!',
    subtitle: "I've been listening to your feedback, and this release is all about connection, privacy, and performance. Here's the story behind the update:",
    content: "<p>This release brings together three key pillars:</p><h3>Enhanced Privacy</h3><p>Your data security is our priority. We've implemented additional encryption and privacy controls.</p><h3>Better Performance</h3><p>40-60% faster loading times across the platform. Pages load instantly, even on slower connections.</p><h3>Improved Connections</h3><p>New chat features make it easier to connect with other readers and authors.</p>",
    excerpt: "I've been listening to your feedback, and this release is all about connection, privacy, and performance.",
    slug: 'new-features-privacy-june-2025',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-10T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/dollarebooks-app-just-got-better-new-features-stronger-privacy-and-a-smoother-experience',
    category: 'For Readers',
    tags: ['For Readers', 'Product update'],
    status: 'published'
  },
  {
    title: 'A Quiet Revolution for Creators',
    subtitle: 'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
    content: "<p>Traditional publishing takes 70% or more of every sale. That changes today.</p><p>With Million Dollar eBooks, creators receive 90% of every sale, paid instantly via blockchain. No intermediaries, no waiting weeks for royalties, no complex contracts.</p><p>This is more than a platform—it's a movement toward fair compensation for creative work.</p>",
    excerpt: 'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
    slug: 'quiet-revolution-for-creators',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-13T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/a-quiet-revolution-for-creators',
    category: 'For Authors',
    tags: ['For Authors', 'Product update'],
    status: 'published'
  },
  {
    title: 'Development Update',
    subtitle: 'Slowing down production, looking for help building, any other news.',
    content: "<p>A transparent update on where we are and where we're going:</p><h3>Current Status</h3><p>We're taking a more measured approach to development to ensure quality over speed.</p><h3>Looking for Contributors</h3><p>If you're a developer interested in the future of digital publishing, we'd love to hear from you.</p><h3>What's Next</h3><p>Focus on stability, user feedback, and building features that truly matter to our community.</p>",
    excerpt: 'Slowing down production, looking for help building, any other news.',
    slug: 'development-update-june-2025',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-06-22T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/development-update-june-2025',
    category: 'Product update',
    tags: ['For Readers', 'Product update'],
    status: 'published'
  },
  {
    title: 'The Reading Revolution: Your Next Chapter Awaits',
    subtitle: "Something extraordinary is happening in the world of digital publishing. And you're about to be part of it.",
    content: "<h2>The Future of Reading Is Here</h2><p>Imagine opening a book that not only captivates your mind but also transforms the life of the person who wrote it. Every page you turn, every story you devour, every moment you spend lost in someone else's world—now it all means something deeper.</p><p>That future isn't coming. It's here.</p><h2>What Your Brain Craves: The Perfect Reading Experience</h2><p>Your mind processes information in patterns. It seeks rhythm, flow, and seamless transitions. That's exactly what our new Intelligent Pagination Engine delivers.</p><p>Every page now contains precisely 250 words—the sweet spot your brain naturally gravitates toward.</p><h2>Why This Matters</h2><p>When you buy a book on traditional platforms, only 70% of your dollar reaches the creator. But every time you read on dollarebooks.app, 90% flows directly to the author.</p>",
    excerpt: "Something extraordinary is happening in the world of digital publishing. And you're about to be part of it.",
    slug: 'reading-revolution-july-2025',
    cover_image_url: '/placeholder.jpg',
    published_at: '2025-07-15T00:00:00',
    source: 'beehiiv',
    external_url: 'https://mail.dollarebooks.app/p/the-reading-revolution-your-next-chapter-awaits',
    category: 'For Readers',
    tags: ['For Readers'],
    status: 'published'
  }
]

async function importPosts() {
  console.log('🚀 Importing 7 historical posts from beehiiv...\n')
  
  let successCount = 0
  let skipCount = 0
  
  for (const post of historicalPosts) {
    console.log(`📝 Importing: ${post.title}`)
    
    // Check if exists
    const { data: existing } = await supabase
      .from('updates_posts')
      .select('id')
      .eq('slug', post.slug)
      .single()
    
    if (existing) {
      console.log(`   ⏭️  Already exists, skipping\n`)
      skipCount++
      continue
    }
    
    // Insert
    const { data, error } = await supabase
      .from('updates_posts')
      .insert(post)
      .select()
    
    if (error) {
      console.log(`   ❌ Error: ${error.message}\n`)
    } else {
      console.log(`   ✅ Imported successfully\n`)
      successCount++
    }
  }
  
  console.log('═'.repeat(60))
  console.log(`✅ Imported: ${successCount}`)
  console.log(`⏭️  Skipped: ${skipCount}`)
  console.log(`📊 Total: ${historicalPosts.length}`)
  console.log('═'.repeat(60))
  console.log('\n🎉 Visit https://www.dollarebooks.app/updates to see your posts!')
}

importPosts()

