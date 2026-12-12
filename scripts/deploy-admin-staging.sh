#!/usr/bin/env bash
# Deploy the panel to the staging host: extract /tmp/digibit-admin-staging-<tag>.tar.gz,
# switch the symlink and reload nginx.
set -euo pipefail

tag=${1:?usage: deploy-admin-staging.sh <tag>}
archive="/tmp/digibit-admin-staging-${tag}.tar.gz"
root=/srv/digibit/staging/www/backoffice
release="$root/releases/$tag"

[ -f "$archive" ] || { echo "missing $archive"; exit 1; }
case "$release" in "$root"/releases/*) ;; *) echo "bad release path"; exit 1 ;; esac

rm -rf "$release"
install -d -o root -g root -m 0755 "$release"
tar -xzf "$archive" -C "$release"
chown -R root:root "$release"
find "$release" -type d -exec chmod 0755 {} +
find "$release" -type f -exec chmod 0644 {} +

ln -sfn "$release" "$root/current"
nginx -t
systemctl reload nginx

code=$(curl -sk -o /dev/null -w '%{http_code}' -m 5 \
  --resolve admin-staging.digibitshop.ir:443:127.0.0.1 \
  https://admin-staging.digibitshop.ir/ || true)
if [ "$code" = "200" ] || [ "$code" = "401" ]; then
  echo "staging panel deployed: $tag"
  rm -f "$archive"
  exit 0
fi

echo "staging panel check failed: HTTP $code"
exit 1
