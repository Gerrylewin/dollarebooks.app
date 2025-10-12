# Updates Section Implementation Guide

## Overview

The Updates section has been successfully implemented with beehiiv newsletter integration. This guide will help you complete the setup and start using the feature.

## What Was Implemented

### ✅ Database Schema
- Created `updates_posts` table for storing updates/news posts
- Added newsletter subscription fields to `profiles` table
- Set up Row Level Security (RLS) policies
- Created indexes for performance

### ✅ Beehiiv Integration
- Created `BeehiivService` for API interactions
- Automatic newsletter subscription on user signup
- Newsletter signup component for historical posts (engagement-based)
- Email delivery system for new updates

### ✅ User-Facing Pages
- `/updates` - Main updates listing page
- `/updates/[slug]` - Individual update page with smart newsletter signup
- Navigation integration (visible to all users)

### ✅ Admin Interface
- `/dashboard/updates` - Manage all updates
- `/dashboard/updates/create` - Create new updates with email sending

### ✅ Smart Features
- Engagement tracking (70% scroll depth OR 45 seconds reading)
- Newsletter signup only shows for:
  - Historical beehiiv posts
  - Anonymous (non-logged-in) users
  - Users who meet engagement threshold
- Automatic subscription for all new signups

## Setup Steps

### 1. Run Database Migrations

Execute the following SQL scripts in your Supabase SQL editor in order:

```bash
1. scripts/011_create_updates_posts.sql
2. scripts/011_updates_posts_policies.sql
3. scripts/012_add_newsletter_to_profiles.sql
4. scripts/seed-historical-updates.sql (optional - imports your existing newsletter posts)
```

### 2. Configure Environment Variables

Add these to your `.env.local` file:

```env
BEEHIIV_API_KEY=your_api_key_here
BEEHIIV_PUBLICATION_ID=your_publication_id_here
```

**To get your beehiiv credentials:**
1. Log into beehiiv dashboard
2. Go to Settings → Integrations → API
3. Create a new API key
4. Copy your Publication ID from the URL or settings

### 3. Test the Integration

1. **Test Newsletter Signup (for historical posts):**
   - Visit `/updates` while NOT logged in
   - Click on a historical post (marked with "📰 Newsletter Archive")
   - Scroll 70% down OR read for 45 seconds
   - Newsletter signup should appear

2. **Test Auto-Subscription:**
   - Create a new account
   - Check beehiiv dashboard - user should be automatically added
   - Check profile in Supabase - `newsletter_subscribed` should be `true`

3. **Test Admin Features:**
   - Log in as admin
   - Visit `/dashboard/updates`
   - Create a new update
   - Publish with "Send email" checked
   - Verify email is sent to all subscribers via beehiiv

## How It Works

### Newsletter Signup Flow (Historical Posts)

```
User visits historical post → 
Reads content → 
Meets engagement threshold (70% scroll OR 45s) → 
Signup appears (if not logged in) → 
User subscribes via beehiiv → 
localStorage updated to prevent re-showing
```

### New Update Publishing Flow

```
Admin creates update → 
Writes content → 
Clicks "Publish & Send Email" → 
Post saved to database → 
beehiiv API called to create campaign → 
Email sent to ALL subscribed users → 
Post appears on /updates
```

### User Signup Flow

```
User signs up → 
Account created in Supabase → 
subscribeToNewsletter() called → 
beehiiv API adds subscriber → 
profile.newsletter_subscribed = true → 
User receives future updates automatically
```

## Key Files Created

### Backend
- `lib/beehiiv.ts` - Beehiiv API service
- `lib/types.ts` - Added UpdatePost interface
- `lib/env.ts` - Added beehiiv environment variables
- `app/auth/actions.ts` - Added auto-subscription on signup

### API Routes
- `app/api/newsletter/subscribe-user/route.ts` - Subscribe users to newsletter
- `app/api/updates/route.ts` - Get/Create updates
- `app/api/updates/[slug]/route.ts` - Get single update
- `app/api/updates/publish/route.ts` - Publish and send email

### Frontend Pages
- `app/updates/page.tsx` - Updates listing
- `app/updates/[slug]/page.tsx` - Individual update
- `app/dashboard/updates/page.tsx` - Admin management
- `app/dashboard/updates/create/page.tsx` - Create update

### Components & Hooks
- `components/updates-newsletter-signup.tsx` - Smart signup component
- `hooks/use-reading-engagement.ts` - Engagement tracking
- `components/navigation.tsx` - Updated with Updates link

