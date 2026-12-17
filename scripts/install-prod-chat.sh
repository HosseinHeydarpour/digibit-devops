#!/usr/bin/env bash
# Install production live-chat env, private storage, daily chat backup and the
# updated watchdog. Upload digibit-backup-chat.sh and digibit-watchdog.sh to
# /tmp before running this script. Idempotent.
set -euo pipefail

envfile=/srv/digibit/api/.env
stamp=$(date +%Y%m%d-%H%M%S)
cp "$envfile" "/root/api.env.prod-chat-$stamp"
if ! grep -q '^Chat__AttachmentStorageRoot=' "$envfile"; then
  printf '\nChat__AttachmentStorageRoot=/srv/digibit/data/chat-uploads\n' >> "$envfile"
fi
if ! grep -q '^Chat__RedisChannelPrefix=' "$envfile"; then
  printf 'Chat__RedisChannelPrefix=digibit-prod\n' >> "$envfile"
fi

install -d -o digibit -g digibit -m 0750 /srv/digibit/data/chat-uploads
install -o root -g root -m 0755 /tmp/digibit-backup-chat.sh /usr/local/sbin/digibit-backup-chat.sh
install -o root -g root -m 0755 /tmp/digibit-watchdog.sh /usr/local/sbin/digibit-watchdog.sh

if ! grep -q 'digibit-backup-chat.sh' /etc/cron.d/digibit-backup; then
  printf '40 3 * * * root /usr/local/sbin/digibit-backup-chat.sh >> /var/log/digibit-backup-chat.log 2>&1\n' >> /etc/cron.d/digibit-backup
fi

/usr/local/sbin/digibit-backup-chat.sh
ls -ld /srv/digibit/data/chat-uploads /srv/digibit/backups/chat
grep -E '^Chat__' "$envfile"
