#!/usr/bin/env bash
# Issue the certificate for both domains and switch nginx to HTTPS.
# Run only after the DNS records point at this server.
# Certbot rewrites the site configs; copy them back into DevOps/nginx and commit.
set -euo pipefail

email=${1:?usage: enable-tls.sh <email>}

certbot --nginx \
  -d digibitshop.ir -d www.digibitshop.ir -d admin.digibitshop.ir \
  --redirect --agree-tos --non-interactive -m "$email"

ufw allow 443/tcp >/dev/null
nginx -t
systemctl reload nginx
systemctl list-timers certbot.timer --no-pager | head -3

curl -fsS -o /dev/null "https://digibitshop.ir/health/live" && echo "tls ok"
