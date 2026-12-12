#!/usr/bin/env bash
# Deploy a build to staging. Same artefact as production, separate data.
set -euo pipefail

tag=${1:?usage: deploy-staging.sh <tag>}
archive="/tmp/digibit-staging-${tag}.tar.gz"
incoming="/srv/digibit/incoming/staging-${tag}"
root=/srv/digibit/staging
release="$root/releases/$tag"

case "$release" in "$root"/releases/*) ;; *) echo "bad release path"; exit 1 ;; esac

prev=$(readlink -f "$root/current" 2>/dev/null || true)
[ "$prev" = "$release" ] && prev=""

if [ -d "$incoming" ]; then
  rm -rf "$release"
  install -d -o digibit -g digibit -m 0750 "$release"
  cp -a "$incoming/." "$release/"
  rm -rf "$incoming"
elif [ -f "$archive" ]; then
  rm -rf "$release"
  install -d -o digibit -g digibit -m 0750 "$release"
  tar -xzf "$archive" -C "$release"
  rm -f "$archive"
else
  echo "no artifact: neither $incoming nor $archive exists"
  exit 1
fi
chown -R digibit:digibit "$release"
find "$release" -type d -exec chmod 0750 {} +
find "$release" -type f -exec chmod 0640 {} +

ln -sfn "$release" "$root/current"
systemctl restart digibit-api-staging

for _ in $(seq 1 40); do
  if curl -fsS -m 2 http://127.0.0.1:8081/health/ready >/dev/null 2>&1; then
    echo "staging healthy: $tag"
    rm -f "$archive"
    current=$(readlink -f "$root/current" || true)
    find "$root/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' \
      | sort -rn | tail -n +4 | cut -d' ' -f2- | while read -r old; do
          [ "$old" = "$current" ] && continue
          rm -rf "$old"
        done
    exit 0
  fi
  sleep 3
done

echo "staging health failed"
journalctl -u digibit-api-staging -n 40 --no-pager || true
if [ -n "$prev" ] && [ -d "$prev" ]; then
  ln -sfn "$prev" "$root/current"
  systemctl restart digibit-api-staging
fi
exit 1
