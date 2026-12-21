#!/usr/bin/env bash
# Repair an existing blue/green install so each web slot calls its own loopback API
# and each process has its own log path. Idempotent; keeps a one-time backup.
set -euo pipefail

root=/srv/digibit/api

for pair in blue:8080:web-blue green:8082:web-green; do
  IFS=: read -r slot port name <<< "$pair"
  file="$root/web-${slot}.env"
  [ -f "$file" ] || { echo "missing $file" >&2; exit 1; }
  backup="$file.pre-loopback.bak"
  [ -e "$backup" ] || cp -a "$file" "$backup"
  if grep -q '^Storefront__ApiBaseUrl=' "$file"; then
    sed -i "s|^Storefront__ApiBaseUrl=.*|Storefront__ApiBaseUrl=http://127.0.0.1:${port}|" "$file"
  else
    printf 'Storefront__ApiBaseUrl=http://127.0.0.1:%s\n' "$port" >> "$file"
  fi
  log="/srv/digibit/data/logs/digibit-${name}-.log"
  if grep -q '^Logging__File__Path=' "$file"; then
    sed -i "s|^Logging__File__Path=.*|Logging__File__Path=${log}|" "$file"
  else
    printf 'Logging__File__Path=%s\n' "$log" >> "$file"
  fi
  echo "$slot Storefront__ApiBaseUrl=http://127.0.0.1:$port Logging__File__Path=$log"
done

file="$root/worker.env"
if [ -f "$file" ]; then
  log="/srv/digibit/data/logs/digibit-worker-.log"
  if grep -q '^Logging__File__Path=' "$file"; then
    sed -i "s|^Logging__File__Path=.*|Logging__File__Path=${log}|" "$file"
  else
    printf 'Logging__File__Path=%s\n' "$log" >> "$file"
  fi
  echo "worker Logging__File__Path=$log"
fi
