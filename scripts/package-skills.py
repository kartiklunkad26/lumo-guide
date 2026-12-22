#!/usr/bin/env python3
"""Build the published skill download using only the Python standard library."""

from pathlib import Path
import re
import tempfile
from urllib.parse import unquote, urlsplit
import zipfile


ROOT = Path(__file__).resolve().parent.parent
SKILL = ROOT / "skills" / "repo-readiness"
OUTPUT = ROOT / "public" / "downloads" / "repo-readiness.zip"
FILES = (
    "LICENSE",
    "SKILL.md",
    "assets/template.md",
    "references/examples.md",
    "references/inspection-guide.md",
    "references/tool-reuse.md",
)


def check_plain_file(path: Path) -> None:
    """Reject symlinks before inspecting any selected file or its parents."""
    for part in (path, *path.parents):
        if part == ROOT:
            break
        if part.is_symlink():
            raise ValueError(f"Symlinks are not packaged: {part.relative_to(ROOT)}")
    if not path.is_file():
        raise ValueError(f"Required file missing: {path.relative_to(ROOT)}")


def package() -> None:
    # An explicit manifest prevents hidden files, secrets and unrelated additions
    # from silently entering the public archive.
    content = {}
    for name in FILES:
        path = SKILL / name
        check_plain_file(path)
        content[name] = path.read_bytes()

    check_plain_file(ROOT / "LICENSE")
    if content["LICENSE"].rstrip() != (ROOT / "LICENSE").read_bytes().rstrip():
        raise ValueError("The bundled license must match the repository LICENSE")

    for name, data in content.items():
        if not name.endswith(".md"):
            continue
        for href in re.findall(r"\]\(([^)]+)\)", data.decode("utf-8")):
            url = urlsplit(href)
            if url.scheme or url.netloc or not url.path:
                continue
            target = SKILL / Path(name).parent / unquote(url.path)
            check_plain_file(target)
            try:
                relative = target.resolve().relative_to(SKILL.resolve()).as_posix()
            except ValueError as error:
                raise ValueError(f"Reference leaves skill package: {name}: {href}") from error
            if relative not in content:
                raise ValueError(f"Reference is absent from archive: {name}: {href}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=OUTPUT.parent, suffix=".zip", delete=False) as file:
        temporary = Path(file.name)
    try:
        with zipfile.ZipFile(temporary, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for name in FILES:
                entry = zipfile.ZipInfo(f"repo-readiness/{name}", date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                entry.compress_type = zipfile.ZIP_DEFLATED
                archive.writestr(entry, content[name], compresslevel=9)
        with zipfile.ZipFile(temporary) as archive:
            if archive.testzip() is not None:
                raise ValueError("Archive integrity check failed")
            for name, data in content.items():
                if archive.read(f"repo-readiness/{name}") != data:
                    raise ValueError(f"Archive content mismatch: {name}")
        temporary.replace(OUTPUT)
    finally:
        temporary.unlink(missing_ok=True)
    print(f"Packaged {OUTPUT.relative_to(ROOT)}: {len(content)} files, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    package()
