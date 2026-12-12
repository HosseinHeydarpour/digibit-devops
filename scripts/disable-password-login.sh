#!/usr/bin/env bash
# SSH becomes key-only. Root may still log in, but only with the key in
# DevOps/keys/digibit_ed25519. Requires a working key login as a precondition.
# Run: python DevOps/scripts/remote.py @DevOps/scripts/disable-password-login.sh
set -euo pipefail

grep -q 'digibit-admin' /root/.ssh/authorized_keys || {
  echo "REFUSING: no authorized key installed"
  exit 1
}

sed -i 's/^PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config.d/50-cloud-init.conf
cat > /etc/ssh/sshd_config.d/99-digibit.conf <<'EOF'
PermitRootLogin prohibit-password
KbdInteractiveAuthentication no
PasswordAuthentication no
PermitEmptyPasswords no
X11Forwarding no
MaxAuthTries 4
LoginGraceTime 20
EOF

sshd -t
systemctl reload ssh
echo "PASSWORD_LOGIN_DISABLED"
