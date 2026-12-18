"""Move a character's icons into the standard and tall archives."""

import argparse
from pathlib import Path
import shutil
import sys


ICON_FOLDER = Path(__file__).resolve().parent / "src" / "assets" / "Icons"
ARCHIVE_FOLDERS = (
    ("main", "archive"),
    ("tall", "archive-tall"),
    ("extended", "archive"),
    ("tall-extended", "archive-tall"),
)
ICON_EXTENSIONS = (".png", ".webp")


def move_to_archive(source, archive):
    archive.mkdir(exist_ok=True)
    destination = archive / source.name
    version = 2

    # Reserve the name without overwriting an existing file, even on concurrent runs.
    while True:
        try:
            output = destination.open("xb")
            break
        except FileExistsError:
            destination = archive / f"{source.stem} ({version}){source.suffix}"
            version += 1

    try:
        with output, source.open("rb") as original:
            shutil.copyfileobj(original, output)
        shutil.copystat(source, destination)
        source.unlink()
    except OSError:
        destination.unlink()
        raise

    return destination


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("character_name", nargs="+", metavar="character name")
    name = " ".join(parser.parse_args().character_name).strip()
    if not name or any(character in name for character in '/\\:*?"<>|\x00'):
        parser.error("Enter a character name without filename separators or reserved characters.")

    found = False
    try:
        for folder, archive in ARCHIVE_FOLDERS:
            for extension in ICON_EXTENSIONS:
                source = ICON_FOLDER / folder / f"{name}{extension}"
                if source.is_file():
                    destination = move_to_archive(source, ICON_FOLDER / archive)
                    print(f"{folder}/{source.name} -> {archive}/{destination.name}")
                    found = True
    except OSError as error:
        print(f"Could not archive icons for {name}: {error}", file=sys.stderr)
        return 1

    if not found:
        print(f"Icons cannot be found for {name}.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
