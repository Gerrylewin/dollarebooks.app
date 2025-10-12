# DollareBooks.app

> **One book. That's all it takes.**

A decentralized publishing platform that puts the power of book creation and distribution directly into the hands of creators. No gatekeepers. No traditional publishers taking 85% of your revenue. Just you, your story, and a global marketplace.

## The Vision

For decades, the publishing industry has been controlled by a handful of companies that decide which stories get told and which creators get to succeed. The average author earns less than $10,000 per year, while publishers pocket the majority of profits.

We're changing that.

DollareBooks combines AI-assisted creation tools with blockchain technology to create a truly decentralized publishing ecosystem where:

- **Authors retain 100% ownership** of their intellectual property
- **Revenue flows directly to creators** through transparent, on-chain payments
- **Quality content rises naturally** through community engagement, not corporate gatekeeping
- **Anyone can publish** without needing connections, agents, or advance capital

This isn't about replacing human creativity—it's about removing the barriers that prevent great stories from reaching readers.

## Why It Matters

The math is simple: in traditional publishing, selling 10,000 copies of a $10 book might net you $10,000 after the publisher takes their cut. On DollareBooks, that same success means **$100,000** in your pocket.

**One successful book can change your life.**

Not just for bestselling authors, but for educators, hobbyists, domain experts, and storytellers who were previously locked out of the industry. We're building the infrastructure for a new generation of independent creators to build real wealth from their knowledge and creativity.

## How It Works

### For Authors
1. **Create**: Use AI-assisted tools to help draft, edit, and format your book
2. **Publish**: Deploy your book to our decentralized marketplace with one click
3. **Earn**: Receive payments directly to your wallet with complete transparency

### For Readers
1. **Discover**: Browse a curated marketplace of books from independent creators
2. **Purchase**: Buy books using credits or cryptocurrency
3. **Own**: Your purchases are yours forever, with true digital ownership

## Technology

Built on a modern, decentralized stack:

- **Next.js 14** with App Router for a blazingly fast web experience
- **Supabase** for real-time database and authentication
- **Thirdweb** for Web3 integration and on-chain payments
- **AI Generation Tools** for assisted content creation
- **TypeScript** throughout for type safety and developer experience

## Features

- 📚 **AI-Assisted Book Generation** - Tools to help you create professional content
- 🛍️ **Decentralized Marketplace** - Buy and sell books without intermediaries
- 💰 **Direct Creator Payments** - Transparent, on-chain revenue distribution
- 💬 **Community Chat** - Connect with readers and other authors
- 📊 **Analytics Dashboard** - Track your success in real-time
- 🔔 **Smart Notifications** - Stay updated on purchases and engagement
- 🎨 **Author & Reader Profiles** - Build your presence and library

## Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- A Supabase account
- A Thirdweb account

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dollarebooks.app.git

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Run database migrations
# See scripts/ directory for SQL setup files

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to see the app in action.

### Environment Setup

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_THIRDWEB_CLIENT_ID=your_thirdweb_client_id
# Add other required environment variables
```

## Project Structure

```
dollarebooks.app/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication flows
│   ├── dashboard/         # Author dashboard
│   ├── marketplace/       # Book marketplace
│   └── library/           # Reader library
├── components/            # Reusable UI components
├── lib/                   # Core utilities and configurations
│   ├── supabase/         # Database client
│   ├── thirdweb.ts       # Web3 configuration
│   └── types.ts          # TypeScript definitions
└── scripts/              # Database migrations
```

## Contributing

We're building this in public and welcome contributions from developers who share our vision of democratizing publishing.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

- [ ] Advanced AI editing and formatting tools
- [ ] Multi-language support
- [ ] Audiobook generation
- [ ] Author collaboration features
- [ ] Reader reviews and ratings
- [ ] Mobile apps (iOS/Android)
- [ ] Print-on-demand integration
- [ ] NFT-based limited editions

## License

[Add your license here]

## Contact

- Website: [dollarebooks.app](https://dollarebooks.app)
- Twitter/X: [@dollarebooks](https://twitter.com/dollarebooks)

---

**Built by creators, for creators.** 

*One book is all it takes to change your life. What's your story?*
