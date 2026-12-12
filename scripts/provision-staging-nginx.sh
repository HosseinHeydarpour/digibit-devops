#!/usr/bin/env bash
# nginx vhost for staging.digibitshop.ir with HTTP Basic auth.
# The credentials land in /root/digibit-staging-basic.txt (0600) for the operator.
set -euo pipefail

CRED=/root/digibit-staging-basic.txt
HTPASSWD=/etc/nginx/digibit-staging.htpasswd

if [ ! -f "$HTPASSWD" ]; then
  PASS=$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)
  printf 'digibit:%s\n' "$(openssl passwd -apr1 "$PASS")" > "$HTPASSWD"
  chmod 0640 "$HTPASSWD"
  chown root:www-data "$HTPASSWD"
  printf 'digibit:%s\n' "$PASS" > "$CRED"
  chmod 0600 "$CRED"
  echo "basic auth created (credentials in $CRED)"
else
  echo "basic auth exists, keeping it"
fi

cat > /etc/nginx/sites-available/digibit-staging.conf <<'EOF'
# staging.digibitshop.ir — محافظت‌شده با Basic Auth
server {
    listen 80;
    listen [::]:80;
    server_name staging.digibitshop.ir;

    auth_basic "DigiBit staging";
    auth_basic_user_file /etc/nginx/digibit-staging.htpasswd;

    client_max_body_size 20m;

    access_log /var/log/nginx/digibit-staging.access.log;
    error_log  /var/log/nginx/digibit-staging.error.log;

    location /.well-known/acme-challenge/ {
        auth_basic off;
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
