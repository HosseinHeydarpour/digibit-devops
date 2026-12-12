#!/usr/bin/env bash
# Monthly proof that the latest dump actually restores: load it into a scratch
# database, count what arrived, drop it, and record the result.
set -euo pipefail

log=/srv/digibit/backups/restore-test.md
dump=$(ls -1t /srv/digibit/backups/db/*.sql.gz 2>/dev/null | head -1 || true)
[ -n "$dump" ] || { echo "no dump found"; exit 1; }

db=digibit_restore_test
start=$(date +%s)

sudo -u postgres psql -qc "DROP DATABASE IF EXISTS $db" >/dev/null
sudo -u postgres createdb "$db"
gunzip -c "$dump" | sudo -u postgres psql -q -v ON_ERROR_STOP=1 -d "$db" >/dev/null

tables=$(sudo -u postgres psql -d "$db" -tAc "select count(*) from information_schema.tables where table_schema='public'")
users=$(sudo -u postgres psql -d "$db" -tAc 'select count(*) from "Users"')

sudo -u postgres psql -qc "DROP DATABASE $db" >/dev/null
secs=$(( $(date +%s) - start ))

printf '%s restored `%s` in %ss (tables=%s users=%s)\n' "$(date -Is)" "$(basename "$dump")" "$secs" "$tables" "$users" >> "$log"
echo "restore ok: ${secs}s tables=$tables users=$users"
