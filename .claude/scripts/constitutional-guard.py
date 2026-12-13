#!/usr/bin/env python
"""PreToolUse blocking guard: no native dialogs (CLAUDE.md hard constraint).

Blocks a Write/Edit that would INTRODUCE a native-dialog call into a code file:
MAUI DisplayAlert / DisplayActionSheet / DisplayPromptAsync, and JS alert /
confirm / prompt reached through IJSRuntime in Razor files. Use MudDialog /
MudMessageBox via IDialogService instead.

- Only the NEW text is scanned, so unrelated edits to a file are not blocked.
- Only the call form `Name(` matches, so prose mentioning the API passes.
- Fail-open: an unreadable payload exits 0. Blocks with exit code 2.
"""
import json
import re
import sys

_FORBIDDEN = re.compile(r"\bDisplay(?:Alert|ActionSheet|PromptAsync)\s*\(")
_CODE_SUFFIXES = (".cs", ".xaml", ".razor", ".razor.css")
_RAZOR_SUFFIXES = (".razor", ".razor.cs", ".razor.css")

# Dialog name as first argument, or smuggled inside an eval string.
_JS_DIALOG = re.compile(
    r"\bInvoke(?:Void)?Async\s*(?:<[^>]*>)?\s*\(\s*"
    r"(?:\"(?:window\.)?(?:alert|confirm|prompt)\"|"
    r"\"eval\"\s*,\s*\"(?:window\.)?(?:alert|confirm|prompt)\s*\()")


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0

    tool_input = data.get("tool_input", {}) or {}
    file_path = (tool_input.get("file_path") or "").replace("\\", "/")
    if not file_path.endswith(_CODE_SUFFIXES):
        return 0

    fragments = [tool_input.get("content"), tool_input.get("new_string")]
    fragments += [e.get("new_string") for e in tool_input.get("edits", []) or []
                  if isinstance(e, dict)]

    is_razor = file_path.endswith(_RAZOR_SUFFIXES)
    for text in fragments:
        if not isinstance(text, str):
            continue
        match = _FORBIDDEN.search(text)
        if not match and is_razor:
            match = _JS_DIALOG.search(text)
        if match:
            sys.stderr.write(
                f"BLOCKED: native dialog (`{match.group(0)[:60]}`) in {file_path}.\n"
                f"Use MudDialog / MudMessageBox via IDialogService "
                f"(CLAUDE.md hard constraint).\n")
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
