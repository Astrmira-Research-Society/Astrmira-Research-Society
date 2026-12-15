"""Refresh the bundled Chinese glyphs after editing the site.

Pass NotoSansSC-VF.ttf and NotoSerifSC-VF.ttf as positional arguments.
Requires fonttools[woff]. Latin glyphs remain in Newsreader and Inter.
"""
from pathlib import Path
from sys import argv
from io import BytesIO

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
out = root / "public" / "assets" / "fonts"
characters = {
    ord(c)
    for file in (root / "src").rglob("*")
    if file.suffix in {".ts", ".astro", ".md", ".json"}
    if file.parent.name != "i18n" or file.name == "zh.json"
    for c in file.read_text(encoding="utf8")
    if 0x3000 <= ord(c) <= 0x9FFF or 0xFF00 <= ord(c) <= 0xFFEF
}


def generate(path, source):
    previous = TTFont(path)
    codes = set(previous.getBestCmap()) | characters
    font = TTFont(source)
    if font["name"].getDebugName(1) != previous["name"].getDebugName(1):
        raise ValueError(f"Wrong font for {path.name}")
    builder = subset.Subsetter()
    builder.populate(unicodes=codes)
    builder.subset(font)
    font.flavor = "woff2"
    data = BytesIO()
    font.save(data)
    data.seek(0)
    missing = codes - set(TTFont(data).getBestCmap())
    if missing:
        raise ValueError("Missing glyphs: " + "".join(map(chr, sorted(missing))))
    print(f"{path.name}: {len(codes)} glyphs")
    return data.getvalue()


if __name__ == "__main__":
    if len(argv) != 3:
        raise SystemExit(__doc__)
    sans, serif = out / "zh-sans.woff2", out / "zh-serif.woff2"
    files = {sans: generate(sans, argv[1]), serif: generate(serif, argv[2])}
    for dest, content in files.items():
        dest.write_bytes(content)
