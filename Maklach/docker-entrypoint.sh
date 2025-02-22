#!/bin/sh

# Wait for database to be ready
echo "Waiting for database to be ready..."
./wait-for-it.sh db:5432 -- echo "Database is ready!"

# Run database migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Start the application
echo "Starting the application..."
exec "$@"