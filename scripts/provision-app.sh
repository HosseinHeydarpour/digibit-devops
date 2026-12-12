#!/usr/bin/env bash
# One-time provisioning: secrets, database role, systemd unit.
# Idempotent. Re-running keeps the existing .env (and therefore the DB password).
set -euo pipefail

ENVFILE=/srv/digibit/api/.env
UNIT=/etc/systemd/system/digibit-api.service

install -d -o root -g root -m 0755 /srv/digibit/api
install -d -o digibit -g digibit -m 0750 /srv/digibit/data

if [ ! -f "$ENVFILE" ]; then
  umask 077
  DB_PASS=$(openssl rand -hex 16)
  SECRETS_KEY=$(openssl rand -base64 32)
  OTP_SECRET=$(openssl rand -hex 32)
  cat > "$ENVFILE" <<EOF
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://127.0.0.1:8080
ConnectionStrings__Default=Host=127.0.0.1;Port=5432;Database=digibit;Username=digibit;Password=${DB_PASS}
Secrets__Key=${SECRETS_KEY}
Auth__OtpSecret=${OTP_SECRET}
Auth__ExposeOtp=false
Jwt__KeyFile=/srv/digibit/secrets/jwt-keys.json
Storefront__ApiBaseUrl=http://127.0.0.1:8080
Site__Url=https://digibitshop.ir
Cors__AllowedOrigins__0=https://admin.digibitshop.ir
BackofficeOrigin=https://admin.digibitshop.ir
Proxy__TrustForwardedHeaders=true
Proxy__KnownProxies__0=127.0.0.1
Storage__Provider=local
Media__Root=/srv/digibit/data/media
Logging__File__Path=/srv/digibit/data/logs/digibit-.log
Redis__Connection=
EOF
  chmod 600 "$ENVFILE"
  echo "env created"
else
  echo "env exists, keeping it"
fi

DB_PASS=$(sed -n 's/^ConnectionStrings__Default=.*Password=\([^;]*\)$/\1/p' "$ENVFILE")
[ -n "$DB_PASS" ] || { echo "cannot read DB password from $ENVFILE"; exit 1; }

echo "== database role =="
if sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='digibit'" | grep -q 1; then
  sudo -u postgres psql -qc "ALTER ROLE digibit PASSWORD '${DB_PASS}'"
else
  sudo -u postgres psql -qc "CREATE ROLE digibit LOGIN PASSWORD '${DB_PASS}'"
fi
if sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='digibit'" | grep -q 1; then
  echo "database exists"
else
  sudo -u postgres createdb -O digibit digibit
  echo "database created"
fi
sudo -u postgres psql -tAc "SELECT datname, pg_get_userbyid(datdba) FROM pg_database WHERE datname='digibit'"

echo "== systemd unit =="
cat > "$UNIT" <<'EOF'
[Unit]
Description=DigiBit Market API and storefront
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=digibit
Group=digibit
Environment=HOME=/srv/digibit/data
WorkingDirectory=/srv/digibit/api/current
EnvironmentFile=/srv/digibit/api/.env
ExecStart=/usr/bin/dotnet /srv/digibit/api/current/Digibit.Api.dll
Restart=always
RestartSec=5
SyslogIdentifier=digibit-api
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/digibit
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable digibit-api
echo "== provisioned =="
