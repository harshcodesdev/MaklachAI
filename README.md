# MaklachAI

A modern web application for creating and managing AI assistants with voice call capabilities, built with Next.js, Prisma, and various AI services.

## Prerequisites

- Node.js (v18 or higher)
- pnpm (v8 or higher)
- PostgreSQL
- Stripe CLI (for webhook testing)
- Docker and Docker Compose (for containerized setup)

## Setup Instructions

### Option 1: Local Development

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd MaklachAI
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

### Option 2: Docker Development

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd MaklachAI
```

#### 2. Environment Setup
Create a `.env` file with your environment variables:

```env
# Database
DATABASE_URL=postgresql://postgres:mysecretpassword@db:5432/postgres

# Auth
AUTH_SECRET=your_auth_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID=your_stripe_starter_price_id
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID=your_stripe_pro_price_id
NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID=your_stripe_enterprise_price_id

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Ultravox
ULTRAVOX_API_KEY=your_ultravox_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### 3. Start with Docker Compose
```bash
# Build and start the containers
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The application will be available at:
- Web App: http://localhost:3000
- Database: localhost:5432

#### 4. Docker Commands
```bash
# View logs
docker-compose logs

# Stop containers
docker-compose down

# Remove containers and volumes
docker-compose down -v
```

## Features

[Your existing features section remains unchanged...]

## Project Structure

```
MaklachAI/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   ├── lib/             # Utility functions
│   └── styles/          # Global styles
├── prisma/              # Database schema
├── public/             # Static assets
├── Dockerfile          # Docker configuration
├── docker-compose.yml  # Docker Compose configuration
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

### Docker Environment
When using Docker:
- Database URL should point to the Docker service: `postgresql://postgres:mysecretpassword@db:5432/postgres`
- All services are automatically configured to work together
- Environment variables are passed through docker-compose.yml

## Troubleshooting

### Docker Issues
1. **Database Connection Issues**
   - Check if the database container is running: `docker-compose ps`
   - Verify DATABASE_URL in environment variables
   - Wait a few seconds after container startup for database to be ready

2. **Port Conflicts**
   - If port 3000 is in use, modify the port mapping in docker-compose.yml
   - If port 5432 is in use, modify the database port mapping

3. **Container Errors**
   - Check container logs: `docker-compose logs`
   - Rebuild containers: `docker-compose up --build`
   - Remove volumes and rebuild: `docker-compose down -v && docker-compose up --build`

[Rest of your existing troubleshooting section...]
```

This updated README:
1. Adds Docker as an alternative setup option
2. Maintains your existing structure and information
3. Includes Docker-specific troubleshooting
4. Updates the project structure to include Docker files
5. Adds Docker-specific environment variable guidance
