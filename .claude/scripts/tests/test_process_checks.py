import os
import unittest


def _load():
    import importlib.util
    path = os.path.join(os.path.dirname(__file__), "..", "process_checks.py")
    spec = importlib.util.spec_from_file_location("process_checks", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


BS = chr(92)


class SlnCheck(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.m = _load()

    def _sln(self, *paths):
        return "\n".join("\t\t" + p.replace("/", BS) + " = " + p.replace("/", BS) for p in paths)

    def test_registered_matches_tracked_passes(self):
        self.assertEqual([], self.m.check_sln(["Docs/a.md"], self._sln("Docs/a.md")))

    def test_unregistered_file_fails(self):
        out = self.m.check_sln(["Docs/a.md", "Docs/b.md"], self._sln("Docs/a.md"))
        self.assertEqual(1, len(out))
        self.assertIn("Docs/b.md", out[0])

    def test_deleted_or_moved_file_still_listed_fails(self):
        out = self.m.check_sln(["Docs/new.md"], self._sln("Docs/new.md", "Docs/old.md"))
        self.assertEqual(1, len(out))
        self.assertIn("Docs/old.md", out[0])


if __name__ == "__main__":
    unittest.main()
