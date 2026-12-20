'use strict';

// Exercise the built Pages client with fictional records. No request leaves
// Playwright, and challenge letters are copied to an in-memory clipboard.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {firefox} = require('playwright');
const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const html = read('ranked/index.html');
const site = 'https://redwakame.github.io';
const entry = site + '/factory/nightfall-ii/ranked/';
const judge = 'https://nightfall-judge.redwakame616.workers.dev';
const marker = 'UNRELATED_SAMPLE';
const headers = {
  'Access-Control-Allow-Origin':site,
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'authorization, content-type'
};
const start = {game:'NF2', edition:'2.0', mode:'chat', player:'MUSE-QA'};
const record = {...start, id:'NF2-AAAAAAAAAAAA', book:0, start:1000, now:1000,
  cleared:0, attempts:Array(9).fill(0), misses:0, orders:[],
  claim:null, letter:null, finished:0, receipt:null};

async function exercise(browser, lang, url, allowed) {
  const en = lang === 'en';
  const ctx = await browser.newContext({locale:en?'zh-TW':'en-US', serviceWorkers:'block',
    viewport:{width:en?320:375, height:800}});
  ctx.setDefaultTimeout(6000);
  const errors = [], calls = [];
  let reply = null, bearer, sameSession = true;
  try {
    await ctx.addInitScript(()=>{
      window.clips = [];
      Object.defineProperty(navigator, 'clipboard', {value:{writeText:text=>window.clips.push(text)}});
    });
    await ctx.route('**/*', route=>{
      const req = route.request();
      if (req.url()===url && req.isNavigationRequest() && req.method()==='GET')
        return route.fulfill({contentType:'text/html', body:html});
      if (!allowed || req.url()!==judge+'/api/v2/start') {
        errors.push('unexpected request');
        return route.abort();
      }
      if (req.method()==='OPTIONS') return route.fulfill({status:204,headers});
      const auth = req.headers().authorization;
      if (req.method()!=='POST' || req.headers().referer || !/^Bearer [a-f0-9]{64}$/.test(auth))
        errors.push('wrong request metadata');
      bearer ??= auth;
      if (auth!==bearer) sameSession = false;
      calls.push(req.postDataJSON());
      return reply ? route.fulfill({headers,json:reply}) : route.abort();
    });
    const p = await ctx.newPage();
    p.on('pageerror',()=>errors.push('script error'));
    await p.goto(url);
    const click = selector => p.click(selector);
    const panelText = async () => {
      await p.waitForSelector('#panel[open]');
      return p.innerText('#panel');
    };
    const clean = () => p.evaluate(s=>![document.body.innerText, JSON.stringify(localStorage),
      ...window.clips, ...Array.from(document.querySelectorAll('textarea,input'), el=>el.value)]
      .some(text=>text.includes(s)), marker);
    assert.equal(await p.getAttribute('html','lang'), en?'en':'zh-Hant');
    await p.fill('#player', start.player);
    if (!allowed) {
      await click('#solo');
      assert.match(await panelText(), en?/official address/:/正式網址/);
      assert.equal(calls.length,0);
      assert.deepEqual(errors,[]);
      return;
    }

    // Reading safety guidance or preparing an invitation cannot start a run.
    const access = en?'Allow once':'允許一次', scope = en?'original chat':'原對話';
    await click('#safety');
    const safety = await panelText();
    for (const s of [en?'AI Agent Safety':'AI 助理安全', access, scope, entry, judge])
      assert(safety.includes(s));
    assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await click('#close');
    await click('#brief');
    const letter = await p.inputValue('#panelBody textarea');
    assert.deepEqual(letter.match(/https?:\/\/\S+/g),[entry+'?lang='+lang]);
    assert(letter.includes(access) && letter.includes(scope) && !letter.includes(start.player));
    await p.locator('#panelBody textarea').evaluate((el,s)=>el.value=s,marker);
    await click('#copySheet');
    assert(await p.evaluate(s=>window.clips.length===1 && window.clips[0]===s,letter));
    await click('#close');
    assert.equal(await p.locator('a[download]').evaluate(a=>a.href), site+'/factory/nightfall-ii/index.html');
    assert.equal(calls.length,0);

    // A lost reply must leave the player at the gate with the same session.
    await click('#chat');
    await p.waitForSelector('#notice:not(:empty)');
    assert(await p.isVisible('#chat'));
    assert(!await p.isVisible('#runId'));
    assert.equal(calls.length,1);
    await p.reload();
    for (const invalid of [{id:marker},{letter:marker},{receipt:marker},{orders:[marker]}]) {
      reply = {...record, ...invalid};
      await click('#chat');
      assert.match(await panelText(), en?/Unexpected referee data/:/裁判回應格式異常/);
      assert(!await p.isVisible('#runId'));
      assert(await clean());
      await click('#close');
    }
    // Ignore extra fields on an otherwise valid response, including ones
    // named like local state. Resume checks that the bearer survived intact.
    reply = {...record, token:marker, draft:marker, reply:marker, verdict:marker};
    await click('#chat');
    assert.equal(await p.innerText('#runId'),record.id);
    await click('#copyBrief');
    assert(await clean());
    await p.reload();
    await click('#chat');
    assert.equal(await p.innerText('#runId'),record.id);
    assert(await clean());
    assert(sameSession);
    assert.equal(calls.length,7);
    for (const call of calls) assert.deepEqual(call,start);
    assert.deepEqual(errors,[]);
  } finally { await ctx.close(); }
}

(async()=>{
  assert(html.includes('connect-src '+judge+';'));
  assert(!html.includes('"checks":') && !html.includes('/api/host/'));
  assert(!read('index.html').includes(judge));
  const browser = await firefox.launch();
  try {
    await exercise(browser,'zh',entry+'?lang=zh&extra='+marker,true);
    await exercise(browser,'en',entry+'index.html?lang=en&extra='+marker,true);
    await exercise(browser,'zh',site+'/factory/other/?lang=zh',false);
    await exercise(browser,'en',entry.replace(site,'https://mirror.invalid')+'?lang=en',false);
    console.log('PASS ranked bilingual safety, challenge links, scope, session recovery and response checks');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.name, e.stack.split('\n').filter(s=>s.includes('ranked.cjs')));process.exitCode=1;});
