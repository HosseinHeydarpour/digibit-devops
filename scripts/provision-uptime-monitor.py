"""Create the free UptimeRobot monitor for the production health endpoint.

Uses UptimeRobot's agent flow: no signup and no API key, only a proof-of-work
challenge. The owner (the address below) must click the activation email before
the account and monitor exist. Re-running is safe: UptimeRobot de-duplicates on
email + url.

Usage: python provision-uptime-monitor.py [--url https://...] [--email a@b.c]
"""
import argparse
import hashlib
import json
import urllib.parse
import urllib.request

API = "https://api.uptimerobot.com/agentic/agent-monitor"
DEFAULT_URL = "https://digibitshop.ir/health/live"
DEFAULT_EMAIL = "digibitshop.ir@gmail.com"


def post(url, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data else "GET")
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.loads(res.read().decode())


def solve(nonce, difficulty):
    counter = 0
    while True:
        h = hashlib.sha256(f"{nonce}|{counter}".encode()).digest()
        bits = 0
        for byte in h:
            bits += 8 if byte == 0 else 8 - byte.bit_length()
            if byte:
                break
        if bits >= difficulty:
            return counter
        counter += 1


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default=DEFAULT_URL)
    parser.add_argument("--email", default=DEFAULT_EMAIL)
    args = parser.parse_args()

    query = urllib.parse.urlencode({"email": args.email, "url": args.url})
    challenge = post(f"{API}/challenge?{query}")
    difficulty = int(challenge["difficulty"])
    print(f"challenge: difficulty={difficulty}, solving...")
    counter = solve(challenge["nonce"], difficulty)

    result = post(API, {
        "email": args.email,
        "url": args.url,
        "nonce": challenge["nonce"],
        "timestamp": challenge["timestamp"],
        "counter": counter,
        "signature": challenge["signature"],
    })
    print(json.dumps(result, indent=2))
    print(f"\nNow open the activation email sent to {args.email} and click the confirm button.")


if __name__ == "__main__":
    main()
