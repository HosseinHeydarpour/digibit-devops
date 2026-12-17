#!/usr/bin/env bash
# Every five minutes: is the active slot answering, is the disk sane, are the
# backups fresh, and is live chat healthy? Problems go to the journal and to an
# optional webhook.
set -uo pipefail

problems=()
port=$(grep -oE '127\.0\.0\.1:[0-9]+' /etc/nginx/conf.d/digibit-upstream.conf 2>/dev/null | head -1 | cut -d: -f2)
port=${port:-8080}

curl -fsS -m 5 "http://127.0.0.1:${port}/health/ready" >/dev/null 2>&1 || problems+=("api not ready on ${port}")

use=$(df --output=pcent / | tail -1 | tr -dc '0-9')
[ "${use:-0}" -gt 85 ] && problems+=("disk ${use}%")

avail=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
[ "${avail:-9999}" -lt 300 ] && problems+=("memory ${avail}MB available")

latest=$(ls -1t /srv/digibit/backups/db/*.sql.gz 2>/dev/null | head -1 || true)
if [ -z "$latest" ]; then
  problems+=("no database backup")
else
  age=$(( ( $(date +%s) - $(stat -c %Y "$latest") ) / 3600 ))
  [ "$age" -gt 36 ] && problems+=("backup is ${age}h old")
fi

chat_dir=/srv/digibit/data/chat-uploads
if [ ! -d "$chat_dir" ]; then
  problems+=("chat uploads directory missing")
else
  chat_mb=$(du -sm "$chat_dir" 2>/dev/null | awk '{print $1}')
  [ "${chat_mb:-0}" -gt "${CHAT_MAX_MB:-2048}" ] && problems+=("chat uploads ${chat_mb}MB")
fi

latest_chat=$(ls -1t /srv/digibit/backups/chat/*.tar.gz 2>/dev/null | head -1 || true)
if [ -z "$latest_chat" ]; then
  problems+=("no chat backup")
else
  age=$(( ( $(date +%s) - $(stat -c %Y "$latest_chat") ) / 3600 ))
  [ "$age" -gt 36 ] && problems+=("chat backup is ${age}h old")
fi

for unit in digibit-web@blue digibit-web@green digibit-worker; do
  systemctl is-active --quiet "$unit" || problems+=("${unit} is down")
done

for unit in digibit-web@blue digibit-web@green; do
  if journalctl -u "$unit" --since "15 min ago" --no-pager -o cat 2>/dev/null | grep -q 'Chat realtime broadcast failed'; then
    problems+=("${unit} chat realtime broadcast failed")
  fi
done

[ ${#problems[@]} -eq 0 ] && exit 0

msg="DigiBit $(hostname -s): ${problems[*]}"
logger -t digibit-watchdog "$msg"
echo "$(date -Is) $msg" >> /srv/digibit/data/watchdog.log

if [ -f /srv/digibit/monitor.env ]; then
  . /srv/digibit/monitor.env
fi
if [ -n "${ALERT_URL:-}" ]; then
  curl -fsS -m 10 -H "Title: DigiBit watchdog" --data "$msg" "$ALERT_URL" >/dev/null 2>&1 || true
fi
