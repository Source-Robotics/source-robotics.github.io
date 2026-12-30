from datetime import date
import hashlib
import unittest

from hooks import release_catalog as rc


class ReleaseCatalog(unittest.TestCase):
    def setUp(self):
        self.payload = b"example for a tagged build"
        self.meta = dict(version="V112", firmware="stepfoc-firmware-V112.bin", target="STM32F103CB",
                         app_base_address="0x08003000", commit="a" * 40, size=len(self.payload),
                         sha256=hashlib.sha256(self.payload).hexdigest())
        self.protocol = {"firmware": "V112", "commit": "a" * 12}

    def test_binary_matches_driver_and_can_source(self):
        binary = rc.image("stepfoc", "112", self.meta, self.payload, self.protocol)
        self.assertTrue(binary["url"].endswith("/V112/stepfoc-firmware-V112.bin"))
        for change in (dict(size=0), dict(sha256="0"*64), dict(commit="0"*40), dict(version="V111"),
                       dict(target="other"), dict(app_base_address="0"), dict(firmware="../file.bin")):
            with self.subTest(change=change), self.assertRaises(ValueError):
                rc.image("stepfoc", "112", {**self.meta, **change}, self.payload, self.protocol)
        with self.assertRaises(ValueError):
            rc.image("spectral", "112", self.meta, self.payload, self.protocol)
        with self.assertRaises(ValueError):
            rc.image("stepfoc", "112", self.meta, self.payload, dict(self.protocol, firmware="V111"))

    def test_release_and_gripper_revision_are_separate(self):
        day = date(2026, 12, 13)
        pins = dict(docs_version="1.2", firmware=dict(tag="V112", version="112", released=day,
                    repository=rc.GH + rc.REPOS["stepfoc"]))
        row = dict(firmware="112", date=day, python="1.22 or newer", bootloader="required",
                   gripper="V1.2, V1.1 (not run on 112 yet)")
        item = rc.product("msg", pins, {"rows": [row]})
        self.assertEqual(item["docs"], "1.2")
        self.assertEqual(item["releases"][0]["boards"], ["V1.2", "V1.1"])
        for rows in ([dict(row, date="not released yet")], [dict(row, date=date(2026, 12, 12))],
                     [dict(row, firmware="111")], [row, row]):
            with self.assertRaises(ValueError):
                rc.product("msg", pins, {"rows": rows})

    def test_ambiguous_ranges_and_untrusted_versions_fail_closed(self):
        self.assertEqual(rc.software("0.2.6 to 0.9.1")["max"], "0.9.1")
        with self.assertRaises(ValueError):
            rc.software("unknown")
        with self.assertRaises(ValueError):
            rc.software("1.24 or newer", "1.23")
        for value in ("../main", "latest", "112/../../", "112?x"):
            with self.assertRaises(ValueError):
                rc.number(value)
