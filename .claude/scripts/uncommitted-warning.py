"""Stop hook: tell the user when the working tree has uncommitted changes. Never blocks."""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hook_out  # noqa: E402


def main() -> int:
    try:
        r = subprocess.run(["git", "status", "--porcelain"],
                           cwd=os.environ.get("CLAUDE_PROJECT_DIR", "."),
                           capture_output=True, text=True, timeout=15)
        if r.stdout.strip():
            hook_out.system_message("UNCOMMITTED CHANGES - build + test, then commit.")
    except Exception:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
