"""Run a shell command on the server over SSH.

The password is read from access.env and never printed.
Usage: python remote.py "<command>"
       python remote.py @path/to/script.sh    (pipes the file into bash)
"""
import os
import shlex
import sys

import paramiko

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_access():
    values = {}
    with open(os.path.join(BASE, "access.env"), encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                values[key] = value
    return values


def connect(access):
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        access["DEV_HOST"],
        port=int(access.get("DEV_PORT", 22)),
        username=access["DEV_USER"],
        password=access.get("DEV_PASS") or None,
        key_filename=os.path.join(BASE, "keys", "digibit_ed25519"),
        timeout=20,
        banner_timeout=20,
        auth_timeout=20,
    )
    return client


def main():
    access = load_access()
    command = sys.argv[1] if len(sys.argv) > 1 else sys.stdin.read()

    script = None
    if command.startswith("@"):
        with open(command[1:], "rb") as fh:
            script = fh.read()
        extra = "".join(f" {shlex.quote(arg)}" for arg in sys.argv[2:])
        command = f"bash -s{extra}"

    client = connect(access)
    stdin, stdout, stderr = client.exec_command(command, timeout=900)
    if script is not None:
        stdin.write(script)
    stdin.channel.shutdown_write()
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    client.close()

    if out:
        sys.stdout.write(out)
    if err:
        sys.stderr.write(err)
    print(f"\n[exit {code}]")
    return code


if __name__ == "__main__":
    sys.exit(main())
