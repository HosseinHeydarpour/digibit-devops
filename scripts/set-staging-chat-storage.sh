#!/usr/bin/env bash
set -euo pipefail
envfile=/srv/digibit/staging/api.env
stamp=$(date +%Y%m%d-%H%M%S)
cp "$envfile" "/root/api.env.staging-chat-$stamp"
if ! grep -q '^Chat__AttachmentStorageRoot=' "$envfile"; then
  printf '\nChat__AttachmentStorageRoot=/srv/digibit/staging/data/chat-uploads\n' >> "$envfile"
fi
if ! grep -q '^Chat__RedisChannelPrefix=' "$envfile"; then
  printf 'Chat__RedisChannelPrefix=digibit-staging\n' >> "$envfile"
fi
install -d -o digibit -g digibit -m 0750 /srv/digibit/staging/data/chat-uploads
if [ -d /srv/digibit/staging/current/chat-uploads ]; then
  cp -a /srv/digibit/staging/current/chat-uploads/. /srv/digibit/staging/data/chat-uploads/ || true
  chown -R digibit:digibit /srv/digibit/staging/data/chat-uploads
fi
systemctl restart digibit-api-staging
for _ in $(seq 1 30); do
  if curl -fsS -m 2 http://127.0.0.1:8081/health/ready >/dev/null 2>&1; then
    echo "staging restarted with chat storage root and redis prefix"
    ls -ld /srv/digibit/staging/data/chat-uploads
    exit 0
  fi
  sleep 2
done
echo "staging health failed"
journalctl -u digibit-api-staging -n 30 --no-pager || true
exit 1
