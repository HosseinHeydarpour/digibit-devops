#!/usr/bin/env bash
# One-time baseline hardening for a fresh Ubuntu VPS (MobinHost / 5.160.246.41).
# Run: python DevOps/scripts/remote.py @DevOps/scripts/initial-hardening.sh
# Password login stays enabled on purpose until the SSH key is confirmed from the
# operator's machine; close it afterwards (see server.md).
set -euo pipefail

echo "== sshd"
cat > /etc/ssh/sshd_config.d/99-digibit.conf <<'EOF'
PermitRootLogin yes
KbdInteractiveAuthentication no
PermitEmptyPasswords no
X11Forwarding no
MaxAuthTries 4
LoginGraceTime 20
EOF
sshd -t
systemctl reload ssh

echo "== firewall (default deny, only 22 open)"
ufw --force reset >/dev/null
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw --force enable
ufw status

echo "== fail2ban"
cat > /etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
backend  = systemd

[sshd]
enabled = true
EOF
systemctl enable --now fail2ban
sleep 2
fail2ban-client status sshd

echo "== unattended security updates"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
systemctl enable --now unattended-upgrades

echo "HARDENING_OK"
