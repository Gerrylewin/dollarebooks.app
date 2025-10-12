# Quick Setup Script for Environment Variables
# Run this with: .\create-env.ps1

Write-Host "🚀 Setting up environment variables..." -ForegroundColor Cyan
Write-Host ""

# Prompt for Supabase URL
Write-Host "Please provide your Supabase Project URL" -ForegroundColor Yellow
Write-Host "(Get it from: Supabase Dashboard → Settings → API → Project URL)" -ForegroundColor Gray
$SUPABASE_URL = Read-Host "Enter Supabase URL"

# Prompt for Supabase Anon Key
Write-Host ""
Write-Host "Please provide your Supabase Anon Key" -ForegroundColor Yellow
Write-Host "(Get it from: Supabase Dashboard → Settings → API → Project API keys → anon public)" -ForegroundColor Gray
$SUPABASE_ANON_KEY = Read-Host "Enter Supabase Anon Key"

# Create .env.local file
$envContent = @"
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY
SUPABASE_DB_PASSWORD=Telomoto1!

# Beehiiv Configuration
BEEHIIV_API_KEY=YLZsVfb1i3BbcDIA1oQUxRPWT3neDLKApWqGiCIfSwvxxhGnEaYhf3GFu3BYIEQg
BEEHIIV_PUBLICATION_ID=pub_c8c5f83b-bffe-41aa-9f30-e76057ac4d10
"@

$envContent | Out-File -FilePath ".env.local" -Encoding utf8

Write-Host ""
Write-Host "✅ .env.local file created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Installing dependencies..." -ForegroundColor Gray
npm install --legacy-peer-deps

Write-Host ""
Write-Host "2. Running database migrations..." -ForegroundColor Gray
npm run migrate

Write-Host ""
Write-Host "🎉 Setup complete! Your Updates section is ready to use." -ForegroundColor Green

