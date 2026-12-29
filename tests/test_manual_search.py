import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from hooks import manual_search as m


class IndexTests(unittest.TestCase):
    def test_only_linked_product_sites(self):
        self.assertEqual(set(m.MANUALS), {"stepfoc", "spectral", "parol6", "msg", "ssg48"})

    def test_alias_decides_the_release_and_unsafe_names_fail(self):
        older = {"version": "112", "aliases": []}
        current = {"version": "1.1", "aliases": ["latest"]}
        self.assertEqual(m.releases([older, current]), ["1.1", "112"])
        for bad in ([older], [current, current], [current, dict(older, version="../x")]):
            with self.assertRaises(ValueError):
                m.releases(bad)

    def test_only_relative_destinations(self):
        for bad in ("//other", "javascript:x", "%2F%2Fhost", "../par6", r"path\evil", "%2e%2e/internal"):
            with self.assertRaises(ValueError):
                m.check_location(bad)
        m.check_location("Some%20page/#link")

    def test_html_is_text_and_duplicate_sections_are_removed(self):
        item = {"location":"a/#b", "title":"<b>CAN</b>", "text":"<script>bad()</script><p>A &amp; B</p>"}
        self.assertEqual(m.entries({"docs":[item,item]}), [["a/#b", "CAN", "A & B"]])
        self.assertNotIn("<", m.js("</script>"))
        with self.assertRaises(ValueError):
            m.entries({"docs":[]})

    def test_gui_uses_real_heading_ids(self):
        page = m.Sections(split=True)
        page.feed('<h1>Title</h1><p>text</p><h2 id="my-id">A <code>B</code></h2><p>Photo</p>')
        self.assertEqual(page.sections[-1][0], "#my-id")
        self.assertEqual(m.compact(page.sections[-1][1]), "A B")

    def test_static_packs_and_no_cross_release_metadata(self):
        def read(repo, url):
            if url == "versions.json":
                return [{"version":"111", "aliases":[]}, {"version":"112","aliases":["latest"]}]
            if "protocol" in url:
                key = "stepfoc" if repo == "STEPFOC-docs" else "spectral"
                return {"firmware":"V112", "commit":tables[key]["commit"][:12]}
            return {"docs":[{"location": "", "title":url}]}

        tables = json.loads((m.ROOT / "firmware-reference.json").read_text(encoding="utf-8"))
        facts = tables["stepfoc"]
        with tempfile.TemporaryDirectory() as d, patch.object(m, "snapshot", read):
            catalog = m.build(Path(d), {}, "local")
            self.assertEqual(len(catalog), 5)
            for entry in catalog:
                current, old = entry["packs"]
                self.assertEqual(current["version"], "112")
                self.assertNotIn("PARAM_", (Path(d)/old["file"]).read_text())
                self.assertNotIn("PARAM_", (Path(d)/current["file"]).read_text())
        self.assertIsNone(m.verified_facts("stepfoc", "999", [], read, "fixture"))
        with self.assertRaises(ValueError):
            m.verified_facts("stepfoc", facts["version"], [],
                             lambda *_: {"firmware":"V"+facts["version"],"commit":"000000000000"}, "fixture")
