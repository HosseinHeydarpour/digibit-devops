#!/usr/bin/env bash
# Set StoreSettings.StorePhone for one database after validating the mobile format.
# Idempotent: rerunning with the same number changes no row.
# Usage: set-store-phone.sh <db> <phone> [--apply]   (dry-run unless --apply)
set -euo pipefail

db="${1:?database name required}"
phone="${2:?phone required}"
apply="${3:-}"

[[ "$db" =~ ^[a-z0-9_]+$ ]] || { echo "bad database name: $db"; exit 1; }
[[ "$phone" =~ ^09[0-9]{9}$ ]] || { echo "phone must be 11 digits starting with 09"; exit 1; }

current=$(runuser -u postgres -- psql -d "$db" -tAc 'SELECT "StorePhone" FROM "StoreSettings" LIMIT 1')
[ -n "$current" ] || { echo "$db: no StoreSettings row"; exit 1; }

if [ "$apply" = "--apply" ]; then
  runuser -u postgres -- psql -d "$db" -q -v ON_ERROR_STOP=1 \
    -c "UPDATE \"StoreSettings\" SET \"StorePhone\" = '$phone' WHERE \"StorePhone\" IS DISTINCT FROM '$phone'"
fi

after=$(runuser -u postgres -- psql -d "$db" -tAc 'SELECT "StorePhone" FROM "StoreSettings" LIMIT 1')
echo "$db: $current -> $after"
