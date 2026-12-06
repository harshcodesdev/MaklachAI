#!/usr/bin/env python3
"""Check tracked and unignored files for common credential literals; never print values.

This lightweight guard supplements provider/GitHub secret scanning. It cannot
recognize every secret or establish whether a credential is active.
"""
import re
import subprocess
import sys
from pathlib import Path

PATTERNS = {
    "Stripe API key": r"sk_(?:live|test)_[A-Za-z0-9]{16,}",
    "Stripe webhook secret": r"whsec_[A-Za-z0-9]{16,}",
    "Google OAuth secret": r"GOCSPX-[A-Za-z0-9_-]{10,}",
    "AWS access key": r"AKIA[A-Z0-9]{16}",
    "private key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "hosted PostgreSQL credential": r"postgres(?:ql)?://[^\s/:]+:[^\s@]+@(?!localhost|127\.0\.0\.1|db:)[^\s\"']+",
    "literal application secret": r"(?m)^[ \t]*-?[ \t]*(?:ULTRAVOX_API_KEY|AUTH_SECRET|NEXTAUTH_SECRET|TWILIO_AUTH_TOKEN|GOOGLE_CLIENT_SECRET|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET)[ \t]*[:=][ \t]*[\"']?[A-Za-z0-9_/.+=-]{20,}",
}


def findings(text):
    for kind, pattern in PATTERNS.items():
        for match in re.finditer(pattern, text):
            yield text.count("\n", 0, match.start()) + 1, kind


def main():
    root = Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())
    names = subprocess.check_output(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"], cwd=root
    ).decode().split("\0")
    count = 0
    for name in sorted(set(names) - {""}):
        path = root / name
        if not path.is_file() or path.is_symlink():
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for line, kind in findings(content):
            print(f"{name}:{line}: possible {kind} (value redacted)")
            count += 1
    print(f"Secret literal check: {count} finding(s).")
    return bool(count)


if __name__ == "__main__":
    sys.exit(main())
