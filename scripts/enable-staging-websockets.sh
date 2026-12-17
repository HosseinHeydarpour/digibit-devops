#!/usr/bin/env bash
set -euo pipefail
stamp=$(date +%Y%m%d-%H%M%S)
mkdir -p /etc/nginx/snippets
cp /etc/nginx/sites-enabled/digibit-staging.conf "/root/digibit-staging.conf.bak-$stamp"
cp /etc/nginx/sites-enabled/digibit-admin-staging.conf "/root/digibit-admin-staging.conf.bak-$stamp"

if ! grep -q 'map $http_upgrade $connection_upgrade' /etc/nginx/nginx.conf /etc/nginx/conf.d/*.conf 2>/dev/null; then
cat > /etc/nginx/conf.d/digibit-websocket.conf <<'EOF'
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}
EOF
fi

cat > /etc/nginx/snippets/digibit-staging-hubs.conf <<'EOF'
location /hubs/ {
    proxy_pass http://127.0.0.1:8081;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}
location /api/v1/hubs/ {
    proxy_pass http://127.0.0.1:8081;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}
EOF

if ! grep -q 'digibit-staging-hubs.conf' /etc/nginx/sites-enabled/digibit-staging.conf; then
  sed -i '0,/    location \/ {/s//    include \/etc\/nginx\/snippets\/digibit-staging-hubs.conf;\n\n    location \/ {/' /etc/nginx/sites-enabled/digibit-staging.conf
fi

if ! grep -q 'digibit-staging-hubs.conf' /etc/nginx/sites-enabled/digibit-admin-staging.conf; then
  sed -i '0,/    location \/api\/ {/s//    include \/etc\/nginx\/snippets\/digibit-staging-hubs.conf;\n\n    location \/api\/ {/' /etc/nginx/sites-enabled/digibit-admin-staging.conf
fi

nginx -t
systemctl reload nginx
echo "websocket snippet applied; backups: $stamp"
grep -n 'digibit-staging-hubs' /etc/nginx/sites-enabled/digibit-staging.conf /etc/nginx/sites-enabled/digibit-admin-staging.conf
