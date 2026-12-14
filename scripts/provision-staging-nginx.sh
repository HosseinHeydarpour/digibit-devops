#!/usr/bin/env bash
# nginx vhost for staging.digibitshop.ir. No HTTP Basic auth: staging is public and
# protected by the app's own login, rate limits and noindex headers.
# Certbot adds the TLS listener to this file after the first provisioning.
set -euo pipefail

cat > /etc/nginx/sites-available/digibit-staging.conf <<'EOF'
# staging.digibitshop.ir — عمومی، بدون Basic Auth
server {
    listen 80;
    listen [::]:80;
    server_name staging.digibitshop.ir;

    client_max_body_size 20m;

    access_log /var/log/nginx/digibit-staging.access.log;
    error_log  /var/log/nginx/digibit-staging.error.log;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
        default_type text/plain;
    }

    location / {
        proxy_pass http://127.0.0.1:8081;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        proxy_connect_timeout 5s;
    }
}
EOF

ln -sfn /etc/nginx/sites-available/digibit-staging.conf /etc/nginx/sites-enabled/digibit-staging.conf
nginx -t
systemctl reload nginx
echo "staging vhost enabled"
