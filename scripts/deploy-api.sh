#!/usr/bin/env bash
# Deploy to the idle slot, prove it is healthy, then move traffic. The active
# slot keeps serving the previous release, so a rollback is one nginx reload.
set -euo pipefail

tag=${1:?usage: deploy-api.sh <tag>}
archive="/tmp/digibit-api-${tag}.tar.gz"
incoming="/srv/digibit/incoming/api-${tag}"
root=/srv/digibit/api
release="$root/releases/$tag"
upstream=/etc/nginx/conf.d/digibit-upstream.conf

case "$release" in "$root"/releases/*) ;; *) echo "bad release path"; exit 1 ;; esac

active_port=$(grep -oE '127\.0\.0\.1:[0-9]+' "$upstream" | head -1 | cut -d: -f2)
case "$active_port" in
  8080) idle=green; idle_port=8082 ;;
  8082) idle=blue; idle_port=8080 ;;
  *) echo "unknown active port: $active_port"; exit 1 ;;
esac

if [ -d "$incoming" ]; then
  rm -rf "$release"
  install -d -o digibit -g digibit -m 0750 "$release"
  cp -a "$incoming/." "$release/"
  rm -rf "$incoming"
elif [ -f "$archive" ]; then
  rm -rf "$release"
  install -d -o digibit -g digibit -m 0750 "$release"
  tar -xzf "$archive" -C "$release"
  chown -R digibit:digibit "$release"
  find "$release" -type d -exec chmod 0750 {} +
  find "$release" -type f -exec chmod 0640 {} +
  rm -f "$archive"
else
  echo "no artifact: neither $incoming nor $archive exists"
  exit 1
fi
chown -R digibit:digibit "$release"
find "$release" -type d -exec chmod 0750 {} +
find "$release" -type f -exec chmod 0640 {} +

prev=$(readlink -f "$root/current-$idle" 2>/dev/null || true)
ln -sfn "$release" "$root/current-$idle"
systemctl restart "digibit-web@$idle"

ok=0
for _ in $(seq 1 30); do
  if curl -fsS -m 2 "http://127.0.0.1:${idle_port}/health/ready" >/dev/null 2>&1; then
    ok=1
    break
  fi
  sleep 3
done

if [ "$ok" != 1 ]; then
  echo "new slot unhealthy; traffic stays on $active_port"
  journalctl -u "digibit-web@$idle" -n 40 --no-pager || true
  if [ -n "$prev" ]; then
    ln -sfn "$prev" "$root/current-$idle"
    systemctl restart "digibit-web@$idle"
  fi
  exit 1
fi

printf 'upstream digibit_api {\n    server 127.0.0.1:%s;\n}\n' "$idle_port" > "$upstream"
nginx -t
systemctl reload nginx
echo "traffic -> $idle ($idle_port)"

ln -sfn "$release" "$root/current-worker"
systemctl restart digibit-worker

echo "$tag" > "$root/last-known-good"
rm -f "$archive"

live=$(mktemp)
for slot in blue green worker; do
  readlink -f "$root/current-$slot" >> "$live" || true
done
find "$root/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' \
  | sort -rn | cut -d' ' -f2- | tail -n +3 | while read -r old; do
      grep -qxF "$old" "$live" || rm -rf "$old"
    done
rm -f "$live"

echo "healthy: $tag"
