# AI Assistant Platform

A modern web application for creating and managing AI assistants with voice call capabilities, built with Next.js, Prisma, and various AI services.

## Prerequisites

- Node.js (v18 or higher)
- pnpm (v8 or higher)
- PostgreSQL
- Stripe CLI (for webhook testing)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd Maklach
pnpm install
```

### 2. Environment Setup

1. Copy the `.env.example` file to create a new `.env` file:
```bash
cp .env.example .env
```

2. Update the following variables in your `.env` file:

```env
# Database - Use local PostgreSQL or your preferred database URL
DATABASE_URL="postgresql://postgres:mysecretpassword@localhost:5432/postgres"

# Auth - Generate random strings for these
AUTH_SECRET=randomstring
NEXTAUTH_SECRET="your-random-secret"
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (See Google OAuth Setup section below)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret

# Ultravox API (See Ultravox Setup section below)
ULTRAVOX_API_KEY='your-ultravox-api-key'

# Stripe Configuration (See Stripe Setup section below)
STRIPE_SECRET_KEY='sk_test_your_key'
STRIPE_WEBHOOK_SECRET='whsec_your_webhook_secret'

# Stripe Product Price IDs
NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID='price_xxx'
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID='price_xxx'
NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID='price_xxx'

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Service Setup

#### Database Setup
```bash
# Start PostgreSQL (if using Docker)
docker run --name postgres -e POSTGRES_PASSWORD=mysecretpassword -p 5432:5432 -d postgres

# Initialize Prisma
pnpm prisma generate
pnpm prisma db push
```

#### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable OAuth 2.0 and configure credentials
4. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy the generated Client ID and Secret to your `.env` file:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-your-secret
   ```

#### Ultravox Setup
1. Sign up at [Ultravox.ai](https://ultravox.ai)
2. Get your API key from the dashboard
3. Add to `.env`:
   ```env
   ULTRAVOX_API_KEY='your-ultravox-api-key'
   ```

#### Stripe Setup
1. Create a [Stripe account](https://stripe.com)
2. Get your API keys from the dashboard
3. Create three products with pricing:
   - Starter Plan
   - Pro Plan
   - Enterprise Plan
4. Copy the price IDs to your `.env`:
   ```env
   NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID='price_xxx'
   NEXT_PUBLIC_STRIPE_PRO_PRICE_ID='price_xxx'
   NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID='price_xxx'
   ```
5. Install Stripe CLI for webhook testing:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

### 4. Running the Application

```bash
# Development
pnpm dev

# Production build
pnpm build
pnpm start
```

## Features

- 🤖 AI Assistant Creation and Management
- 🗣️ Voice Call Integration with Ultravox
- 💬 Real-time Chat Interface
- 💳 Payment Processing with Stripe
- 🔐 Google OAuth Authentication
- 📊 Usage Analytics and Tracking

## Project Structure

```
Maklach/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   ├── lib/             # Utility functions
│   └── styles/          # Global styles
├── prisma/              # Database schema
├── public/             # Static assets
└── package.json        # Dependencies
```

## Environment Variables Guide

### Required Variables
All required variables are listed in `.env.example`. Make sure to:
1. Copy `.env.example` to `.env`
2. Replace all placeholder values with your actual credentials
3. Never commit your actual `.env` file to version control

### Development vs Production
- For development: Use `http://localhost:3000` as your `NEXT_PUBLIC_APP_URL`
- For production: Update `NEXT_PUBLIC_APP_URL` to your actual domain

## Troubleshooting

### Common Issues

1. **Database Connection**
   ```bash
   # Test database connection
   pnpm prisma db pull
   ```

2. **Stripe Webhook**
   ```bash
   # Start webhook listener
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

3. **Environment Variables**
   ```bash
   # Verify env variables are loaded
   pnpm env-check
   ```

## License

MIT License
