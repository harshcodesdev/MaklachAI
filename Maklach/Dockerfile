FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl poppler-utils ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@9.15.5
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Public billing IDs are optional build-time values, never secrets.
ARG NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID
ARG NEXT_PUBLIC_STRIPE_PRO_PRICE_ID
ARG NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID
RUN pnpm build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "docker-entrypoint.sh", "pnpm", "start"]
