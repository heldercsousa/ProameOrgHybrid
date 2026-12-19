import io
import json
import os
import shutil
import tempfile
import unittest
from contextlib import redirect_stdout
from unittest import mock


def _load():
    import importlib.util
    path = os.path.join(os.path.dirname(__file__), "..", "design-gate.py")
    spec = importlib.util.spec_from_file_location("design_gate", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class DesignGateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.m = _load()

    def setUp(self):
        self.root = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.root, ignore_errors=True)

    def _run(self, mode, tool_name, tool_input, cwd=None):
        payload = {"session_id": "s1", "cwd": cwd or self.root,
                   "tool_name": tool_name, "tool_input": tool_input}
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO(json.dumps(payload))), \
                mock.patch.dict(os.environ, {"CLAUDE_PROJECT_DIR": self.root}), redirect_stdout(out):
            self.m.main(mode)
        return out.getvalue()

    def _edit(self, path):
        return self._run("check", "Edit", {"file_path": path, "new_string": "x"})

    def _consult_all(self):
        self._run("log", "Read", {"file_path": r"C:\r\Docs\Benchmark\prototype\identity\catalog.html"})
        self._run("log", "Read", {"file_path": "Docs/Management/cross-cutting/"
                                  "prototype-v5-cerrado-catalog-pairwise-admin-public/design.md"})
        self._run("log", "Skill", {"skill": "ui-visual"})
        self._run("log", "mcp__context7__query-docs", {"query": "md3"})
        self._run("log", "mcp__mudblazor__get_component_detail", {})
        self._run("log", "Skill", {"skill": "design:design-system"})

    def test_visual_paths(self):
        for p in [r"C:\r\Docs\Benchmark\prototype\styles.css",
                  "Docs/Benchmark/prototype/app.js",
                  "Docs/Benchmark/prototype/identity/catalog.html",
                  "src/Proame.UI/Pages/Home.razor",
                  "src/Proame.UI/Pages/Home.razor.css",
                  "src/Proame.UI/Theme/ProameTheme.cs"]:
            self.assertTrue(self.m.is_visual(p), p)
        for p in ["src/Proame.UI/Pages/Home.razor.cs", "src/Proame.Api/Program.cs",
                  "Docs/Management/BACKLOG.md", ""]:
            self.assertFalse(self.m.is_visual(p), p)

    def test_blocks_visual_edit_without_consultations(self):
        out = self._edit("Docs/Benchmark/prototype/styles.css")
        self.assertIn('"deny"', out)
        self.assertIn("ui-visual", out)

    def test_partial_consultation_still_blocks_and_lists_only_missing(self):
        self._run("log", "Skill", {"skill": "ui-visual"})
        out = self._edit("src/Proame.UI/Pages/Home.razor")
        self.assertIn('"deny"', out)
        self.assertNotIn("run the ui-visual skill", out)
        self.assertIn("MudBlazor", out)

    def test_allows_after_all_consultations(self):
        self._consult_all()
        self.assertEqual("", self._edit("Docs/Benchmark/prototype/styles.css"))

    def test_non_visual_edit_never_blocked(self):
        self.assertEqual("", self._edit("src/Proame.Api/Program.cs"))

    def test_session_reminds_only_off_opus(self):
        for model, expect in [("claude-sonnet-5-5", True), ("claude-opus-5-5", False), ("", False)]:
            out = io.StringIO()
            payload = json.dumps({"session_id": "s1", "cwd": self.root, "model": model})
            with mock.patch("sys.stdin", io.StringIO(payload)), redirect_stdout(out):
                self.m.main("session")
            self.assertEqual(expect, "latest Opus" in out.getvalue(), model)

    def test_deny_is_pretooluse_json_and_names_the_skill_tool(self):
        out = json.loads(self._edit("src/Proame.UI/Theme/ProameTheme.cs"))
        hso = out["hookSpecificOutput"]
        self.assertEqual("PreToolUse", hso["hookEventName"])
        self.assertEqual("deny", hso["permissionDecision"])
        self.assertIn("Skill tool", hso["permissionDecisionReason"])

    def test_razor_css_is_gated(self):
        self.assertIn('"deny"', self._edit(r"C:\r\src\Proame.UI\Pages\Home.razor.css"))

    def test_state_follows_project_dir_not_cwd(self):
        sub = os.path.join(self.root, "src", "Proame.UI")
        os.makedirs(sub)
        self._consult_all()
        out = self._run("check", "Edit", {"file_path": "src/Proame.UI/Pages/Home.razor"}, cwd=sub)
        self.assertEqual("", out)
        self.assertFalse(os.path.exists(os.path.join(sub, ".claude")))

    def test_corrupt_state_is_ignored_and_logging_recovers(self):
        state = os.path.join(self.root, ".claude", "session-state")
        os.makedirs(state)
        with open(os.path.join(state, "design-s1.log"), "wb") as f:
            f.write(b"\xff\xfe garbage\n")
        self._consult_all()
        self.assertEqual("", self._edit("Docs/Benchmark/prototype/styles.css"))

    def test_log_appends_so_concurrent_writers_keep_keys(self):
        self._run("log", "Skill", {"skill": "ui-visual"})
        self._run("log", "mcp__context7__query-docs", {})
        path = os.path.join(self.root, ".claude", "session-state", "design-s1.log")
        with open(path, encoding="utf-8") as f:
            self.assertEqual(["ui-visual", "context7"], f.read().split())

    def test_bad_payload_fails_open(self):
        with mock.patch("sys.stdin", io.StringIO("not json")):
            self.assertEqual(0, self.m.main("check"))


if __name__ == "__main__":
    unittest.main()
