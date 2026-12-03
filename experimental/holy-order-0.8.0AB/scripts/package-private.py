"""Rebuild and archive a private preview locally. No publishing or installs."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = "VADE_RETRO_PREVIEW_MANIFEST.json"
HTML = frozenset({
    "VADE_RETRO_0.8.0A_Laboratorio.html", "VADE_RETRO_0.8.0B_Banco_de_clases.html",
    "VADE_RETRO_0.8.0E_Abadia_del_Silencio.html", "VADE_RETRO_0.8.0L_Galeria_Orden.html",
    "VADE_RETRO_P1_Prototipo_Hospital.html", "VADE_RETRO_P1_Prototipo_Mansion.html",
})
DOCS = (
    "PRIVATE_PREVIEW_REVIEW.md", "LOCAL_RESTART.md", "ABBEY_PLAYTEST.md", "QA_EVIDENCE.md",
    "STATUS.md", "ASSET_LICENSES.csv", "BETA_ACCEPTANCE.md", "ROADMAP_BETA.md",
)
BUILDS = (
    "build-lab.mjs", "build-standalone.mjs", "build-roles-preview.mjs", "build-abbey-preview.mjs",
    "build-hospital-preview.mjs", "build-mansion-preview.mjs", "build-roster-preview.mjs",
    "preview-manifest.mjs",
)
BANNED = {".git", "node_modules", ".local-voice", ".local-playwright", "node_modules.zip", "dist", "__pycache__"}


def digest(data):
    return sha256(data).hexdigest()


def build_label(value):
    if not re.fullmatch(r"0\.8\.0[A-Z]{1,3}", value):
        raise ValueError("Etiqueta privada inválida. Ejemplo: 0.8.0AB")
    return value


def verify_files(dist, lock):
    raw = (dist / MANIFEST).read_bytes()
    info = json.loads(raw)
    if (info["schema"] != 1 or info["scope"] != "private_local_review_only"
            or info["productionApproved"] is not False
            or info["sourceDependencyLockSHA256"] != digest(lock)):
        raise ValueError("El manifest no corresponde a esta entrega privada o lockfile.")
    files = {MANIFEST: raw}
    expected = [(info["artifacts"], HTML, True),
                (info["bundledNotices"], {"THREE-LICENSE.txt"}, False)]
    for entries, names, is_html in expected:
        if len(entries) != len(names) or {entry["file"] for entry in entries} != names:
            raise ValueError("Lista de archivos del manifest inesperada.")
        for entry in entries:
            name = entry["file"]
            content = (dist / name).read_bytes()
            if digest(content) != entry["sha256"] or is_html and len(content) != entry["bytes"]:
                raise ValueError(f"El archivo no coincide con el manifest: {name}")
            files[name] = content
    return files


def make_zip(path, files):
    with ZipFile(path, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(files.items()):
            item = ZipInfo(name, date_time=(2000, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            z.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as z:
        if z.testzip() or set(z.namelist()) != set(files):
            raise ValueError("El paquete jugable no se pudo verificar.")
        if any(z.read(name) != value for name, value in files.items()):
            raise ValueError("El contenido comprimido no coincide con el original.")


def verify_source(data):
    with ZipFile(BytesIO(data)) as z:
        if z.testzip() or not {"vaderetro/package-lock.json", "vaderetro/docs/BETA_ACCEPTANCE.md"} <= set(z.namelist()):
            raise ValueError("El paquete de fuentes no se pudo verificar.")
        for name in z.namelist():
            parts = name.rstrip("/").split("/")
            if (parts[0] != "vaderetro" or BANNED.intersection(parts)
                    or any(part == ".env" or part.startswith(".env.") for part in parts)
                    or parts[-1].endswith((".tar.gz", ".wav", ".mp3", ".ogg", ".wasm"))
                    or parts[-1] == "vosk.js"):
                raise ValueError(f"Archivo excluido del paquete de fuentes: {name}")


def run(label):
    build_label(label)
    git = lambda *args: subprocess.check_output(["git", *args], cwd=ROOT)
    if git("status", "--porcelain", "--untracked-files=normal").strip():
        raise RuntimeError("El proyecto debe quedar limpio y confirmado en Git antes de empaquetar.")
    commit = git("rev-parse", "HEAD").decode().strip()
    for script in BUILDS:
        subprocess.run(["node", "scripts/" + script], cwd=ROOT, check=True)
    if git("rev-parse", "HEAD").decode().strip() != commit or git("status", "--porcelain", "--untracked-files=normal").strip():
        raise RuntimeError("El checkout cambió durante el build. No se crearon ZIP nuevos.")
    dist = ROOT / "dist"
    files = verify_files(dist, (ROOT / "package-lock.json").read_bytes())
    files["EMPEZA_ACA.md"] = (ROOT / "EMPEZA_ACA.md").read_bytes()
    files.update({name: (ROOT / "docs" / name).read_bytes() for name in DOCS})
    source = git("archive", "--format=zip", "--prefix=vaderetro/", commit)
    verify_source(source)
    prefix = "VADE_RETRO_" + label
    play_name = prefix + "_Paquete_Jugable.zip"
    source_name = prefix + "_Fuentes.zip"
    receipt_name = prefix + "_Control.json"
    with TemporaryDirectory(dir=dist) as tmp:
        staging = Path(tmp)
        make_zip(staging / play_name, files)
        (staging / source_name).write_bytes(source)
        receipt = {
            "scope": "private_local_review_only", "productionApproved": False,
            "sourceCommit": commit, "manifestSHA256": digest(files[MANIFEST]),
            "sha256": {name: digest((staging / name).read_bytes()) for name in [source_name, play_name]},
        }
        (staging / receipt_name).write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
        for name in [source_name, play_name, receipt_name]:
            (staging / name).replace(dist / name)
    print(json.dumps(receipt, indent=2))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Uso: python scripts/package-private.py 0.8.0AB")
    try:
        run(sys.argv[1])
    except (KeyError, ValueError, OSError, RuntimeError, subprocess.SubprocessError) as error:
        raise SystemExit(str(error)) from None
