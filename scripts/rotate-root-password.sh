#!/usr/bin/env bash
# Rotate the root password and print the new one once.
# Run: python DevOps/scripts/remote.py @DevOps/scripts/rotate-root-password.sh
set -euo pipefail

NEW=$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | cut -c1-20)
echo "root:${NEW}" | chpasswd
echo "NEW_ROOT_PASSWORD=${NEW}"
passwd -S root
