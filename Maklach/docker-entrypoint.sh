#!/bin/sh
set -eu
pnpm prisma migrate deploy
exec "$@"
