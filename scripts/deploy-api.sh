#!/usr/bin/env bash
# Deploy a published API build: extract /tmp/digibit-api-<tag>.tar.gz into a release,
# switch the current symlink, restart, verify health, roll back on failure.
set -euo pipefail

tag=${1:?usage: deploy-api.sh <tag>}
archive="/tmp/digibit-api-${tag}.tar.gz"
root=/srv/digibit/api
release="$root/releases/$tag"

[ -f "$archive" ] || { echo "missing $archive"; exit 1; }
case "$release" in "$root"/releases/*) ;; *) echo "bad release path: $release"; exit 1 ;; esac

prev=$(readlink -f "$root/current" 2>/dev/null || true)
if [ "$prev" = "$release" ] || [ ! -d "$prev" ]; then
  prev=""
fi

rm -rf "$release"
install -d -o digibit -g digibit -m 0750 "$release"
tar -xzf "$archive" -C "$release"
chown -R digibit:digibit "$release"
find "$release" -type d -exec chmod 0750 {} +
find "$release" -type f -exec chmod 0640 {} +

ln -sfn "$release" "$root/current"
systemctl restart digibit-api

for _ in $(seq 1 40); do
  if curl -fsS -m 2 http://127.0.0.1:8080/health/ready >/dev/null 2>&1; then
    echo "$tag" > "$root/last-known-good"
    echo "healthy: $tag"
    rm -f "$archive"
    exit 0
  fi
  sleep 3
done

echo "health check failed; last log lines:"
journalctl -u digibit-api -n 60 --no-pager || true
if [ -n "$prev" ] && [ -d "$prev" ] && [ "$prev" != "$release" ]; then
  echo "rolling back to $prev"
  ln -sfn "$prev" "$root/current"
  systemctl restart digibit-api
fi
exit 1
