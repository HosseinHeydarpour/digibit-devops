#!/usr/bin/env bash
# Base install for the DigiBit server: swap, nginx, TLS tooling, .NET 10 runtime,
# PostgreSQL 18, the service user and the /srv/digibit tree.
# Idempotent: safe to run again after a partial failure.
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive
APT="apt-get -o DPkg::Lock::Timeout=180 -q"

echo "== swap =="
current=$(swapon --show=SIZE --noheadings --bytes --raw /swapfile 2>/dev/null | tr -d ' ' || true)
if [ "${current:-0}" -lt 2147483648 ]; then
  swapoff /swapfile 2>/dev/null || true
  rm -f /swapfile
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile swap swap defaults 0 0' >> /etc/fstab
fi
swapon --show

echo "== apt base =="
$APT update
$APT install -y nginx certbot python3-certbot-nginx ca-certificates curl gnupg

echo "== dotnet 10 runtime =="
if ! dpkg -s aspnetcore-runtime-10.0 >/dev/null 2>&1; then
  tmp=$(mktemp -d)
  curl -fsSL -o "$tmp/packages-microsoft-prod.deb" \
    https://packages.microsoft.com/config/ubuntu/24.04/packages-microsoft-prod.deb
  dpkg -i "$tmp/packages-microsoft-prod.deb"
  rm -rf "$tmp"
  $APT update
  $APT install -y aspnetcore-runtime-10.0
fi
dotnet --list-runtimes | grep 'Microsoft.AspNetCore.App 10' || { echo "ASP.NET 10 runtime missing"; exit 1; }

echo "== postgresql 18 =="
if ! dpkg -s postgresql-18 >/dev/null 2>&1; then
  install -d -m 0755 /usr/share/postgresql-common/pgdg
  curl -fsSL -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc \
    https://www.postgresql.org/media/keys/ACCC4CF8.asc
  echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt noble-pgdg main" \
    > /etc/apt/sources.list.d/pgdg.list
  $APT update
  $APT install -y postgresql-18
fi
pg_lsclusters

echo "== service user =="
id digibit >/dev/null 2>&1 || useradd --system --home /srv/digibit --shell /usr/sbin/nologin digibit

echo "== directory tree =="
install -d -o root -g root -m 0755 /srv/digibit
install -d -o root -g root -m 0755 /srv/digibit/api
install -d -o digibit -g digibit -m 0750 /srv/digibit/api/releases
install -d -o digibit -g digibit -m 0700 /srv/digibit/secrets
install -d -o digibit -g digibit -m 0750 /srv/digibit/data
install -d -o digibit -g digibit -m 0750 /srv/digibit/data/media
install -d -o digibit -g digibit -m 0750 /srv/digibit/data/logs
install -d -o root -g root -m 0755 /srv/digibit/backups/db
install -d -o root -g root -m 0755 /srv/digibit/www/backoffice
install -d -o root -g root -m 0755 /srv/digibit/www/releases/backoffice

echo "== services =="
systemctl enable --now nginx
systemctl enable --now postgresql
systemctl is-active --quiet nginx postgresql

echo "== done =="
nginx -v
psql --version
