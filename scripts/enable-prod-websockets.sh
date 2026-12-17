#!/usr/bin/env bash
# Add the SignalR WebSocket locations to production nginx. Backs up both configs
# and reloads nginx only after nginx -t passes. Idempotent.
set -euo pipefail

stamp=$(date +%Y%m%d-%H%M%S)
store=/etc/nginx/sites-available/digibit-store.conf
admin=/etc/nginx/sites-available/digibit-admin.conf

cp "$store" "/root/digibit-store.conf.bak-$stamp"
cp "$admin" "/root/digibit-admin.conf.bak-$stamp"

if ! grep -q 'map $http_upgrade $connection_upgrade' /etc/nginx/nginx.conf /etc/nginx/conf.d/*.conf 2>/dev/null; then
cat > /etc/nginx/conf.d/digibit-websocket.conf <<'EOF'
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}
EOF
fi

cat > /etc/nginx/snippets/digibit-hubs.conf <<'EOF'
location /hubs/ {
    proxy_pass http://digibit_api;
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
    proxy_pass http://digibit_api;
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

if ! grep -q 'digibit-hubs.conf' "$store"; then
  sed -i '0,/    location \/ {/s//    include \/etc\/nginx\/snippets\/digibit-hubs.conf;\n\n    location \/ {/' "$store"
fi

if ! grep -q 'digibit-hubs.conf' "$admin"; then
  sed -i '0,/    location \/api\/ {/s//    include \/etc\/nginx\/snippets\/digibit-hubs.conf;\n\n    location \/api\/ {/' "$admin"
fi

nginx -t
systemctl reload nginx
echo "production websocket snippet applied; backups: $stamp"
grep -n 'digibit-hubs' "$store" "$admin"
