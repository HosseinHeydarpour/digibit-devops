#!/usr/bin/env bash
# Staging instance: its own database, media, logs, secrets and systemd unit on 127.0.0.1:8081.
# Expiry and reconciliation workers stay on to mirror production; outbox workers stay off
# so a rehearsal never sends SMS or emails.
# Idempotent.
set -euo pipefail

BASE=/srv/digibit/staging
ENVFILE=$BASE/api.env
UNIT=/etc/systemd/system/digibit-api-staging.service

install -d -o digibit -g digibit -m 0750 "$BASE" "$BASE/data" "$BASE/data/media" "$BASE/data/logs"
install -d -o root -g root -m 0755 "$BASE/releases"
install -d -o digibit -g digibit -m 0700 "$BASE/secrets"

if [ ! -f "$ENVFILE" ]; then
  umask 077
  DB_PASS=$(openssl rand -hex 16)
  SECRETS_KEY=$(openssl rand -base64 32)
  OTP_SECRET=$(openssl rand -hex 32)
  cat > "$ENVFILE" <<EOF
ASPNETCORE_ENVIRONMENT=Staging
ASPNETCORE_URLS=http://127.0.0.1:8081
ConnectionStrings__Default=Host=127.0.0.1;Port=5432;Database=digibit_staging;Username=digibit_staging;Password=${DB_PASS}
Secrets__Key=${SECRETS_KEY}
Auth__OtpSecret=${OTP_SECRET}
Auth__ExposeOtp=true
Jwt__KeyFile=$BASE/secrets/jwt-keys.json
Storefront__ApiBaseUrl=http://127.0.0.1:8081
Site__Url=https://staging.digibitshop.ir
Seo__AllowIndexing=false
Cors__AllowedOrigins__0=https://staging.digibitshop.ir
BackofficeOrigin=https://admin-staging.digibitshop.ir
Proxy__TrustForwardedHeaders=true
Proxy__KnownProxies__0=127.0.0.1
Storage__Provider=local
Media__Root=$BASE/data/media
Logging__File__Path=$BASE/data/logs/digibit-.log
# Separate Redis database from production's db 0 so storefront caches,
# rate-limit counters and idempotency keys never cross environments.
Redis__Connection=127.0.0.1:6379,defaultDatabase=1,abortConnect=false
Orders__ExpiryWorkerEnabled=true
Payments__ReconciliationWorkerEnabled=true
Payments__SimulatorEnabled=true
Outbox__WorkerEnabled=false
Outbox__CleanupWorkerEnabled=false
EOF
  chmod 600 "$ENVFILE"
  chown root:root "$ENVFILE"
  echo "staging env created"
else
  echo "staging env exists, keeping it"
fi

DB_PASS=$(sed -n 's/^ConnectionStrings__Default=.*Password=\([^;]*\)$/\1/p' "$ENVFILE")
[ -n "$DB_PASS" ] || { echo "cannot read staging DB password"; exit 1; }

if sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='digibit_staging'" | grep -q 1; then
  sudo -u postgres psql -qc "ALTER ROLE digibit_staging PASSWORD '${DB_PASS}'"
else
  sudo -u postgres psql -qc "CREATE ROLE digibit_staging LOGIN PASSWORD '${DB_PASS}'"
fi
if sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='digibit_staging'" | grep -q 1; then
  echo "staging database exists"
else
  sudo -u postgres createdb -O digibit_staging digibit_staging
  echo "staging database created"
fi

cat > "$UNIT" <<'EOF'
[Unit]
Description=DigiBit staging instance
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=digibit
Group=digibit
Environment=HOME=/srv/digibit/staging/data
WorkingDirectory=/srv/digibit/staging/current
EnvironmentFile=/srv/digibit/staging/api.env
ExecStart=/usr/bin/dotnet /srv/digibit/staging/current/Digibit.Api.dll
Restart=always
RestartSec=5
SyslogIdentifier=digibit-staging
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/digibit/staging
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable digibit-api-staging
echo "staging provisioned"
