#!/usr/bin/env bash
# Deploy a built backoffice: extract /tmp/digibit-admin-<tag>.tar.gz, switch the
# current symlink, reload nginx, verify with a Host-header request.
set -euo pipefail

tag=${1:?usage: deploy-admin.sh <tag>}
archive="/tmp/digibit-admin-${tag}.tar.gz"
root=/srv/digibit/www
release="$root/releases/backoffice/$tag"

[ -f "$archive" ] || { echo "missing $archive"; exit 1; }
case "$release" in "$root"/releases/backoffice/*) ;; *) echo "bad release path"; exit 1 ;; esac

prev=$(readlink -f "$root/backoffice/current" 2>/dev/null || true)

rm -rf "$release"
install -d -o root -g root -m 0755 "$release"
tar -xzf "$archive" -C "$release"
chown -R root:root "$release"
find "$release" -type d -exec chmod 0755 {} +
find "$release" -type f -exec chmod 0644 {} +

ln -sfn "$release" "$root/backoffice/current"
nginx -t
systemctl reload nginx

if curl -fsS -m 5 -H 'Host: admin.digibitshop.ir' http://127.0.0.1/ -o /dev/null; then
  echo "admin deployed: $tag"
  rm -f "$archive"
  current=$(readlink -f "$root/backoffice/current" || true)
  find "$root/releases/backoffice" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' \
    | sort -rn | tail -n +4 | cut -d' ' -f2- | while read -r old; do
        [ "$old" = "$current" ] && continue
        rm -rf "$old"
      done
  exit 0
fi

echo "admin check failed"
if [ -n "$prev" ] && [ -d "$prev" ] && [ "$prev" != "$release" ]; then
  echo "rolling back to $prev"
  ln -sfn "$prev" "$root/backoffice/current"
  systemctl reload nginx
fi
exit 1
