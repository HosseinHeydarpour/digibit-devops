#!/usr/bin/env bash
# Limited account for automated deploys: no shell login privileges beyond its
# home, and sudo only for the three deploy scripts.
set -euo pipefail

id deploy >/dev/null 2>&1 || useradd -m -s /bin/bash deploy
install -d -m 0700 -o deploy -g deploy /home/deploy/.ssh
install -m 0600 -o deploy -g deploy /tmp/deploy_ed25519.pub /home/deploy/.ssh/authorized_keys

cat > /etc/sudoers.d/digibit-deploy <<'EOF'
deploy ALL=(root) NOPASSWD: /usr/local/sbin/digibit-deploy-api.sh, /usr/local/sbin/digibit-deploy-admin.sh, /usr/local/sbin/digibit-deploy-staging.sh
EOF
chmod 0440 /etc/sudoers.d/digibit-deploy
visudo -cf /etc/sudoers.d/digibit-deploy

echo "deploy user ready"
id deploy
sudo -l -U deploy | tail -4
