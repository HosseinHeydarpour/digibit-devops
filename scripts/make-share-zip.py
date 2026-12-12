"""Build a password-protected zip of the files a second admin needs.

AES-256 (WinZip compatible). The password is printed once and never stored.
Usage: python DevOps/scripts/make-share-zip.py
"""
import os
import secrets
import string

import pyzipper

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "digibit-server-access.zip")
FILES = [
    "access.env",
    "server.md",
    "keys/digibit_ed25519",
    "keys/digibit_ed25519.pub",
]
README = """Server: 5.160.246.41 (MobinHost, Ubuntu 24.04)
Login:  root, SSH key only (password login is disabled)

1. Put digibit_ed25519 in a safe folder, keep it private.
2. Connect:
   ssh -i digibit_ed25519 root@5.160.246.41

access.env holds the root password. It is only useful through the
MobinHost control panel console, not over SSH.

Never upload this zip or the key to git, chat groups or cloud drives
without encryption.
"""


def main():
    password = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(24))

    with pyzipper.AESZipFile(
        OUT, "w", compression=pyzipper.ZIP_DEFLATED, encryption=pyzipper.WZ_AES
    ) as zf:
        zf.setpassword(password.encode())
        zf.writestr("README.txt", README)
        for name in FILES:
            zf.write(os.path.join(BASE, name), name)

    # Prove the archive opens with that password and holds every file.
    with pyzipper.AESZipFile(OUT) as zf:
        zf.setpassword(password.encode())
        names = zf.namelist()
        assert sorted(names) == sorted(["README.txt"] + FILES), names

    print(f"ZIP: {OUT}")
    print(f"SIZE: {os.path.getsize(OUT) // 1024} KB")
    print(f"PASSWORD: {password}")


if __name__ == "__main__":
    main()
