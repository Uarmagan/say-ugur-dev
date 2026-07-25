#!/usr/bin/env python3

from __future__ import annotations

import hashlib
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = REPO_ROOT / "public" / "fonts"
SOURCE_URL = (
    "https://raw.githubusercontent.com/cyrealtype/Lora-Cyrillic/"
    "v3.021/fonts/variable/Lora%5Bwght%5D.ttf"
)
SOURCE_SHA256 = "01d46508311124b2f7d7986cf914c5a889f0a1a6644e1a90d469aec648aeaa2e"
LICENSE_URL = (
    "https://raw.githubusercontent.com/cyrealtype/Lora-Cyrillic/v3.021/OFL.txt"
)
LICENSE_SHA256 = "1d9a970809ac804b582a6ce7f0ebc4e7fefcbfd7ff6299cad35ee656a21be716"
UNICODES = (
    "U+0020-007E,"
    "U+00C7,U+00E7,U+011E,U+011F,U+0130,U+0131,"
    "U+00D6,U+00F6,U+015E,U+015F,U+00DC,U+00FC"
)
FAMILY_NAME = "Hero Serif"
POSTSCRIPT_FAMILY = "HeroSerif"
REQUIRED_CODEPOINTS = {0x011E, 0x011F}
# The OFL reserves "Lora" as a whole word (FAQ 5.4), and the trademark in name
# ID 7 sits outside the licence entirely, so neither may survive the rename.
# Name IDs 0, 13 and 14 carry the copyright, the licence and its URL, which
# OFL clause 2 requires a modified version to keep.
FORBIDDEN_NAME_IDS = {1, 3, 4, 6, 7, 16, 25}
REQUIRED_NAME_IDS = {0, 13, 14}
WEIGHTS = {
    400: "Regular",
    600: "SemiBold",
}


def download(url: str, destination: Path, expected_sha256: str) -> None:
    urllib.request.urlretrieve(url, destination)
    digest = hashlib.sha256(destination.read_bytes()).hexdigest()
    if digest != expected_sha256:
        raise RuntimeError(
            f"SHA-256 mismatch for {url}: expected {expected_sha256}, got {digest}"
        )


def rename_font(font: TTFont, weight: int, subfamily: str) -> None:
    names = {
        1: FAMILY_NAME,
        2: subfamily,
        3: f"3.021;CYRE;{POSTSCRIPT_FAMILY}-{subfamily}",
        4: f"{FAMILY_NAME} {subfamily}",
        6: f"{POSTSCRIPT_FAMILY}-{subfamily}",
        16: FAMILY_NAME,
        17: subfamily,
    }
    name_table = font["name"]
    for name_id, value in names.items():
        name_table.setName(value, name_id, 3, 1, 0x409)
        name_table.setName(value, name_id, 1, 0, 0)

    # ID 7 is Cyreal's trademark on "Lora" and ID 25 is the variable-font name
    # prefix, which a static instance has no use for. Both still say "Lora".
    name_table.removeNames(nameID=7)
    name_table.removeNames(nameID=25)

    font["OS/2"].usWeightClass = weight
    font["head"].recalcTimestamp = False


def build_weight(source: Path, weight: int, subfamily: str, work_dir: Path) -> Path:
    instance_path = work_dir / f"hero-serif-{weight}.ttf"
    output_path = OUTPUT_DIR / f"hero-serif-{weight}.woff2"

    variable_font = TTFont(source, recalcTimestamp=False)
    instance = instantiateVariableFont(variable_font, {"wght": weight}, inplace=False)
    rename_font(instance, weight, subfamily)
    instance.save(instance_path, reorderTables=False)

    pyftsubset = Path(sys.executable).with_name("pyftsubset")
    if not pyftsubset.exists():
        path_command = shutil.which("pyftsubset")
        pyftsubset = Path(path_command) if path_command else pyftsubset
    if not pyftsubset.exists():
        raise RuntimeError(
            "pyftsubset is missing. Install scripts/font-requirements.txt first."
        )

    subprocess.run(
        [
            str(pyftsubset),
            str(instance_path),
            f"--output-file={output_path}",
            "--flavor=woff2",
            f"--unicodes={UNICODES}",
            "--layout-features=kern,liga,ccmp,mark,mkmk",
            "--name-IDs=*",
            "--name-legacy",
            "--name-languages=*",
        ],
        check=True,
    )
    return output_path


def font_family_names(font: TTFont) -> set[str]:
    return {
        record.toUnicode()
        for record in font["name"].names
        if record.nameID in {1, 16}
    }


def verify_font(path: Path) -> None:
    font = TTFont(path)
    codepoints = set(font.getBestCmap())
    missing = REQUIRED_CODEPOINTS - codepoints
    if missing:
        formatted = ", ".join(f"U+{codepoint:04X}" for codepoint in sorted(missing))
        raise RuntimeError(f"{path.name} is missing {formatted}")

    family_names = font_family_names(font)
    if family_names != {FAMILY_NAME}:
        raise RuntimeError(
            f"{path.name} has family names {sorted(family_names)}, "
            f"expected only {FAMILY_NAME!r}"
        )

    present_ids = {record.nameID for record in font["name"].names}
    for name_id in sorted(FORBIDDEN_NAME_IDS & present_ids):
        for record in font["name"].names:
            if record.nameID != name_id:
                continue
            if re.search(r"\bLora\b", record.toUnicode()):
                raise RuntimeError(
                    f"{path.name} name ID {name_id} still says "
                    f"{record.toUnicode()!r}"
                )

    dropped = REQUIRED_NAME_IDS - present_ids
    if dropped:
        raise RuntimeError(
            f"{path.name} lost required name IDs {sorted(dropped)}. "
            "OFL clause 2 needs the copyright, licence and licence URL."
        )

    print(
        f"{path.name}: {path.stat().st_size} bytes, "
        f"verified U+011E/U+011F, family {FAMILY_NAME}"
    )


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="hero-serif-") as temp_dir:
        work_dir = Path(temp_dir)
        source = work_dir / "Lora-wght-v3.021.ttf"
        license_path = work_dir / "OFL.txt"
        download(SOURCE_URL, source, SOURCE_SHA256)
        download(LICENSE_URL, license_path, LICENSE_SHA256)

        outputs = [
            build_weight(source, weight, subfamily, work_dir)
            for weight, subfamily in WEIGHTS.items()
        ]
        shutil.copyfile(license_path, OUTPUT_DIR / "OFL.txt")

    for output in outputs:
        verify_font(output)


if __name__ == "__main__":
    main()
