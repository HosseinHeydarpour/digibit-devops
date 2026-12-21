#!/usr/bin/env bash
# One-time migration to blue-green: two always-on web slots, a single worker,
# and nginx picking the active slot through an upstream file.
# Idempotent.
set -euo pipefail

root=/srv/digibit/api
current=$(readlink -f "$root/current" 2>/dev/null || true)
[ -n "$current" ] || { echo "no current release installed"; exit 1; }

install -d -o root -g root -m 0755 "$root"
install -d -o digibit -g digibit -m 0750 "$root"

# slots start on the release that is already live
for slot in blue green worker; do
  if [ ! -e "$root/current-$slot" ]; then
    ln -sfn "$current" "$root/current-$slot"
    echo "current-$slot -> $current"
  fi
done

write_env() {
  local file=$1 port=$2 workers=$3 web=${4:-0} name=${5:?name required}
  if [ ! -f "$file" ]; then
    cat > "$file" <<EOF
ASPNETCORE_URLS=http://127.0.0.1:${port}
Orders__ExpiryWorkerEnabled=${workers}
Payments__ReconciliationWorkerEnabled=${workers}
Outbox__WorkerEnabled=${workers}
Outbox__CleanupWorkerEnabled=${workers}
EOF
    chmod 0644 "$file"
    echo "wrote $file"
  fi
  if [ "$web" = 1 ]; then
    # Each slot's Razor storefront must call its own loopback API, not the other slot.
    if grep -q '^Storefront__ApiBaseUrl=' "$file"; then
      sed -i "s|^Storefront__ApiBaseUrl=.*|Storefront__ApiBaseUrl=http://127.0.0.1:${port}|" "$file"
    else
      printf 'Storefront__ApiBaseUrl=http://127.0.0.1:%s\n' "$port" >> "$file"
    fi
  fi
  # One log file per process: sharing one path across blue/green/worker loses lines.
  local log="/srv/digibit/data/logs/digibit-${name}-.log"
  if grep -q '^Logging__File__Path=' "$file"; then
    sed -i "s|^Logging__File__Path=.*|Logging__File__Path=${log}|" "$file"
  else
    printf 'Logging__File__Path=%s\n' "$log" >> "$file"
  fi
}
write_env "$root/web-blue.env" 8080 false 1 blue
write_env "$root/web-green.env" 8082 false 1 green
write_env "$root/worker.env" 8083 true 0 worker

cat > /etc/systemd/system/digibit-web@.service <<'EOF'
[Unit]
Description=DigiBit web slot %i
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=digibit
Group=digibit
Environment=HOME=/srv/digibit/data
WorkingDirectory=/srv/digibit/api/current-%i
EnvironmentFile=/srv/digibit/api/.env
EnvironmentFile=/srv/digibit/api/web-%i.env
ExecStart=/usr/bin/dotnet /srv/digibit/api/current-%i/Digibit.Api.dll
Restart=always
RestartSec=5
SyslogIdentifier=digibit-web-%i
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/digibit
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/digibit-worker.service <<'EOF'
[Unit]
Description=DigiBit background workers
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=digibit
Group=digibit
Environment=HOME=/srv/digibit/data
WorkingDirectory=/srv/digibit/api/current-worker
EnvironmentFile=/srv/digibit/api/.env
EnvironmentFile=/srv/digibit/api/worker.env
ExecStart=/usr/bin/dotnet /srv/digibit/api/current-worker/Digibit.Api.dll
Restart=always
RestartSec=5
SyslogIdentifier=digibit-worker
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/digibit
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

mkdir -p /etc/nginx/conf.d
if [ ! -f /etc/nginx/conf.d/digibit-upstream.conf ]; then
  printf 'upstream digibit_api {\n    server 127.0.0.1:8080;\n}\n' > /etc/nginx/conf.d/digibit-upstream.conf
  echo "upstream -> blue"
fi

systemctl daemon-reload
systemctl enable digibit-web@blue digibit-web@green digibit-worker

# The old single unit owns 8080; stop it before blue takes the port.
systemctl disable --now digibit-api 2>/dev/null || true
rm -f /etc/systemd/system/digibit-api.service
systemctl daemon-reload

wait_slot() {
  local port=$1 name=$2
  for _ in $(seq 1 30); do
    if curl -fsS -m 2 "http://127.0.0.1:${port}/health/ready" >/dev/null 2>&1; then
      echo "slot $port healthy"
      return 0
    fi
    sleep 2
  done
  echo "slot $port failed"
  journalctl -u "digibit-web@${name}" -n 30 --no-pager
  return 1
}

systemctl start digibit-web@blue
wait_slot 8080 blue
systemctl start digibit-web@green
wait_slot 8082 green
systemctl start digibit-worker

nginx -t
systemctl reload nginx
echo "blue-green ready"
