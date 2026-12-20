"""Build two offline players and a separate server-scored browser edition."""
import base64
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

ROOT = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist"
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
SHARED = ROOT.parent / "nightfall-shared"


def read(path):
    return path.read_text(encoding="utf-8").strip()


def b64(data):
    return base64.b64encode(data).decode("ascii")


def image(path, mime):
    return f"data:image/{mime};base64," + b64((ASSETS / path).read_bytes())


JUDGE = "https://nightfall-judge.redwakame616.workers.dev"


def parts(script, name):
    # The shared puzzle UI is identical. Each edition supplies its own
    # networking, storage namespace, clock, opening and submission lifecycle.
    data = (SRC / (name + ".js.in")).read_text(encoding="utf-8")
    sections = re.split(r"(?m)^// @part ([A-Z_]+)\n", data)
    for key, part in zip(sections[1::2], sections[2::2]):
        marker = "/* EDITION_" + key + " */\n"
        assert script.count(marker) == 1, key
        script = script.replace(marker, part)
    assert "/* EDITION_" not in script
    return script


def render(decks, letters, player=None, judge=None):
    # The player embedded in the host is a compile-time snapshot. There is
    # no need to read the original file or serialize live browser state.
    dispatch = template = ""
    if player is not None:
        dispatch = read(SRC / "dispatch.js").replace(
            "__CHALLENGE_LETTERS__", json.dumps(letters, ensure_ascii=False)
        )
        template = '<script type="application/octet-stream" id="playerTemplate">' + b64(player) + '</script>'
    agent = read(SRC / "assistant.js").replace("/* HOST_DISPATCH */", dispatch)
    styles = ["base.css", "extra.css", "chat.css", "assistant.css", "safety.css"]
    if judge:
        assert judge in (JUDGE, "http://127.0.0.1:8741") and player is None
        agent = read(SHARED / "invite.js") + "\n" + read(SHARED / "score.js") + "\n" + read(SRC / "ranked-home.js")
        styles.extend(["ranked.css", "series.css", SHARED / "score.css"])
    script = read(SRC / "game.js").replace("__DECKS__", decks)
    script = script.replace("/* ASSISTANT */", agent)
    script = script.replace("/* SAFETY */", read(SRC / "safety.js"))
    script = script.replace("/* REPLY_PARSER */", read(SRC / "parser.js"))
    script = script.replace("/* CHAT_MODE */", read(SRC / "chat.js"))
    script = parts(script, "ranked" if judge else "offline")
    if judge:
        script = script.replace("__API_ORIGIN__", json.dumps(judge))
        script += "\n" + read(SRC / "series.js")
    assert "</script" not in script.lower()
    tokens = {
        "__ICONS__": read(ASSETS / "icons.svg"),
        "__SOCIAL__": read(SRC / "ranked-meta.html") + "\n" if judge else "",
        "__STYLES__": "\n".join(read(SRC / x) for x in styles),
        "__CREST__": image("crest.svg", "svg+xml"),
        "__SCENE__": image("castle.webp", "webp"),
        "__ART__": image("assistant.webp", "webp"),
        "__HASH__": b64(hashlib.sha256(script.encode()).digest()),
        "__RECIPIENT__": "generic" if player is None and not judge else "host",
        "__CONNECT__": judge or "'none'",
        "__PLAYER__": read(SRC / "ranked-home.html") if judge else "",
        "__TEMPLATE__": template,
        "__GAME__": script,
    }
    page = read(SRC / "main.html")
    if judge:
        # The collection is optional. Load its cover images only on demand.
        page = page.replace("img-src data:;", "img-src data: 'self';")
        page = page.replace("<script>__GAME__", read(SRC / "series.html") + "\n<script>__GAME__")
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
    ranked = (ROOT if len(sys.argv) == 1 else OUT) / "ranked"
    ranked.mkdir(exist_ok=True)
    # The network edition includes only the quiz. It cannot fall back to local scoring.
    questions = json.dumps([{"quiz": x["quiz"]} for x in items], separators=(",", ":"))
    endpoint = "http://127.0.0.1:8741" if sys.argv[2:] == ["--local-judge"] else JUDGE
    (ranked / "index.html").write_bytes(render(questions, letters, judge=endpoint))
    if ranked.parent.resolve() != ROOT:
        for art in [ASSETS / "nightfall-i.webp", *(ASSETS / "series").iterdir()]:
            dest = ranked.parent / "assets" / art.relative_to(ASSETS)
            dest.parent.mkdir(exist_ok=True, parents=True)
            dest.write_bytes(art.read_bytes())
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
