#!/usr/bin/env bash
# Daily private chat attachment backup with 7-day retention.
# Installed as /usr/local/sbin/digibit-backup-chat.sh.
set -euo pipefail

src=/srv/digibit/data/chat-uploads
dir=/srv/digibit/backups/chat
file="$dir/$(date +%F).tar.gz"

install -d -m 0700 "$dir"
if [ ! -d "$src" ]; then
  echo "chat uploads directory missing: $src" >&2
  exit 1
fi
tar -czf "$file.tmp" -C "$(dirname "$src")" "$(basename "$src")"
mv "$file.tmp" "$file"
chmod 0600 "$file"
find "$dir" -maxdepth 1 -name '*.tar.gz' -mtime +7 -delete
echo "$(date -Is) chat backup ok: $file $(stat -c%s "$file") bytes"
