#!/usr/bin/env bash
# Replaces the two staging vhosts with the Basic-auth-free copies uploaded to /tmp,
# keeps a backup of the old configs, reloads nginx and deletes the unused htpasswd.
set -euo pipefail

INCOMING_STORE=/tmp/digibit-staging.conf
INCOMING_ADMIN=/tmp/digibit-admin-staging.conf
backup="/root/nginx-backup-remove-basic-$(date +%Y%m%d%H%M%S)"

test -f "$INCOMING_STORE"
test -f "$INCOMING_ADMIN"
test -f /etc/nginx/sites-available/digibit-staging.conf
test -f /etc/nginx/sites-available/digibit-admin-staging.conf

install -d -m 0700 "$backup"
cp -a /etc/nginx/sites-available/digibit-staging.conf "$backup/"
cp -a /etc/nginx/sites-available/digibit-admin-staging.conf "$backup/"

install -m 0644 "$INCOMING_STORE" /etc/nginx/sites-available/digibit-staging.conf
install -m 0644 "$INCOMING_ADMIN" /etc/nginx/sites-available/digibit-admin-staging.conf
rm -f "$INCOMING_STORE" "$INCOMING_ADMIN"

if ! nginx -t; then
  cp -a "$backup/digibit-staging.conf" "$backup/digibit-admin-staging.conf" /etc/nginx/sites-available/
  nginx -t
  systemctl reload nginx
  echo "nginx -t failed; restored $backup" >&2
  exit 1
fi

systemctl reload nginx
rm -f /etc/nginx/digibit-staging.htpasswd /root/digibit-staging-basic.txt
echo "staging basic auth removed; backup in $backup"
