"""Build the two-language, two-mode player with no server or dependencies."""
import base64
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

ROOT = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist"
SRC = ROOT / "src"
ASSETS = ROOT / "assets"


def read(path):
    return path.read_text(encoding="utf-8").strip()


def b64(data):
    return base64.b64encode(data).decode("ascii")


def image(path, mime):
    return f"data:image/{mime};base64," + b64((ASSETS / path).read_bytes())


def build():
    decks = read(ASSETS / "decks.json")
    items = json.loads(decks)
    assert len({item["quiz"]["id"] for item in items}) == 12
    assert all(set(item) == {"quiz", "boxes"} for item in items)
    script = read(SRC / "game.js").replace("__DECKS__", decks)
    script = script.replace("/* REPLY_PARSER */", read(SRC / "parser.js"))
    script = script.replace("/* CHAT_MODE */", read(SRC / "chat.js"))
    assert "</script" not in script.lower()
    tokens = {
        "__ICONS__": read(ASSETS / "icons.svg"),
        "__STYLES__": "\n".join(read(SRC / x) for x in ("base.css", "extra.css", "chat.css")),
        "__CREST__": image("crest.svg", "svg+xml"),
        "__SCENE__": image("night.png", "png"),
        "__HASH__": b64(hashlib.sha256(script.encode()).digest()),
        "__GAME__": script,
    }
    page = read(SRC / "main.html")
    for tag, value in tokens.items():
        assert tag in page
        page = page.replace(tag, value)
    OUT.mkdir(parents=True, exist_ok=True)
    payload = {"Nightfall-I.html": page.encode()}
    # Keep the checked-in entry point identical to the standalone offline file.
    if len(sys.argv) == 1:
        (ROOT / "index.html").write_bytes(payload["Nightfall-I.html"])
    for name in ("Challenge-ZH.txt", "Challenge-EN.txt", "START-HERE.txt"):
        payload[name] = (read(SRC / name) + "\n").encode("utf-8-sig")
    with ZipFile(OUT / "Nightfall-I-Dual.zip", "w", ZIP_DEFLATED, compresslevel=8) as archive:
        for name, data in payload.items():
            (OUT / name).write_bytes(data)
            archive.writestr(name, data)
    print(f"Built {len(items)} books in {OUT}")


if __name__ == "__main__":
    build()
