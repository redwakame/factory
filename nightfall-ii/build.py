"""Build the offline and server-scored editions with local art and no third-party resources."""
import argparse, base64, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'
shared = root.parent / 'nightfall-shared'
assets = root.parent / 'nightfall-i' / 'assets'
def b64(data):
    return base64.b64encode(data).decode('ascii')

def digest(text):
    return "'sha256-" + b64(hashlib.sha256(text.encode()).digest()) + "'"

def load(name):
    return json.loads((src / (name+'.json')).read_text())

parser = argparse.ArgumentParser()
parser.add_argument('--review', type=Path, help='Build a separate localhost site for isolated tests.')
judge = 'https://nightfall-judge.redwakame616.workers.dev'
args = parser.parse_args()

rooms = load('east') + load('west')
for room, insert in zip(rooms, load('earlier')):
    for lang in ['zh','en']:
        room[lang]['archive'].extend(insert[lang])
data = dict(rooms=rooms,verses=load('verses'),books=load('ledgers'),checks=load('checks'))
art = b64((assets/'series/city.webp').read_bytes())
crest = b64((assets/'crest.svg').read_bytes())
svg = (root/'assets/engravings.svg').read_text()
def edition(source, online):
    """Choose whole lines before hashing. Keep the original practice download byte stable."""
    result = re.sub(r'^// @ranked\n(.*?)^// @end\n', r'\1' if online else '', source, flags=re.M|re.S)
    result = re.sub(r'^/\* @practice\n(.*?)^\*/\n', '' if online else r'\1', result, flags=re.M|re.S)
    assert not re.search(r'^(// @(ranked|end)|/\* @practice)$', result, re.M)
    return result

def build(api=None):
    online = api is not None
    payload = {k:v for k,v in data.items() if k != 'checks' or not online}
    css = (src/'style.css').read_text().replace('CITY_WEBP',art).replace('CREST_SVG',crest)
    if not online:
        css = css.split('/* @ranked */')[0]
    js = edition((src/'game.js').read_text(),online)
    js = js.replace('/*CITY_DATA*/null', json.dumps(payload, ensure_ascii=False, separators=(',',':')).replace('<','\\u003c'))
    if online:
        css += (shared/'score.css').read_text()
        js += (shared/'invite.js').read_text() + (shared/'score.js').read_text()
        adapter = (src/'ranked.js').read_text()
        js = js.replace('/*CITY_JUDGE*/null', '(' + adapter + ')(' + json.dumps(api) + ')')
    assert '</script' not in js.lower() and '</style' not in css.lower()
    connections = api if online else "'none'"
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
out = args.review.resolve() if args.review else root
if args.review and (out == root or root in out.parents):
    parser.error('Use a separate directory for local testing.')
(out/'ranked').mkdir(parents=True, exist_ok=True)
(out/'index.html').write_text(build(), encoding='utf-8')
api = 'http://127.0.0.1:8741' if args.review else judge
(out/'ranked/index.html').write_text(build(api), encoding='utf-8')
