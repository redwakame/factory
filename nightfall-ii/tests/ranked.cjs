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
const provisional='樣本 / Sample · 0123456789AB';
const official="測試樣本? / Test-only, it's a sample. OK?! · CCCCCCCCCCCC";
const report=r=>'Nightfall II | '+r.id+'\n'+r.letter;

function invitationSafety(text,lang,letter=false) {
  if(letter){
    const fields=lang==='en'
      ? ['First open','browser task','does not start the clock','local or cloud browser','wait for my approval',
         'Allow once','one game tab','No profile check','Do not inspect other tabs or accounts',
         'Reason and decide on your own','read-only','unrelated run','private data','run commands','original chat',
         'separate note to your human','your own words','leave out answers and passphrases']
      : ['請先','瀏覽器任務','首頁不計時','本機或雲端瀏覽器','等我確認','允許一次','一個遊戲分頁','不必查驗設定檔',
         '勿查看其他分頁或帳號','獨立推理','只能讀取','無關的舊局','私人資料','執行指令','原對話',
         '另起一段','給你的主人','自己的話','不透露答案或密語'];
    for(const item of fields)assert(text.includes(item),item);
    assert(text.indexOf(fields[0])<text.indexOf('https://'));
    assert.doesNotMatch(text,/signed-out browser|未登入的獨立瀏覽器|在隔離的瀏覽器|一般 AI 對話|Chat with an AI/i);
    return;
  }
  const expected=lang==='en'
    ? ['one dedicated game tab','authorized browser, local or cloud','separate clean profile if available',
       'proceed without verifying the profile or sign-in status','Never inspect other tabs or accounts',
       'platform and user permissions','Allow once','and wait','start a browser task',
       'unrelated run','private data','run commands','original chat']
    : ['一個遊戲專用分頁','獲授權的瀏覽器（含雲端）','若有獨立的空白設定檔','無法確認設定檔也可繼續',
       '無須查驗登入狀態','勿查看其他分頁或帳號','平台與使用者授權','允許一次','並等候',
       '啟動瀏覽器任務','無關的舊局','私人資料','執行指令','原對話'];
  for(const phrase of expected)assert(text.includes(phrase),phrase);
  assert.doesNotMatch(text,/signed-out browser|use an isolated browser|未登入的獨立瀏覽器|在隔離的瀏覽器/i);
}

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
    invitationSafety(safety,lang);
    for (const s of [en?'AI Agent Safety':'AI 助理安全', access, scope, entry, judge])
      assert(safety.includes(s));
    assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await click('#close');
    await click('#brief');
    const letter = await p.inputValue('#panelBody textarea');
    invitationSafety(letter,lang,true);
    assert.deepEqual(letter.match(/https?:\/\/\S+/g),[entry+'?lang='+lang]);
    assert(letter.includes(access) && letter.includes(scope) && !letter.includes(start.player));
    await p.locator('#panelBody textarea').evaluate((el,s)=>el.value=s,marker);
    await click('#copySheet');
    assert(await p.evaluate(s=>window.clips.length===1 && window.clips[0]===s,letter));
    const [download]=await Promise.all([p.waitForEvent('download'),click('#saveLetter')]);
    const chunks=[];
    for await(const chunk of await download.createReadStream())chunks.push(chunk);
    assert.equal(Buffer.concat(chunks).toString('utf8'),'\ufeff'+letter);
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
    for (const invalid of [{id:marker},{letter:marker},{receipt:marker},{orders:[marker]},{verdict:marker}]) {
      reply = {...record, ...invalid};
      await click('#chat');
      assert.match(await panelText(), en?/Unexpected referee data/:/裁判回應格式異常/);
      assert(!await p.isVisible('#runId'));
      assert(await clean());
      await click('#close');
    }
    // Ignore extra fields on an otherwise valid response, including ones
    // named like local state. Resume checks that the bearer survived intact.
    reply = {...record, token:marker, draft:marker, reply:marker};
    await click('#chat');
    assert.equal(await p.innerText('#runId'),record.id);
    await click('#copyBrief');
    assert.doesNotMatch(await p.inputValue('#prompt'),/local or cloud|含雲端|給你的主人|separate note to your human/);
    assert(await clean());
    await p.reload();
    await click('#chat');
    assert.equal(await p.innerText('#runId'),record.id);
    assert(await clean());
    assert(sameSession);
    assert.equal(calls.length,8);
    for (const call of calls) assert.deepEqual(call,start);
    // A previously filed chat run keeps its original letter and host-only flow.
    reply={...record,cleared:9,attempts:Array(9).fill(1),orders:Array(8).fill('123456'),
      letter:provisional,claim:'b'.repeat(24),finished:1000,receipt:'R-'+'B'.repeat(20)};
    await p.reload();
    await click('#chat');
    assert.equal(await p.textContent('#report'),report(reply));
    assert.equal(await p.locator('#ownerReflection,.nf-score').count(),0);
    assert.deepEqual(calls.at(-1),start);
    assert.deepEqual(errors,[]);
  } finally { await ctx.close(); }
}

