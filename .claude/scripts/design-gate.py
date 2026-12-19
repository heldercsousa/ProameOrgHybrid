#!/usr/bin/env python
"""Design gate: visual edits need the design consultations first (guidelines group, 2026-12-19).

  design-gate.py session SessionStart: remind when the model is not Opus.
  design-gate.py log    PostToolUse: record a consultation for this session.
  design-gate.py check  PreToolUse on Write/Edit/MultiEdit: deny a visual edit until every
                        required consultation is in this session's log.

State: $CLAUDE_PROJECT_DIR/.claude/session-state/design-<session_id>.log, one key per line
(git-ignored). Fail-open on bad input.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from hook_out import deny  # noqa: E402

CATALOG = "docs/benchmark/prototype/identity/catalog.html"
CATALOG_FILE = os.path.join("Docs", "Benchmark", "prototype", "identity", "catalog.html")
DESIGN = "prototype-v5-cerrado-catalog-pairwise-admin-public/design.md"

# key -> (pt of the deny message, predicate on (tool_name, tool_input))
REQUIRED = {
    "catalog": ("read the catalog (" + CATALOG + ")",
                lambda t, i: t in ("Read", "Grep") and CATALOG in _path(i)),
    "design": ("read design.md §3 (" + DESIGN + ")",
               lambda t, i: t in ("Read", "Grep") and DESIGN in _path(i)),
    "ui-visual": ("run the ui-visual skill",
                  lambda t, i: t == "Skill" and _skill(i) == "ui-visual"),
    "context7": ("query Context7 (Material Design 3)",
                 lambda t, i: t.startswith("mcp__context7__")),
    "mudblazor": ("query the MudBlazor MCP",
                  lambda t, i: t.startswith("mcp__mudblazor__")),
    "design-skill": ("run a design:* skill (design-system, design-critique or accessibility-review)",
                     lambda t, i: t == "Skill" and _skill(i).startswith("design:")),
}

_VISUAL = re.compile(
    r"(^|/)docs/benchmark/prototype/.+\.(html|css|js)$"
    r"|(^|/)src/proame\.ui/.+\.(razor|razor\.css|css)$"
    r"|(^|/)src/proame\.ui/theme/.+\.cs$")


def _path(tool_input) -> str:
    p = tool_input.get("file_path") or tool_input.get("path") or ""
    return p.replace("\\", "/").lower()


def _skill(tool_input) -> str:
    return (tool_input.get("skill") or "").strip().lstrip("/").lower()


def is_visual(path: str) -> bool:
    return bool(_VISUAL.search(path.replace("\\", "/").lower()))


def matched_keys(tool_name: str, tool_input) -> list:
    return [k for k, (_, pred) in REQUIRED.items() if pred(tool_name, tool_input)]


def missing(done) -> list:
    return [msg for k, (msg, _) in REQUIRED.items() if k not in done]


def _state_file(data) -> str:
    # The project dir is stable; the payload cwd moves with every `cd`.
    root = os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or "."
    sid = re.sub(r"[^A-Za-z0-9_-]", "", data.get("session_id") or "unknown")
    return os.path.join(root, ".claude", "session-state", f"design-{sid}.log")


def _load(path) -> set:
    """One key per line; appends from parallel PostToolUse hooks never overwrite each other."""
    try:
        with open(path, encoding="utf-8", errors="ignore") as f:
            return {line.strip() for line in f} & REQUIRED.keys()
    except OSError:
        return set()


# Pattern names an edit adds: data-pattern="x", dataset.pattern = 'x', setAttribute('data-pattern', 'x');
# in prototype JS also openDialog({ pattern: 'x' }) and the ['.selector', 'x'] rows of v5/js/patterns.js.
# A name is word characters and dashes, so a regex such as data-pattern="([^"]+)" is not read as one.
_Q = r"""["'`]"""
_SLUG = _Q + r"([\w-]+)" + _Q
_USES = re.compile(r"data-pattern\s*=\s*" + _SLUG
                   + r"|dataset(?:\.pattern|\[\s*" + _Q + r"pattern" + _Q + r"\s*\])\s*=\s*" + _SLUG
                   + r"|setAttribute\(\s*" + _Q + r"data-pattern" + _Q + r"\s*,\s*" + _SLUG)
_OPTION = re.compile(r"\bpattern\s*:\s*" + _SLUG)
_MAP_ROW = re.compile(r"\[\s*" + _Q + r"[^\n]*?" + _Q + r"\s*,\s*" + _SLUG + r"\s*\]")
_CATALOG_SLUG = re.compile(r"""data-pattern="([^"]+)\"""")


def _new_text(tool_input) -> str:
    parts = [tool_input.get("content") or "", tool_input.get("new_string") or ""]
    parts += [(e or {}).get("new_string") or "" for e in tool_input.get("edits") or []]
    return "\n".join(parts)


def used_patterns(path: str, text: str) -> set:
    found = {g for m in _USES.finditer(text) for g in m.groups() if g}
    if "/prototype/" in path and path.endswith(".js"):
        found |= set(_OPTION.findall(text))
    if path.endswith("/v5/js/patterns.js"):
        found |= set(_MAP_ROW.findall(text))
    return found


def catalog_patterns(data):
    """Slugs in the catalog, or None when it cannot be read (fail-open)."""
    root = os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or "."
    try:
        with open(os.path.join(root, CATALOG_FILE), encoding="utf-8") as f:
            return set(_CATALOG_SLUG.findall(f.read()))
    except OSError:
        return None


def main(mode: str) -> int:
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0
    tool_name = data.get("tool_name") or ""
    tool_input = data.get("tool_input") or {}
    state = _state_file(data)

    if mode == "session":
        model = (data.get("model") or "").lower()
        if model and "opus" not in model:
            print(f"Design gate: this session runs on {model}. PROAME design, UI/UX and guideline "
                  "work runs on the latest Opus (/model opus); say so before starting such work.")
        return 0

    if mode == "log":
        keys = matched_keys(tool_name, tool_input)
        if keys:
            os.makedirs(os.path.dirname(state), exist_ok=True)
            with open(state, "a", encoding="utf-8") as f:
                f.write("".join(k + "\n" for k in keys))
        return 0

    if mode == "check" and is_visual(_path(tool_input)):
        todo = missing(_load(state))
        if todo:
            deny("Design gate: before a visual edit, this session must still "
                 + "; ".join(todo)
                 + ". Run skills through the Skill tool (a slash command typed by the user is not "
                   "logged). Decide the pattern in the catalog first and audit its siblings. "
                   "Wording-only or logic-only edits to these files still need the gate.")
            return 0
        path = _path(tool_input)
        if not path.endswith(CATALOG):
            known = catalog_patterns(data)
            unknown = sorted(used_patterns(path, _new_text(tool_input)) - known) if known is not None else []
            if unknown:
                deny("Design gate: pattern " + ", ".join(unknown) + " is not in the catalog ("
                     + CATALOG + "). Decide and write the pattern in the catalog first, with its "
                     "data-pattern name, then use it here.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else ""))
