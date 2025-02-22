# Use Node.js LTS (Long Term Support) version
FROM node:20-alpine

# Install required dependencies including OpenSSL
RUN apk add --no-cache \
    openssl \
    openssl-dev \
    libc6-compat \
    libssl3

# Install pnpm using npm
RUN npm install -g pnpm@latest

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install

# Copy the rest of the application
COPY . .

# Update Prisma schema with correct binary target and generate client
RUN sed -i 's/provider = "prisma-client-js"/provider = "prisma-client-js"\n  binaryTargets = ["native", "linux-musl-openssl-3.0.x"]/' prisma/schema.prisma \
    && pnpm prisma generate

# Expose the port the app runs on
EXPOSE 3000

# Start the application
CMD pnpm prisma migrate deploy && pnpm dev