### Database Scripts
- `scripts/011_create_updates_posts.sql` - Table creation
- `scripts/011_updates_posts_policies.sql` - RLS policies
- `scripts/012_add_newsletter_to_profiles.sql` - Profile updates
- `scripts/seed-historical-updates.sql` - Historical data import

## Usage Guide

### For Admins

**Creating a New Update:**
1. Navigate to `/dashboard/updates`
2. Click "New Update"
3. Fill in:
   - Title (required)
   - Subtitle (optional - shows in listings)
   - Excerpt (optional - preview text)
   - Content (required - use HTML)
   - Category
   - Tags
4. Check "Send email to all users" if you want to notify everyone
5. Click "Save as Draft" or "Publish & Send Email"

**Managing Updates:**
- View all updates in `/dashboard/updates`
- See status (draft/published), view count, email status
- Edit or delete existing updates

### For Users

**Reading Updates:**
- Visit `/updates` from the navigation
- Browse all platform updates
- Historical posts show "📰 Newsletter Archive" badge
- New posts show "🆕 Latest Update" badge

**Newsletter Signup (for anonymous users):**
- Read a historical post thoroughly
- Signup will appear when engaged
- Subscribe to receive future updates

**For Registered Users:**
- Already subscribed automatically
- Receive all new updates via email
- No additional signup needed

## Beehiiv Integration Details

### What's Managed in Beehiiv:
- ✅ Email delivery infrastructure
- ✅ Subscriber management
- ✅ Email templates and design
- ✅ Bounce/spam handling
- ✅ Unsubscribe management
- ✅ Analytics and open rates

### What's on Your Platform:
- ✅ Content creation and editing
- ✅ Post listing and display
- ✅ SEO optimization
- ✅ User engagement tracking
- ✅ Reading analytics
- ✅ Branded experience

## Customization Options

### Engagement Thresholds
Edit `components/updates-newsletter-signup.tsx`:
```typescript
const { shouldShowSignup } = useReadingEngagement({
  scrollThreshold: 70,    // Change to 50, 80, etc.
  timeThreshold: 45,      // Change to 30, 60, etc.
  enabled: post.source === "beehiiv" && !isLoggedIn,
})
```

### Newsletter Signup Appearance
Edit `components/updates-newsletter-signup.tsx` to change:
- Position (currently bottom-right)
- Design/styling
- Message text
- Timing/animation

### Categories and Tags
Edit `app/dashboard/updates/create/page.tsx`:
```typescript
const CATEGORIES = [
  "Product update",
  "For Readers",
  "For Authors",
  "Development",
  // Add your custom categories
]
```

## Troubleshooting

### Newsletter Signup Not Appearing
- Check: User is NOT logged in
- Check: Post source is "beehiiv"
- Check: User has scrolled 70% OR been reading 45s
- Check: localStorage not showing dismissed/subscribed

### Email Not Sending
- Check: beehiiv API credentials are correct
- Check: User has `newsletter_subscribed = true`
- Check: API logs for errors
- Check: beehiiv dashboard for campaign status

### Auto-Subscription on Signup Not Working
- Check: beehiiv API credentials
- Check: `app/auth/actions.ts` has subscribeToNewsletter call
- Check: Network tab for API calls
- Check: Supabase logs for errors

## Next Steps

1. **Add your beehiiv credentials** to environment variables
2. **Run database migrations** in Supabase
3. **Import historical posts** (optional)
4. **Test the signup flow** with a new account
5. **Create your first update** as admin
6. **Customize styling** to match your brand
7. **Monitor engagement** and adjust thresholds

## Security Notes

- ✅ Admin routes protected by RLS policies
- ✅ Only admins can create/edit updates
- ✅ API keys stored securely in server environment
- ✅ Newsletter signup includes CSRF protection
- ✅ User emails never exposed publicly

## Performance Considerations

- Historical posts cached in database
- View counts tracked efficiently
- Indexes on commonly queried fields
- Lazy loading of images
- Optimized queries with proper SELECT statements

## Support

If you encounter issues:
1. Check browser console for errors
2. Check Supabase logs for database errors
3. Check beehiiv dashboard for email delivery
4. Verify environment variables are set
5. Ensure database migrations completed successfully

---

**Congratulations!** Your Updates section with beehiiv integration is ready to use. 🎉

