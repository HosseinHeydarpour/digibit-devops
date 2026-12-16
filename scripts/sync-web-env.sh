#!/usr/bin/env bash
# Repair an existing blue/green install so each web slot calls its own loopback API.
# Idempotent; keeps a one-time backup beside each env file.
set -euo pipefail

root=/srv/digibit/api

for pair in blue:8080 green:8082; do
  slot=${pair%%:*}
  port=${pair##*:}
  file="$root/web-${slot}.env"
  [ -f "$file" ] || { echo "missing $file" >&2; exit 1; }
  backup="$file.pre-loopback.bak"
  [ -e "$backup" ] || cp -a "$file" "$backup"
  if grep -q '^Storefront__ApiBaseUrl=' "$file"; then
    sed -i "s|^Storefront__ApiBaseUrl=.*|Storefront__ApiBaseUrl=http://127.0.0.1:${port}|" "$file"
  else
    printf 'Storefront__ApiBaseUrl=http://127.0.0.1:%s\n' "$port" >> "$file"
  fi
  echo "$slot Storefront__ApiBaseUrl=http://127.0.0.1:$port"
done
