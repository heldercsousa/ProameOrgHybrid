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

    def _catalog(self, *slugs):
        path = os.path.join(self.root, self.m.CATALOG_FILE)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write("".join(f'<div class="comp-info" data-pattern="{s}"></div>' for s in slugs))

    def _check(self, path, **tool_input):
        return self._run("check", "Edit" if "new_string" in tool_input else "Write",
                         {"file_path": path, **tool_input})

    def test_known_pattern_is_allowed(self):
        self._consult_all()
        self._catalog("button", "confirm-dialog")
        self.assertEqual("", self._check("Docs/Benchmark/prototype/v5/js/ui.js",
                                         new_string="openDialog({ pattern: 'confirm-dialog' })"))
        self.assertEqual("", self._check("Docs/Benchmark/prototype/v5/index.html",
                                         content='<a data-pattern="button">'))

    def test_unknown_pattern_is_denied_with_its_name(self):
        self._consult_all()
        self._catalog("button")
        for ti in [{"new_string": '<div data-pattern="stepper">'},
                   {"new_string": "n.dataset.pattern = 'stepper';"},
                   {"edits": [{"new_string": "pattern: 'stepper',"}]},
                   {"new_string": "n.setAttribute('data-pattern', 'stepper');"},
                   {"new_string": "n.dataset['pattern'] = `stepper`;"},
                   {"new_string": '<div data-pattern="Stepper">'}]:
            out = self._check("Docs/Benchmark/prototype/v5/js/pages/x.js", **ti)
            self.assertIn('"deny"', out, ti)
            self.assertIn("stepper", out.lower())
            self.assertIn("catalog first", out)

    def test_patterns_map_rows_are_checked(self):
        self._consult_all()
        self._catalog("button")
        out = self._check("Docs/Benchmark/prototype/v5/js/patterns.js",
                          content="const MAP = [\n  ['.btn', 'button'],\n  ['.step', 'stepper'],\n"
                                  "  [\".tiles[data-kind='x']\", \"tiles\"],\n];")
        self.assertIn("stepper", out)
        self.assertIn("tiles", out)
        self.assertNotIn("button,", out)

    def test_pattern_option_only_counts_in_prototype_js(self):
        self.assertEqual(set(), self.m.used_patterns(
            "src/proame.ui/pages/x.razor", "Mask(new() { pattern: 'cpf' })"))
        self.assertEqual({"cpf"}, self.m.used_patterns(
            "docs/benchmark/prototype/v5/js/x.js", "openDialog({ pattern: 'cpf' })"))

    def test_catalog_edit_never_blocked_by_pattern_rule(self):
        self._consult_all()
        self._catalog("button")
        self.assertEqual("", self._check(r"C:\r\Docs\Benchmark\prototype\identity\catalog.html",
                                         new_string='<div class="comp-info" data-pattern="stepper">'))

    def test_missing_catalog_fails_open(self):
        self._consult_all()
        self.assertEqual("", self._check("Docs/Benchmark/prototype/v5/js/x.js",
                                         new_string='data-pattern="anything"'))

    def test_router_regex_pattern_is_not_a_slug(self):
        self.assertEqual(set(), self.m.used_patterns(
            "docs/benchmark/prototype/v5/js/router.js", "{ pattern: new RegExp(`^${s}$`) }"))
        self.assertEqual(set(), self.m.used_patterns(
            "docs/benchmark/prototype/v5/checks/catalog-checks.js",
            """html.matchAll(/data-pattern="([^"]+)"/g); `data-pattern="${n.dataset.pattern}"`"""))

    def test_bad_payload_fails_open(self):
        with mock.patch("sys.stdin", io.StringIO("not json")):
            self.assertEqual(0, self.m.main("check"))


if __name__ == "__main__":
    unittest.main()
