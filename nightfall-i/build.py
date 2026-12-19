"""Build the offline bilingual player and independent personal assistant edition."""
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


def render(decks, letters, player=None):
    # The player embedded in the host is a compile-time snapshot. There is
    # no need to read the original file or serialize live browser state.
    dispatch = template = ""
    if player is not None:
        dispatch = read(SRC / "dispatch.js").replace(
            "__CHALLENGE_LETTERS__", json.dumps(letters, ensure_ascii=False)
        )
        template = '<script type="application/octet-stream" id="playerTemplate">' + b64(player) + '</script>'
    agent = read(SRC / "assistant.js").replace("/* HOST_DISPATCH */", dispatch)
    script = read(SRC / "game.js").replace("__DECKS__", decks)
    script = script.replace("/* ASSISTANT */", agent)
    script = script.replace("/* REPLY_PARSER */", read(SRC / "parser.js"))
    script = script.replace("/* CHAT_MODE */", read(SRC / "chat.js"))
    assert "</script" not in script.lower()
    tokens = {
        "__ICONS__": read(ASSETS / "icons.svg"),
        "__STYLES__": "\n".join(read(SRC / x) for x in ("base.css", "extra.css", "chat.css", "assistant.css")),
        "__CREST__": image("crest.svg", "svg+xml"),
        "__SCENE__": image("castle.webp", "webp"),
        "__ART__": image("assistant.webp", "webp"),
        "__HASH__": b64(hashlib.sha256(script.encode()).digest()),
        "__RECIPIENT__": "generic" if player is None else "host",
        "__TEMPLATE__": template,
        "__GAME__": script,
    }
    page = read(SRC / "main.html")
    for tag, value in tokens.items():
        assert tag in page
        page = page.replace(tag, value)
    return page.encode()


def package(filename, payload):
    with ZipFile(OUT / filename, "w", ZIP_DEFLATED, compresslevel=8) as archive:
        for name, data in payload.items():
            (OUT / name).write_bytes(data)
            archive.writestr(name, data)


def text_file(s):
    return (s + "\n").encode("utf-8-sig")


def build():
    decks = read(ASSETS / "decks.json")
    items = json.loads(decks)
    assert len({item["quiz"]["id"] for item in items}) == 12
    assert all(set(item) == {"quiz", "boxes"} for item in items)
    letters = {lang: read(SRC / f"Challenge-{lang.upper()}.txt") for lang in ("en", "zh")}
    agent = render(decks, letters)
    full = render(decks, letters, agent)
    OUT.mkdir(parents=True, exist_ok=True)
    if len(sys.argv) == 1:
        (ROOT / "index.html").write_bytes(full)
    payload = {"Nightfall-I.html": full, "START-HERE.txt": text_file(read(SRC / "START-HERE.txt"))}
    solo = {"Nightfall-I-Agent.html": agent}
    for lang, letter in letters.items():
        payload[f"Challenge-{lang.upper()}.txt"] = text_file(letter)
        solo[f"Agent-{lang.upper()}.txt"] = text_file(letter.replace("Nightfall-I.html", "Nightfall-I-Agent.html"))
    package("Nightfall-I-Dual.zip", payload)
    package("Nightfall-I-Agent.zip", solo)
    print(f"Built {len(items)} books in {OUT}")


if __name__ == "__main__":
    build()
