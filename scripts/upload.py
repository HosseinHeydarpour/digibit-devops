"""Copy a local file to the server over SFTP.

Usage: python upload.py <local-path> <remote-path>
The SSH settings come from access.env, the same as remote.py.
"""
import sys

from remote import connect, load_access


def main():
    if len(sys.argv) != 3:
        print(__doc__.strip())
        return 2
    local, remote = sys.argv[1], sys.argv[2]
    client = connect(load_access())
    try:
        sftp = client.open_sftp()
        sftp.put(local, remote)
        sftp.close()
    finally:
        client.close()
    print(f"uploaded {local} -> {remote}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
