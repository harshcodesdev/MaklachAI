#!/bin/sh
echo "Running database migrations..."
pnpm prisma migrate deploy
echo "Starting the application..."
exec pnpm dev 