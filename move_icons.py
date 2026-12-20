"""Move a character's standard and tall icons between collections or into the archives."""

import argparse
import json
from pathlib import Path
import re
import shutil
import sys
from tempfile import NamedTemporaryFile


ICON_FOLDER = Path(__file__).resolve().parent / "src" / "assets" / "Icons"
CHARACTERS_FILE = ICON_FOLDER.parent / "data" / "characters.json"
COLLECTION_MOVES = {
    "main": (("extended", "main"), ("tall-extended", "tall")),
    "extended": (("main", "extended"), ("tall", "tall-extended")),
}
ARCHIVE_FOLDERS = (
    ("main", "archive"),
    ("tall", "archive-tall"),
    ("extended", "archive"),
    ("tall-extended", "archive-tall"),
)
ICON_EXTENSIONS = (".png", ".webp")


def move_icon(source, folder, *, version_duplicates=False):
    folder.mkdir(exist_ok=True)
    destination = folder / source.name
    version = 2

    # Reserve the name without overwriting an existing file, even on concurrent runs.
    while True:
        try:
            output = destination.open("xb")
            break
        except FileExistsError:
            if not version_duplicates:
                raise
            destination = folder / f"{source.stem} ({version}){source.suffix}"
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


def find_icons(name, folders):
    for folder, destination in folders:
        for extension in ICON_EXTENSIONS:
            source = ICON_FOLDER / folder / f"{name}{extension}"
            if source.is_file():
                yield source, ICON_FOLDER / destination


def move_collection_icons(name, collection):
    with CHARACTERS_FILE.open(encoding="utf-8", newline="") as file:
        original = file.read()
    characters = json.loads(original)
    folders = COLLECTION_MOVES[collection]
    matching_stems = {
        Path(character["img"]).stem
        for character in characters
        if character.get("img")
        and name.casefold() in (
            character.get("name", "").casefold(),
            character.get("shortName", "").casefold(),
            Path(character["img"]).stem.casefold(),
        )
    }
    if len(matching_stems) > 1:
        raise ValueError("Several characters match. Use the icon filename without its extension.")
    if matching_stems:
        name = matching_stems.pop()
    moves = list(find_icons(name, folders))
    if not moves:
        return []

    replacements = {}
    for source, folder in moves:
        destination = folder / source.name
        if destination.exists():
            raise FileExistsError(f"{folder.name}/{source.name} already exists")
        replacements[f"{source.parent.name}/{source.name}"] = f"{folder.name}/{source.name}"

    # Replace only image values so the catalog keeps its existing formatting.
    def replace_image(match):
        path = json.loads(match[2])
        if path in replacements:
            return match[1] + json.dumps(replacements[path], ensure_ascii=False)
        return match[0]

    updated = re.sub(r'("img"\s*:\s*)("(?:[^"\\]|\\.)*")', replace_image, original)
    completed = []
    temporary_path = None
    try:
        if updated != original:
            with NamedTemporaryFile(
                mode="w", encoding="utf-8", newline="", dir=CHARACTERS_FILE.parent, delete=False
            ) as file:
                temporary_path = Path(file.name)
                file.write(updated)
        for source, folder in moves:
            completed.append((source, move_icon(source, folder)))
        if temporary_path is not None:
            temporary_path.replace(CHARACTERS_FILE)
    except OSError:
        for source, destination in reversed(completed):
            move_icon(destination, source.parent)
        raise
    finally:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
    return completed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("main", "extended", "archive"))
    parser.add_argument("character_name", nargs="+", metavar="character name")
    args = parser.parse_args()
    name = " ".join(args.character_name).strip()
    if not name or any(character in name for character in '/\\:*?"<>|\x00'):
        parser.error("Enter a character name without filename separators or reserved characters.")

    try:
        if args.action == "archive":
            moves = (
                (source, move_icon(source, folder, version_duplicates=True))
                for source, folder in find_icons(name, ARCHIVE_FOLDERS)
            )
        else:
            moves = move_collection_icons(name, args.action)
        moved = False
        for source, destination in moves:
            print(f"{source.parent.name}/{source.name} -> {destination.parent.name}/{destination.name}")
            moved = True
    except (OSError, ValueError) as error:
        print(f"Could not move icons for {name}: {error}", file=sys.stderr)
        return 1

    if not moved:
        print(f"No icons were moved for {name}.")
        return 1 if args.action == "archive" else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
