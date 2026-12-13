#!/usr/bin/env python
"""Pre-commit check: git-tracked `Docs/` files and Proame.sln entries must match.

Run from `.claude/githooks/pre-commit` as `python .claude/scripts/process_checks.py --staged`.
It catches moves and deletes; the PostToolUse hook only registers files created with `Write`.
Exit 1 with one message per problem; exit 0 otherwise. Bypass: `git commit --no-verify`.
"""
import re
import subprocess
import sys

_SLN_ENTRY = re.compile(r"(Docs/[^=\r\n]+?) = ")


def check_sln(tracked_docs, sln_text):
    registered = set(_SLN_ENTRY.findall(sln_text.replace("\\", "/")))
    tracked = set(tracked_docs)
    problems = []
    for f in sorted(tracked - registered):
        problems.append(f"sln: '{f}' is tracked but not registered in Proame.sln "
                        "(add it to the matching Solution Folder).")
    for f in sorted(registered - tracked):
        problems.append(f"sln: Proame.sln still lists '{f}' but the file no longer exists "
                        "(moved or deleted - update the entry).")
    return problems


def _git(*args):
    r = subprocess.run(["git", "-c", "core.quotepath=false", *args], capture_output=True)
    return r.stdout.decode("utf-8", errors="replace")


def run_staged():
    staged = _git("diff", "--cached", "--name-only", "--diff-filter=ACMRD").splitlines()
    if not any(p.startswith("Docs/") or p == "Proame.sln" for p in staged):
        return []
    tracked = [p for p in _git("ls-files", "Docs").splitlines() if p]
    return check_sln(tracked, _git("show", ":Proame.sln").lstrip("﻿"))


def main():
    if "--staged" not in sys.argv:
        print(__doc__)
        return 0
    problems = run_staged()
    if problems:
        print("process-checks: FAILED")
        for p in problems:
            print("  " + p)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
