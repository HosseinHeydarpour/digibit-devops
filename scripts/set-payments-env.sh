#!/usr/bin/env bash
# Point an environment's payment config at the live ZarinPal gateway.
# Usage: set-payments-env.sh staging|production
set -euo pipefail

env=${1:?usage: set-payments-env.sh staging|production}
case "$env" in
  staging)
    file=/srv/digibit/staging/api.env
    base=https://staging.digibitshop.ir
    ;;
  production)
    file=/srv/digibit/api/.env
    base=https://digibitshop.ir
    ;;
  *)
    echo "unknown env: $env" >&2
    exit 2
    ;;
esac

[ -f "$file" ] || { echo "missing $file" >&2; exit 1; }

backup="$file.pre-payments.bak"
[ -e "$backup" ] || cp -a "$file" "$backup"

tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
grep -v -E '^Payments__(PublicBaseUrl|SimulatorEnabled)=' "$file" > "$tmp"
printf 'Payments__PublicBaseUrl=%s\n' "$base" >> "$tmp"
printf 'Payments__SimulatorEnabled=false\n' >> "$tmp"
cat "$tmp" > "$file"

echo "$env payments env set: PublicBaseUrl=$base SimulatorEnabled=false ($file)"
