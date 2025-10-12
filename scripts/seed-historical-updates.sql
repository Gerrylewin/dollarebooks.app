-- Seed historical updates from beehiiv newsletter
-- Run this after creating the updates_posts table

-- Insert historical posts from beehiiv
INSERT INTO updates_posts (
  title,
  subtitle,
  content,
  excerpt,
  slug,
  cover_image_url,
  published_at,
  source,
  external_url,
  category,
  tags,
  status
) VALUES
(
  'Launch Day',
  'It''s not usually on the same day you build it, except w/ Lovable.',
  '<p>It''s not usually on the same day you build it, except w/ Lovable.</p><p>We''re excited to announce the official launch of Million Dollar eBooks! This platform represents a new way for authors and readers to connect directly, with fair compensation and instant payments powered by blockchain technology.</p>',
  'It''s not usually on the same day you build it, except w/ Lovable.',
  'launch-day',
  '/placeholder.jpg',
  '2025-06-02 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/launch-day',
  'Product update',
  ARRAY['Product update', 'vibe coding'],
  'published'
),
(
  'Million Dollar eBooks: Exciting New Features & Smoother Experiences Await!🚀',
  'Permanent message deletion, smarter onboarding, and more in our latest updates!',
  '<p>We''ve been working hard to improve your experience on Million Dollar eBooks. This update brings several key improvements:</p><ul><li><strong>Permanent Message Deletion:</strong> You now have full control over your chat messages</li><li><strong>Smarter Onboarding:</strong> New users get a better introduction to the platform</li><li><strong>Performance Improvements:</strong> Faster loading times across the board</li></ul>',
  'Permanent message deletion, smarter onboarding, and more in our latest updates!',
  'exciting-new-features-june-2025',
  '/placeholder.jpg',
  '2025-06-05 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/million-dollar-ebooks-exciting-new-features-smoother-experiences-await',
  'Product update',
  ARRAY['Product update', 'vibe coding'],
  'published'
),
(
  'Unlock a Smoother, Smarter Book Management Experience with v2.1.3!',
  'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
  '<p>Version 2.1.3 is here with major improvements to book management:</p><ul><li>Seamless book updates and editing</li><li>Crystal-clear feedback on all actions</li><li>Improved upload process</li><li>Better error handling</li></ul><p>This update focuses on making the platform more intuitive and responsive for authors.</p>',
  'Feel the thrill of seamless updates, crystal-clear feedback, and a platform that works for you.',
  'v2-1-3-book-management',
  '/placeholder.jpg',
  '2025-06-08 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/unlock-a-smoother-smarter-book-management-experience-with-v2-1-3',
  'For Readers',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'Dollarebooks.app Just Got Better: New Features, Stronger Privacy, and a Smoother Experience!',
  'I''ve been listening to your feedback, and this release is all about connection, privacy, and performance. Here''s the story behind the update:',
  '<p>This release brings together three key pillars:</p><h3>Enhanced Privacy</h3><p>Your data security is our priority. We''ve implemented additional encryption and privacy controls.</p><h3>Better Performance</h3><p>40-60% faster loading times across the platform. Pages load instantly, even on slower connections.</p><h3>Improved Connections</h3><p>New chat features make it easier to connect with other readers and authors.</p>',
  'I''ve been listening to your feedback, and this release is all about connection, privacy, and performance.',
  'new-features-privacy-june-2025',
  '/placeholder.jpg',
  '2025-06-10 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/dollarebooks-app-just-got-better-new-features-stronger-privacy-and-a-smoother-experience',
  'For Readers',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'A Quiet Revolution for Creators',
  'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
  '<p>Traditional publishing takes 70% or more of every sale. That changes today.</p><p>With Million Dollar eBooks, creators receive 90% of every sale, paid instantly via blockchain. No intermediaries, no waiting weeks for royalties, no complex contracts.</p><p>This is more than a platform—it''s a movement toward fair compensation for creative work.</p>',
  'A simpler, fairer, smarter way to get paid—and create—with nothing in your way.',
  'quiet-revolution-for-creators',
  '/placeholder.jpg',
  '2025-06-13 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/a-quiet-revolution-for-creators',
  'For Authors',
  ARRAY['For Authors', 'Product update'],
  'published'
),
(
  'Development Update',
  'Slowing down production, looking for help building, any other news.',
  '<p>A transparent update on where we are and where we''re going:</p><h3>Current Status</h3><p>We''re taking a more measured approach to development to ensure quality over speed.</p><h3>Looking for Contributors</h3><p>If you''re a developer interested in the future of digital publishing, we''d love to hear from you.</p><h3>What''s Next</h3><p>Focus on stability, user feedback, and building features that truly matter to our community.</p>',
  'Slowing down production, looking for help building, any other news.',
  'development-update-june-2025',
  '/placeholder.jpg',
  '2025-06-22 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/development-update-june-2025',
  'Product update',
  ARRAY['For Readers', 'Product update'],
  'published'
),
(
  'The Reading Revolution: Your Next Chapter Awaits',
  'Something extraordinary is happening in the world of digital publishing. And you''re about to be part of it.',
  '<h2>The Future of Reading Is Here</h2><p>Imagine opening a book that not only captivates your mind but also transforms the life of the person who wrote it. Every page you turn, every story you devour, every moment you spend lost in someone else''s world—now it all means something deeper.</p><p>That future isn''t coming. It''s here.</p><h2>What Your Brain Craves: The Perfect Reading Experience</h2><p>Your mind processes information in patterns. It seeks rhythm, flow, and seamless transitions. That''s exactly what our new Intelligent Pagination Engine delivers.</p><p>Every page now contains precisely 250 words—the sweet spot your brain naturally gravitates toward.</p><h2>Why This Matters</h2><p>When you buy a book on traditional platforms, only 70% of your dollar reaches the creator. But every time you read on dollarebooks.app, 90% flows directly to the author.</p>',
  'Something extraordinary is happening in the world of digital publishing. And you''re about to be part of it.',
  'reading-revolution-july-2025',
  '/placeholder.jpg',
  '2025-07-15 00:00:00',
  'beehiiv',
  'https://mail.dollarebooks.app/p/the-reading-revolution-your-next-chapter-awaits',
  'For Readers',
  ARRAY['For Readers'],
  'published'
);

