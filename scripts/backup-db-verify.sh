#!/usr/bin/env bash
# Dump one database, verify the archive, restore it into a throwaway database and
# drop that database again. Usage: backup-db-verify.sh <database> <backup-name>
set -euo pipefail

db=${1:?usage: backup-db-verify.sh <database> <backup-name>}
name=${2:?usage: backup-db-verify.sh <database> <backup-name>}

case "$name" in
  ""|*/*) echo "bad backup name: $name"; exit 1 ;;
esac

dir=/srv/digibit/backups/db
file="$dir/$name.sql.gz"
check="restore_check_$$"

install -d -m 0700 "$dir"
runuser -u postgres -- pg_dump -d "$db" | gzip > "$file.tmp"
mv "$file.tmp" "$file"
chmod 0600 "$file"
gzip -t "$file"

cleanup() {
  runuser -u postgres -- dropdb --if-exists "$check" >/dev/null 2>&1 || true
}
trap cleanup EXIT

runuser -u postgres -- createdb "$check"
gzip -dc "$file" | runuser -u postgres -- psql -v ON_ERROR_STOP=1 -q -d "$check"
tables=$(runuser -u postgres -- psql -tA -d "$check" -c \
  "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'")
users=$(runuser -u postgres -- psql -tA -d "$check" -c 'SELECT count(*) FROM "Users"')
size=$(stat -c%s "$file")
echo "backup=$file size=$size tables=$tables users=$users"
