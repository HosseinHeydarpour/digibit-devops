"""Mirror database dumps from the server to this machine.

Run it from Task Scheduler daily. Downloads any *.sql.gz that is not here yet,
verifies the gzip stream, and leaves the server's retention alone.
"""
import gzip
import os
import sys

from remote import connect, load_access

REMOTE_DIR = "/srv/digibit/backups/db"
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(BASE, "backups", "db")


def main():
    os.makedirs(DEST, exist_ok=True)
    client = connect(load_access())
    pulled = 0
    try:
        sftp = client.open_sftp()
        try:
            names = sorted(sftp.listdir(REMOTE_DIR))
        except FileNotFoundError:
            print(f"{REMOTE_DIR} does not exist on the server")
            return 1
        for name in names:
            if not name.endswith(".sql.gz"):
                continue
            local = os.path.join(DEST, name)
            if os.path.exists(local) and os.path.getsize(local) > 0:
                continue
            tmp = local + ".part"
            sftp.get(f"{REMOTE_DIR}/{name}", tmp)
            with gzip.open(tmp, "rb") as fh:
                fh.read(1024)
            os.replace(tmp, local)
            pulled += 1
            print(f"pulled {name} ({os.path.getsize(local)} bytes)")
        sftp.close()
    finally:
        client.close()
    if not pulled:
        print("nothing new")
    return 0


if __name__ == "__main__":
    sys.exit(main())
