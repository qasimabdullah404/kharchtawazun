#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mkdir -p backups

file="backups/$(date +%F).gz"
docker compose exec -T mongo sh -c \
  'mongodump -u root -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --archive --gzip' \
  > "$file.tmp"
mv "$file.tmp" "$file"   # only keep the file if the dump succeeded

find backups -name '*.gz' -mtime +14 -delete
echo "Backup saved: $file"