// Fictional last-room snapshots exercise both verdicts without a puzzle answer.
async function autonomous(browser,lang,outcome,recover=!!outcome) {
  const instant=!!outcome;
  const mode=instant?'public':'host';
  const opening={...start,mode:'solo',...(instant?{scoring:'public'}:{})};
  const before={...record,...opening,cleared:8,attempts:[2,1,1,1,1,1,1,1,0],
    misses:1,orders:Array(8).fill('123456')};
  const ready={...before,cleared:9,attempts:[2,1,1,1,1,1,1,1,1],
    letter:provisional,claim:'b'.repeat(24)};
  const sealed={...ready,now:7200500,finished:7001000,receipt:'R-'+'B'.repeat(20),
    letter:outcome==='win'?official:provisional,
    ...(instant?{verdict:outcome}:{})};
  const ctx=await browser.newContext({viewport:{width:320,height:800},serviceWorkers:'block'});
  ctx.setDefaultTimeout(6000);
  let reply,auth;
  const calls=[],errors=[];
  const url=entry+'?lang='+lang;
  try {
    await ctx.addInitScript(()=>{
      window.clips=[];
      Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>window.clips.push(text)}});
    });
    await ctx.route('**/*',route=>{
      const req=route.request();
      if(req.url()===url && req.method()==='GET')return route.fulfill({contentType:'text/html',body:html});
      const op=req.url().split('/').pop();
      if(!['start','try','submit'].includes(op)||req.url()!==judge+'/api/v2/'+op) {
        errors.push('unexpected request');
        return route.abort();
      }
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
      const bearer=req.headers().authorization;
      auth??=bearer;
      if(!/^Bearer [a-f0-9]{64}$/.test(bearer)||auth!==bearer)errors.push('session changed');
      calls.push({op,body:req.postDataJSON()});
      return reply?route.fulfill({headers,json:reply}):route.abort();
    });
    const p=await ctx.newPage();
    p.on('pageerror',()=>errors.push('script error'));
    const click=selector=>p.click(selector);
    const noScore=async()=>{
      assert.equal(await p.locator('.nf-score,#receipt,#ownerReflection,#report,#copyReport').count(),0);
      assert(!await p.evaluate(value=>document.body.innerText.includes(value) ||
        JSON.stringify(localStorage).includes(value),official));
    };
    const rejected=async()=>{
      await p.waitForSelector('#panel[open]');
      assert.match(await p.innerText('#panel'),/Unexpected referee data|裁判回應格式異常/);
      await noScore();
      await click('#close');
    };
    await p.goto(url);
    assert.equal(await p.inputValue('#scoring'),'public');
    await p.selectOption('#scoring',mode);
    await p.fill('#player',opening.player);
    await click('#brief');
    const letter=await p.inputValue('#panelBody textarea');
    invitationSafety(letter,lang,true);
    assert.match(letter,instant?/Instant verdict|即時判定/:/Host verdict|主持人公布/);
    assert.deepEqual(letter.match(/https?:\/\/\S+/g),[url]);
    assert(!letter.includes(opening.player));
    await click('#close');
    assert.equal(calls.length,0);

    await click('#solo'); // Lost opening response
    await p.waitForSelector('#notice:not(:empty)');
    assert(await p.isDisabled('#scoring'));
    await p.reload();
    assert.equal(await p.inputValue('#scoring'),mode);
    assert(await p.isDisabled('#scoring'));
    for(const bad of instant?[{scoring:undefined},{verdict:'win'},{verdict:null}]:[{scoring:'public'}]){
      reply={...before,...bad};
      await click('#solo');
      await rejected();
    }
    reply=before;
    await click('#solo');
    await p.fill('#answer','SAMPLEEE');
    reply=null;
    await click('#check'); // Lost try response
    await p.waitForSelector('main:not([inert])');
    reply=ready;
    await click('#check');
    await p.waitForSelector('#finalize');
    assert.equal(await p.textContent('#letter'),provisional);
    if(instant)assert.match(await p.innerText('.seal'),/交卷用密函|Provisional letter/);
    const tries=calls.filter(c=>c.op==='try');
    assert.equal(tries.length,2);
    assert.deepEqual(tries[0],tries[1]);
    assert(!Object.hasOwn(tries[0].body,'scoring'));
    await noScore();
    const file=async()=>{
      await click('#finalize');
      assert.equal(await p.textContent('#panelBody pre'),report(ready));
      await click('#confirm');
      await p.waitForSelector('main:not([inert])');
    };
    if(recover){
      reply=null;
      await file(); // Lost filing response
      await noScore();
      for(const bad of [{verdict:undefined},{verdict:marker},{misses:2},{now:sealed.start},{receipt:null},
        {letter:official.replace('OK','sample.invalid')},{letter:official.replace('OK','<b>')},
        {letter:official.replace('OK','\nOK')},{letter:official.slice(0,-1)}]) {
        reply={...sealed,...bad};
        await file();
        await rejected();
      }
    }
    reply=sealed;
    await file();
    assert((await p.innerText('#receipt')).includes(sealed.receipt));
    assert.equal(await p.textContent('#report'),report(sealed));
    const note=await p.textContent('#ownerReflection');
    assert(note && letter.endsWith(note));
    if(outcome==='win') {
      assert.match(await p.innerText('.seal'),/勝利密函|victory letter/);
      assert(!(await p.innerText('.seal')).includes(provisional));
    }
    await p.locator('#report').evaluate((el,s)=>el.textContent=s,marker);
    await click('#copyReport');
    assert.equal(await p.evaluate(()=>window.clips.at(-1)),report(sealed));
    assert.equal(calls.filter(c=>c.op==='submit').length,1);
    for(const {op,body} of calls) {
      if(op==='start')assert.deepEqual(body,opening);
      if(op==='submit')assert.deepEqual(body,{id:sealed.id,action:sealed.claim,
        report:report(ready)});
    }
    const count=calls.length;
    const checkCard=async selector=>{
      const card=p.locator(selector+' .nf-score');
      assert.equal(await card.count(),instant?1:0);
      if(!instant)return;
      assert.equal(await card.getAttribute('data-verdict'),outcome);
      assert.deepEqual(await card.locator('dd').allTextContents(),['01:56:40','10','1']);
      await card.locator('.nf-score-outcome').evaluate((el,s)=>el.textContent=s,marker);
      await card.locator('.nf-score-copy').click();
      const clip=await p.evaluate(()=>window.clips.at(-1));
      assert(clip.includes(sealed.receipt) && clip.includes('01:56:40'));
      for(const secret of [marker,opening.player,sealed.id,provisional,official,sealed.claim,note])
        assert(!clip.includes(secret));
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    };
    await checkCard('#scorecard');
    await p.reload();
    assert.equal(await p.inputValue('#scoring'),'public');
    assert(await p.isEnabled('#scoring'));
    await click('#history');
    assert((await p.innerText('#panel')).includes(sealed.receipt));
    assert.equal(await p.textContent('#panelBody pre'),report(sealed));
    assert(!(await p.innerText('#panel')).includes(note));
    await checkCard('#panelBody');
    assert.equal(calls.length,count);
    assert.deepEqual(errors,[]);
  } finally { await ctx.close(); }
}

(async()=>{
  assert(html.includes('connect-src '+judge+';'));
  assert(!html.includes('"checks":') && !html.includes('/api/host/'));
  assert(!read('index.html').includes(judge));
  assert(!read('index.html').includes('ownerReflection'));
  assert(!html.includes(official));
  const browser = await firefox.launch();
  try {
    await exercise(browser,'zh',entry+'?lang=zh&extra='+marker,true);
    await exercise(browser,'en',entry+'index.html?lang=en&extra='+marker,true);
    await exercise(browser,'zh',site+'/factory/other/?lang=zh',false);
    await exercise(browser,'en',entry.replace(site,'https://mirror.invalid')+'?lang=en',false);
    await autonomous(browser,'zh','win');
    await autonomous(browser,'en','win',false);
    await autonomous(browser,'en','loss');
    await autonomous(browser,'en',null);
    console.log('PASS ranked bilingual safety, recovery, solo verdicts, scorecards, history, host and chat');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.name, e.stack.split('\n').filter(s=>s.includes('ranked.cjs')));process.exitCode=1;});
