#!/usr/bin/env bash
# Move traffic between the two live slots without touching the app.
# Usage: switch-api.sh blue|green
set -euo pipefail

slot=${1:?usage: switch-api.sh blue|green}
case "$slot" in
  blue) port=8080 ;;
  green) port=8082 ;;
  *) echo "slot must be blue or green"; exit 2 ;;
esac

curl -fsS -m 3 "http://127.0.0.1:${port}/health/ready" >/dev/null || {
  echo "slot $slot is not healthy; not switching"
  exit 1
}

printf 'upstream digibit_api {\n    server 127.0.0.1:%s;\n}\n' "$port" > /etc/nginx/conf.d/digibit-upstream.conf
nginx -t
systemctl reload nginx
echo "traffic -> $slot ($port)"
