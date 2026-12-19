"""Publish signed Android APK(s) to the admin panel download folders.

Usage:
  python publish-android-apk.py --prod backups/android/digibit-android-1.1.0-20261219.apk \
      --staging backups/android/digibit-android-staging-1.1.0-20261219.apk

Each target is copied to /srv/digibit/downloads/android/<prod|staging>/ on the
server together with latest.json, which the panel reads at runtime. The panel
always links to /downloads/android/digibit-android-latest.apk, so updating the
app does not require rebuilding or redeploying the panel.

Version name/code are read from the APK with aapt2 (set ANDROID_AAPT2 to
override its path). SSH settings come from access.env, the same as remote.py.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

from remote import connect, load_access

TARGETS = {
    "prod": "/srv/digibit/downloads/android/prod",
    "staging": "/srv/digibit/downloads/android/staging",
}
DOWNLOAD_URL = "/downloads/android/digibit-android-latest.apk"
EXPECTED_PACKAGE = "ir.digibit.admin"


def find_aapt2() -> str | None:
    override = os.environ.get("ANDROID_AAPT2")
    if override and Path(override).is_file():
        return override

    on_path = shutil.which("aapt2")
    if on_path:
        return on_path

    roots: list[Path] = []
    sdk = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT")
    if sdk:
        roots.append(Path(sdk))
    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data:
        roots.append(Path(local_app_data) / "Android" / "Sdk")

    for root in roots:
        build_tools = root / "build-tools"
        if not build_tools.is_dir():
            continue
        for version_dir in sorted(build_tools.iterdir(), reverse=True):
            candidate = version_dir / ("aapt2.exe" if os.name == "nt" else "aapt2")
            if candidate.is_file():
                return str(candidate)
    return None


def read_apk_version(apk: Path) -> tuple[str, int]:
    aapt2 = find_aapt2()
    if not aapt2:
        raise RuntimeError("aapt2 not found; set ANDROID_AAPT2 or put build-tools on PATH")

    result = subprocess.run(
        [aapt2, "dump", "badging", str(apk)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode != 0:
        detail = result.stderr.strip().splitlines()[:1]
        raise RuntimeError(f"aapt2 could not read {apk.name}: {' '.join(detail)}")

    match = re.search(
        r"package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",
        result.stdout,
    )
    if not match:
        raise RuntimeError(f"could not find package version in {apk.name}")

    package_name, version_code, version_name = match.group(1), int(match.group(2)), match.group(3)
    if package_name != EXPECTED_PACKAGE:
        raise RuntimeError(f"unexpected package {package_name}; expected {EXPECTED_PACKAGE}")
    return version_name, version_code


def publish(
    client,
    target: str,
    apk: Path,
    version_name: str,
    version_code: int,
    released_at: str,
) -> None:
    root = TARGETS[target]
    payload = apk.read_bytes()
    digest = hashlib.sha256(payload).hexdigest()
    manifest = {
        "versionName": version_name,
        "versionCode": version_code,
        "fileName": apk.name,
        "url": DOWNLOAD_URL,
        "sizeBytes": len(payload),
        "sha256": digest,
        "releasedAt": released_at,
    }

    remote_apk = f"/tmp/digibit-android-{target}-{version_name}.apk.upload"
    remote_manifest = f"/tmp/digibit-android-{target}-latest.json.upload"

    sftp = client.open_sftp()
    try:
        sftp.put(str(apk), remote_apk)
        with sftp.open(remote_manifest, "wb") as handle:
            handle.write((json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    finally:
        sftp.close()

    command = (
        "set -eu; "
        f"root={shlex.quote(root)}; "
        f"apk_tmp={shlex.quote(remote_apk)}; "
        f"manifest_tmp={shlex.quote(remote_manifest)}; "
        'install -d -o root -g root -m 0755 "$root"; '
        'install -o root -g root -m 0644 "$apk_tmp" "$root/digibit-android-latest.apk.new"; '
        'install -o root -g root -m 0644 "$manifest_tmp" "$root/latest.json.new"; '
        'mv -f "$root/digibit-android-latest.apk.new" "$root/digibit-android-latest.apk"; '
        'mv -f "$root/latest.json.new" "$root/latest.json"; '
        'rm -f "$apk_tmp" "$manifest_tmp"; '
        f'echo "published {target} {version_name} ({version_code}) {len(payload)} bytes {digest}"'
    )
    _, stdout, stderr = client.exec_command(command, timeout=300)
    out = stdout.read().decode("utf-8", "replace").strip()
    err = stderr.read().decode("utf-8", "replace").strip()
    code = stdout.channel.recv_exit_status()
    if out:
        print(out)
    if err:
        print(err, file=sys.stderr)
    if code != 0:
        raise RuntimeError(f"publish failed for {target}: exit {code}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--prod", type=Path, help="signed production-flavor APK")
    parser.add_argument("--staging", type=Path, help="signed staging-flavor APK")
    parser.add_argument("--version-name", help="override versionName read from the APK")
    parser.add_argument("--version-code", type=int, help="override versionCode read from the APK")
    parser.add_argument("--released-at", default=date.today().isoformat(), help="YYYY-MM-DD")
    args = parser.parse_args()

    targets: list[tuple[str, Path]] = []
    if args.prod:
        targets.append(("prod", args.prod))
    if args.staging:
        targets.append(("staging", args.staging))
    if not targets:
        parser.error("pass --prod and/or --staging")

    for target, apk in targets:
        if not apk.is_file():
            parser.error(f"{target} APK not found: {apk}")

    client = connect(load_access())
    try:
        for target, apk in targets:
            version_name, version_code = read_apk_version(apk)
            if args.version_name:
                version_name = args.version_name
            if args.version_code is not None:
                version_code = args.version_code
            publish(client, target, apk, version_name, version_code, args.released_at)
    finally:
        client.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
