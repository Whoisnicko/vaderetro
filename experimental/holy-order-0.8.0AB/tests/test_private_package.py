from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

spec = spec_from_file_location("private_package", Path(__file__).resolve().parents[1] / "scripts" / "package-private.py")
pack = module_from_spec(spec)
spec.loader.exec_module(pack)


class PackageTests(unittest.TestCase):
    def test_labels_are_portable_and_strict(self):
        self.assertEqual(pack.build_label("0.8.0AB"), "0.8.0AB")
        for label in ("../../elsewhere", "0.8.0AB.zip", "-publish", ""):
            with self.assertRaises(ValueError):
                pack.build_label(label)

    def test_packaging_is_deterministic_and_rejects_manifest_mismatch(self):
        with TemporaryDirectory() as tmp:
            dist = Path(tmp)
            lock = b"test lockfile"
            html = b"<html>test archive</html>"
            notice = b"example notice"
            info = {
                "schema": 1, "scope": "private_local_review_only", "productionApproved": False,
                "sourceDependencyLockSHA256": pack.digest(lock),
                "artifacts": [{"file": f, "sha256": pack.digest(html), "bytes": len(html)} for f in sorted(pack.HTML)],
                "bundledNotices": [{"file": "THREE-LICENSE.txt", "sha256": pack.digest(notice)}],
            }
            for f in pack.HTML:
                (dist / f).write_bytes(html)
            (dist / "THREE-LICENSE.txt").write_bytes(notice)
            (dist / pack.MANIFEST).write_text(json.dumps(info), encoding="utf-8")
            files = pack.verify_files(dist, lock)
            a, b = dist / "a.zip", dist / "b.zip"
            pack.make_zip(a, files)
            pack.make_zip(b, dict(reversed(list(files.items()))))
            self.assertEqual(a.read_bytes(), b.read_bytes())
            (dist / sorted(pack.HTML)[0]).write_bytes(b"wrong bytes")
            with self.assertRaisesRegex(ValueError, "no coincide"):
                pack.verify_files(dist, lock)
            with self.assertRaisesRegex(ValueError, "lockfile"):
                pack.verify_files(dist, b"wrong lock")
            with ZipFile(a) as z:
                self.assertIsNone(z.testzip())

    def test_rejects_voice_in_source_archive(self):
        with TemporaryDirectory() as tmp:
            archive = Path(tmp) / "source.zip"
            files = {"vaderetro/package-lock.json": b"source", "vaderetro/docs/BETA_ACCEPTANCE.md": b"source"}
            pack.make_zip(archive, files)
            pack.verify_source(archive.read_bytes())
            pack.make_zip(archive, {**files, "vaderetro/.local-voice/vosk.js": b"must not be shared"})
            with self.assertRaisesRegex(ValueError, "excluido"):
                pack.verify_source(archive.read_bytes())


if __name__ == "__main__":
    unittest.main()
