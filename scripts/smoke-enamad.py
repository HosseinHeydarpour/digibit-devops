"""End-to-end check for the eNamad seal setting.

Read-only by default: logs in, reads /settings and the footer. With --apply it
uploads a 1x1 PNG, points the store at it, confirms the footer renders that URL,
then restores the previous settings and deletes the test asset.

Usage:
  python scripts/smoke-enamad.py --env staging --apply
  python scripts/smoke-enamad.py --env prod

Credentials come from access.env and are never printed.
"""
import argparse
import base64
import io
import os
import sys

import requests

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_URLS = {
    "staging": "https://staging.digibitshop.ir",
    "prod": "https://digibitshop.ir",
}
EMAIL = "digibitshop.ir@gmail.com"

# 1x1 transparent PNG.
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk"
    "YAAAAAYAAjCB0C8AAAAASUVORK5CYII="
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


def settings_payload(settings, enamad_url):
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
            "enamadLogoUrl": enamad_url,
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--env", choices=["staging", "prod"], default="staging")
    parser.add_argument("--base-url", default=None, help="override the site base URL")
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
    if "enamadLogoUrl" not in settings.get("store", {}):
        print("FAIL settings: store.enamadLogoUrl is missing")
        return 1
    print(f"settings field present (current value: {settings['store']['enamadLogoUrl']!r})")

    if not args.apply:
        footer = session.get(f"{base}/", timeout=30)
        if footer.status_code != 200:
            print(f"FAIL storefront: HTTP {footer.status_code}")
            return 1
        if 'alt="اینماد"' not in footer.text:
            print("FAIL storefront: eNamad seal markup is missing")
            return 1
        print("PASS read-only")
        return 0

    original = settings_payload(settings, settings["store"]["enamadLogoUrl"])
    asset_id = None
    applied = False
    outcome = 1
    try:
        upload = session.post(
            f"{base}/api/v1/media",
            files={"file": ("enamad-smoke.png", PNG, "image/png")},
            data={"context": "store-logo"},
            timeout=60,
        )
        if upload.status_code != 201:
            print(f"FAIL upload: HTTP {upload.status_code} {upload.text[:300]}")
            return 1
        asset = upload.json()
        asset_id = asset["id"]
        url = asset["url"]
        print(f"uploaded test seal: {url}")

        saved = session.put(
            f"{base}/api/v1/settings",
            json=settings_payload(settings, url),
            timeout=60,
        )
        if saved.status_code not in (200, 204):
            print(f"FAIL settings write: HTTP {saved.status_code} {saved.text[:300]}")
            return 1
        applied = True

        footer = session.get(f"{base}/", timeout=30)
        if footer.status_code != 200:
            print(f"FAIL storefront: HTTP {footer.status_code}")
            return 1
        if f'src="{url}"' not in footer.text:
            print("FAIL storefront: the stored seal URL is not in the footer")
            return 1
        print("PASS applied: footer renders the stored seal")
        outcome = 0
    finally:
        if applied:
            restored = session.put(
                f"{base}/api/v1/settings",
                json=original,
                timeout=60,
            )
            print(f"restore settings: HTTP {restored.status_code}")
            if restored.status_code not in (200, 204):
                print("FAIL restore: production/staging settings were not restored")
                outcome = 1
        if asset_id:
            deleted = session.delete(f"{base}/api/v1/media/{asset_id}", timeout=30)
            print(f"delete test asset: HTTP {deleted.status_code}")
            if deleted.status_code != 204:
                print("FAIL cleanup: test asset was not deleted")
                outcome = 1
    return outcome


if __name__ == "__main__":
    sys.exit(main())
