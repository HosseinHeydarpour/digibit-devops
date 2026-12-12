#!/usr/bin/env bash
# Daily database dump with 7-day retention. Installed as /usr/local/sbin/digibit-backup.sh.
set -euo pipefail

dir=/srv/digibit/backups/db
file="$dir/$(date +%F).sql.gz"

install -d -m 0700 "$dir"
runuser -u postgres -- pg_dump -d digibit | gzip > "$file.tmp"
mv "$file.tmp" "$file"
chmod 0600 "$file"
find "$dir" -maxdepth 1 -name '*.sql.gz' -mtime +7 -delete
echo "$(date -Is) backup ok: $file $(stat -c%s "$file") bytes"
