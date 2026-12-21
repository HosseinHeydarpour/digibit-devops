#!/usr/bin/env bash
# Serilog rolls daily and by size; this prunes date-named files older than
# seven days so they do not accumulate. Idempotent.
set -euo pipefail

for dir in /srv/digibit/data/logs /srv/digibit/staging/data/logs; do
  [ -d "$dir" ] || continue
  find "$dir" -maxdepth 1 -type f -name 'digibit-*.log*' -mtime +7 -print -delete
done
