#!/usr/bin/env bash
# Issue the certificate and switch nginx to HTTPS.
# Run only after the DNS records point at this server.
# Usage: enable-tls.sh <email> [domain ...]   (no domains = both vhosts)
# Certbot rewrites the site configs; copy them back into DevOps/nginx and commit.
set -euo pipefail

email=${1:?usage: enable-tls.sh <email> [domain ...]}
shift
domains=("$@")
if [ ${#domains[@]} -eq 0 ]; then
  domains=(digibitshop.ir www.digibitshop.ir admin.digibitshop.ir)
fi
args=()
for d in "${domains[@]}"; do args+=(-d "$d"); done

certbot --nginx "${args[@]}" \
  --expand --redirect --agree-tos --non-interactive -m "$email"

ufw allow 443/tcp >/dev/null
nginx -t
systemctl reload nginx
systemctl list-timers certbot.timer --no-pager | head -3

for d in "${domains[@]}"; do
  code=$(curl -sS -o /dev/null -w '%{http_code}' "https://$d/health/live" || true)
  echo "https://$d -> $code"
done
