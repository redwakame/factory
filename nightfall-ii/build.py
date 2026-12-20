"""Build one reproducible HTML file with local art and no third-party resources."""
import argparse, base64, hashlib, json
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'
assets = root.parent / 'nightfall-i' / 'assets'
def b64(data):
    return base64.b64encode(data).decode('ascii')

def digest(text):
    return "'sha256-" + b64(hashlib.sha256(text.encode()).digest()) + "'"

def load(name):
    return json.loads((src / (name+'.json')).read_text())

parser = argparse.ArgumentParser()
parser.add_argument('--review', type=Path, help='Also write a private judge client to this directory.')
args = parser.parse_args()

rooms = load('east') + load('west')
for room, insert in zip(rooms, load('earlier')):
    for lang in ['zh','en']:
        room[lang]['archive'].extend(insert[lang])
data = dict(rooms=rooms,verses=load('verses'),books=load('ledgers'),checks=load('checks'))
art = b64((assets/'series/city.webp').read_bytes())
crest = b64((assets/'crest.svg').read_bytes())
svg = (root/'assets/engravings.svg').read_text()
css = (src/'style.css').read_text().replace('CITY_WEBP',art).replace('CREST_SVG',crest)
def build(online):
    payload = {k:v for k,v in data.items() if k != 'checks' or not online}
    js = (src/'game.js').read_text()
    js = js.replace('/*CITY_DATA*/null', json.dumps(payload, ensure_ascii=False, separators=(',',':')).replace('<','\\u003c'))
    connections = "'self'" if online else "'none'"
    return f'''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src {digest(css)}; script-src {digest(js)}; img-src data:; connect-src {connections}; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#071b1d">
<link rel="icon" href="data:image/svg+xml;base64,{crest}">
<title>夜幕堡壘 II • 遺忘之城 | Nightfall II • The Forgotten City</title>
<style>{css}</style></head><body>
{svg}<div class="world" aria-hidden="true"></div>
<header></header><main></main><footer></footer>
<dialog id="panel" aria-labelledby="panelTitle"><div class="head"><h2 id="panelTitle"></h2><button id="close">×</button></div><div id="panelBody"></div></dialog>
<div id="notice" role="status"></div>
<noscript>請開啟 JavaScript。 Please enable JavaScript to play.</noscript>
<script>{js}</script></body></html>
'''
(root/'index.html').write_text(build(False), encoding='utf-8')
if args.review:
    if args.review.resolve() == root:
        parser.error('Choose a separate directory for private review.')
    args.review.mkdir(parents=True, exist_ok=True)
    (args.review/'index.html').write_text(build(True), encoding='utf-8')
    (args.review/'offline.html').write_text(build(False), encoding='utf-8')
