"""Mirror database and chat attachment backups from the server to this machine.

Run it from Task Scheduler daily. Downloads any *.sql.gz / *.tar.gz that is not
here yet, verifies the archive, and leaves the server's retention alone.
"""
import gzip
import os
import sys
import tarfile

from remote import connect, load_access

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESTINATIONS = [
    ("/srv/digibit/backups/db", os.path.join(BASE, "backups", "db"), ".sql.gz"),
    ("/srv/digibit/backups/chat", os.path.join(BASE, "backups", "chat"), ".tar.gz"),
]


def verify(path: str, suffix: str) -> None:
    if suffix == ".sql.gz":
        with gzip.open(path, "rb") as fh:
            fh.read(1024)
        return

    with tarfile.open(path, "r:gz") as archive:
        archive.getmembers()


def main() -> int:
    client = connect(load_access())
    pulled = 0
    try:
        sftp = client.open_sftp()
        try:
            for remote_dir, dest, suffix in DESTINATIONS:
                os.makedirs(dest, exist_ok=True)
                try:
                    names = sorted(sftp.listdir(remote_dir))
                except FileNotFoundError:
                    print(f"{remote_dir} does not exist on the server")
                    continue
                for name in names:
                    if not name.endswith(suffix):
                        continue
                    local = os.path.join(dest, name)
                    if os.path.exists(local) and os.path.getsize(local) > 0:
                        continue
                    tmp = local + ".part"
                    sftp.get(f"{remote_dir}/{name}", tmp)
                    verify(tmp, suffix)
                    os.replace(tmp, local)
                    pulled += 1
                    print(f"pulled {remote_dir}/{name} ({os.path.getsize(local)} bytes)")
        finally:
            sftp.close()
    finally:
        client.close()
    if not pulled:
        print("nothing new")
    return 0


if __name__ == "__main__":
    sys.exit(main())
