"""End-to-end check for the eNamad snippet setting.

Read-only by default: logs in, reads /settings and checks the footer. With
--apply it saves the exact HTML snippet, confirms the footer contains that
string byte-for-byte, then restores the previous value (or keeps it with
--keep).

Usage:
  python scripts/smoke-enamad.py --env staging --apply
  python scripts/smoke-enamad.py --env prod
  python scripts/smoke-enamad.py --env prod --apply --keep --snippet "<a ...></a>"

Credentials come from access.env and are never printed.
"""
import argparse
import os
import sys

import requests

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_URLS = {
    "staging": "https://staging.digibitshop.ir",
    "prod": "https://digibitshop.ir",
}
EMAIL = "digibitshop.ir@gmail.com"
SEAL_SNIPPET = (
    "<a referrerpolicy='origin' target='_blank' "
    "href='https://trustseal.enamad.ir/?id=9234670&Code=uxRDGtOjUY6yiB4ZDcPH8ru09iA3NGeN'>"
    "<img referrerpolicy='origin' "
    "src='https://trustseal.enamad.ir/logo.aspx?id=9234670&Code=uxRDGtOjUY6yiB4ZDcPH8ru09iA3NGeN' "
    "alt='' style='cursor:pointer' code='uxRDGtOjUY6yiB4ZDcPH8ru09iA3NGeN'></a>"
)


def load_access():
    values = {}
    with open(os.path.join(BASE, "access.env"), encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                values[key] = value
    return values


def settings_payload(settings, enamad_snippet):
    store = settings["store"]
    payment = settings["payment"]
    sms = settings["sms"]
    seo = settings["seo"]
    location = settings.get("location") or {}

    return {
        "store": {
            "name": store["name"],
            "description": store["description"],
            "phone": store["phone"],
            "email": store["email"],
            "address": store["address"],
            "province": store.get("province", ""),
            "city": store.get("city", ""),
            "postalCode": store.get("postalCode", ""),
            "instagram": store.get("instagram", ""),
            "telegram": store.get("telegram", ""),
            "whatsapp": store.get("whatsapp", ""),
            "enamadUrl": enamad_snippet,
        },
        "location": {
            "latitude": location.get("latitude"),
            "longitude": location.get("longitude"),
        },
        "payment": {
            "gateway": payment["gateway"],
            "merchantId": payment["merchantId"],
            "sandbox": payment.get("sandbox", False),
        },
        "sms": {
            "provider": sms["provider"],
            "sender": sms["sender"],
            "otpTemplate": sms.get("otpTemplate", ""),
            "otpTemplateId": sms.get("otpTemplateId"),
        },
        "seo": {
            "metaTitle": seo.get("metaTitle", ""),
            "metaDescription": seo.get("metaDescription", ""),
            "keywords": seo.get("keywords", []),
            "ogImage": seo.get("ogImage", ""),
        },
    }


def footer_has(session, base, needle):
    footer = session.get(f"{base}/", timeout=30)
    if footer.status_code != 200:
        print(f"FAIL storefront: HTTP {footer.status_code}")
        return False
    if needle not in footer.text:
        print("FAIL storefront: the saved eNamad string is not in the footer")
        return False
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--env", choices=["staging", "prod"], default="staging")
    parser.add_argument("--base-url", default=None, help="override the site base URL")
    parser.add_argument("--snippet", default=SEAL_SNIPPET, help="exact HTML snippet to apply")
    parser.add_argument(
        "--keep",
        action="store_true",
        help="leave the applied snippet in place instead of restoring",
    )
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()

    access = load_access()
    session = requests.Session()
    session.headers["Accept"] = "application/json"

    base = args.base_url or BASE_URLS[args.env]
    if args.env == "staging" and not base.startswith("http://127.0.0.1"):
        session.auth = ("digibit", access["STAGING_BASIC_PASSWORD"])

    admin_key = "STAGING_ADMIN_PASSWORD" if args.env == "staging" else "PROD_ADMIN_PASSWORD"

    login = session.post(
        f"{base}/api/v1/auth/admin/login",
        json={"email": EMAIL, "password": access[admin_key]},
        timeout=30,
    )
    if login.status_code != 200:
        print(f"FAIL login: HTTP {login.status_code} {login.text[:300]}")
        return 1
    session.headers["Authorization"] = f"Bearer {login.json()['accessToken']}"

    current = session.get(f"{base}/api/v1/settings", timeout=30)
    if current.status_code != 200:
        print(f"FAIL settings read: HTTP {current.status_code} {current.text[:300]}")
        return 1
    settings = current.json()

    if "enamadUrl" not in settings.get("store", {}):
        print("FAIL settings: store.enamadUrl is missing")
        return 1
    print(f"settings field present (current length: {len(settings['store']['enamadUrl'])})")

    if not args.apply:
        configured = settings["store"]["enamadUrl"]
        needle = configured or "assets/images/namad/enamad.png"
        if not footer_has(session, base, needle):
            return 1
        print("PASS read-only")
        return 0

    original = settings_payload(settings, settings["store"]["enamadUrl"])
    applied = False
    outcome = 1
    try:
        saved = session.put(
            f"{base}/api/v1/settings",
            json=settings_payload(settings, args.snippet),
            timeout=60,
        )
        if saved.status_code not in (200, 204):
            print(f"FAIL settings write: HTTP {saved.status_code} {saved.text[:300]}")
            return 1
        applied = True

        if not footer_has(session, base, args.snippet):
            return 1
        print("PASS applied: the exact snippet is in the footer")
        outcome = 0
    finally:
        if applied and not args.keep:
            restored = session.put(
                f"{base}/api/v1/settings",
                json=original,
                timeout=60,
            )
            print(f"restore settings: HTTP {restored.status_code}")
            if restored.status_code not in (200, 204):
                print("FAIL restore: settings were not restored")
                outcome = 1
        elif applied:
            print("kept the applied snippet")
    return outcome


if __name__ == "__main__":
    sys.exit(main())
