#!/usr/bin/env python3
"""Replace literal credentials in opencode.json with {env:...} references.

Never prints the values it removes — only counts.
Usage: python3 scripts/scrub-secrets.py [--check]
Exit code: --check returns 1 when a literal credential is found, 0 when clean.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "opencode.json"

RULES = [
    # GitHub classic/pat tokens in any string (header values included)
    (re.compile(r"Bearer\s+gh[pousr]_[A-Za-z0-9_]{20,}"), "Bearer {env:GITHUB_TOKEN}"),
    (re.compile(r"gh[pousr]_[A-Za-z0-9_]{20,}"), "{env:GITHUB_TOKEN}"),
    # Penpot user token lives in a query string
    (re.compile(r"userToken=eyJ[A-Za-z0-9._\-]+"), "userToken={env:PENPOT_TOKEN}"),
    # OpenAI-style keys
    (re.compile(r"sk-[A-Za-z0-9_\-]{20,}"), "{env:OPENAI_API_KEY}"),
    # Slack bot tokens
    (re.compile(r"xox[abprs]-[A-Za-z0-9\-]{10,}"), "{env:SLACK_TOKEN}"),
    # Database URIs with a literal userinfo password (skips existing {env:...} refs)
    (re.compile(r"://([^/\s:@]+):[^@\s{]+@"), r"://\1:{env:DB_PASSWORD}@"),
    # Literal --pass values in CLI arg arrays (skips existing {env:...} refs)
    (re.compile(r'("--pass",\s*")[^"{]+(")'), r"\1{env:MYSQL_PASSWORD}\2"),
]

FIGMA_KEY_RE = re.compile(r'"figma"\s*:\s*\{')
CLIENT_SECRET_RE = re.compile(r'("clientSecret"\s*:\s*")(?!\{env:)([^"]+)(")')


def _object_span(text: str, open_index: int) -> tuple[int, int] | None:
    """Return the (start, end) span of the JSON object at open_index, string-aware."""
    depth = 0
    in_str = False
    esc = False
    for i in range(open_index, len(text)):
        c = text[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            continue
        if c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return open_index, i + 1
    return None


def scrub_figma_secret(text: str) -> tuple[str, int]:
    """Replace literal clientSecret values only inside top-level "figma" MCP blocks."""
    total = 0
    pos = 0
    while True:
        match = FIGMA_KEY_RE.search(text, pos)
        if not match:
            return text, total
        span = _object_span(text, match.end() - 1)
        if span is None:
            return text, total
        start, end = span
        block, n = CLIENT_SECRET_RE.subn(
            r"\1{env:FIGMA_CLIENT_SECRET}\3", text[start:end]
        )
        if n:
            text = text[:start] + block + text[end:]
            total += n
        pos = start + len(block)


def has_figma_secret(text: str) -> bool:
    return scrub_figma_secret(text)[1] > 0


def main() -> int:
    check = "--check" in sys.argv
    text = TARGET.read_text(encoding="utf-8", errors="replace")
    text, total = scrub_figma_secret(text)
    if total:
        print(
            f"{'would replace' if check else 'replaced'} {total}x figma clientSecret -> "
            "{env:FIGMA_CLIENT_SECRET}"
        )
    for pattern, replacement in RULES:
        text, n = pattern.subn(replacement, text)
        if n:
            print(f"{'would replace' if check else 'replaced'} {n}x {pattern.pattern[:32]}… -> {replacement}")
            total += n
    if total and not check:
        TARGET.write_text(text, encoding="utf-8")
    if not total:
        print("clean: no literal credentials found")
        return 0
    return 1 if check else 0


if __name__ == "__main__":
    raise SystemExit(main())
