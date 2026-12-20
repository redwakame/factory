'use strict';

// Browser-only integration test. All navigation and API calls are intercepted.
// Use fictional receipt data. Never depend on the host service or a real account.
const assert = require('node:assert/strict');
const { firefox } = require('playwright');
const fs = require('node:fs');
const { resolve } = require('node:path');
const dir = resolve(__dirname, '..');
const html = fs.readFileSync(resolve(dir,'ranked/index.html'), 'utf8');
const offline = fs.readFileSync(resolve(dir,'index.html'), 'utf8');
const origin = 'https://redwakame.github.io';
const pageURL = origin + '/factory/nightfall-i/ranked/';
const judge = 'https://nightfall-judge.redwakame616.workers.dev';
const headers = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Headers':'authorization,content-type',
  'Access-Control-Allow-Methods':'POST, OPTIONS'
};
const {quiz} = JSON.parse(fs.readFileSync(resolve(dir,'assets/decks.json')))[0];
const run = {
  game:'NF1',edition:'1.3',mode:'solo',id:'NF1-'+quiz.id+'-TEST2222',book:quiz.id,
  started:Date.now(),serverNow:Date.now(),attempts:0,player:'QA',finished:null,receipt:null
};

async function test(isPublic){
  const policy=isPublic?{scoring:'public'}:{};
  assert.ok(offline.includes("connect-src 'none'") && !offline.includes(judge));
  assert.ok(html.includes('connect-src '+judge));
  for(const privateData of ['"boxes":','NF1_A','HOST_HASH','/api/host/','__API_ORIGIN__','/* EDITION_'])
    assert.ok(!html.includes(privateData));
  const browser=await firefox.launch();
  let calls=0, saved, unexpected=0, errors=0;
  try {
    const p=await browser.newPage({viewport:{width:375,height:810},reducedMotion:'reduce'});
    p.setDefaultTimeout(7000);
    p.on('pageerror',()=>errors++);
    await p.route('**/*', async route=>{
      const req=route.request();
      if(req.url()===pageURL)return route.fulfill({contentType:'text/html',body:html});
      if(req.url()!==judge+'/api/v1/start'){unexpected++;return route.abort()}
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
      assert.equal(req.method(),'POST');
      assert.deepEqual(req.postDataJSON(),{...policy,mode:'solo',game:'NF1',edition:'1.3',player:'QA'});
      const auth=req.headers().authorization;
      assert.ok(/^Bearer [a-f0-9]{64}$/.test(auth));
      calls++;
      if(calls===1){saved=auth;return route.abort()}
      assert.ok(saved===auth,'Lost start response created another capability');
      if(calls===2) return route.fulfill({headers,status:429,json:{error:'rate'}});
      const data={...run,...policy,serverNow:Date.now()};
      if(calls===4)Object.assign(data,{...(isPublic?{verdict:'win'}:{}),attempts:1,receipt:'R-1234567890ABCDEF0123',finished:data.serverNow,
        report:'Nightfall I | '+run.id+'\n測試用 / Synthetic test letter · 123456789ABC'});
      return route.fulfill({headers,json:data});
    });
    await p.goto(pageURL);
    assert.equal(calls,0);
    assert.equal(await p.inputValue('#scoring'),'public');
    if(!isPublic)await p.selectOption('#scoring','host');
    await p.fill('#player','QA');
    await p.click('#enter');
    await p.waitForSelector('dialog[open]');
    assert.ok(!await p.isVisible('#play'));
    await p.reload();
    assert.equal(await p.inputValue('#scoring'),isPublic?'public':'host');
    assert.equal(await p.isDisabled('#scoring'),true);
    await p.click('#enter');
    await p.waitForSelector('dialog[open]');
    await p.reload();
    assert.equal(await p.inputValue('#scoring'),isPublic?'public':'host');
    assert.ok(await p.isDisabled('#scoring'));
    await p.click('#enter');
    await p.waitForSelector('[data-tab="0"][aria-pressed="true"]');
    assert.equal(await p.innerText('#roundName'),run.id);
    await p.click('#lang');
    await p.reload();
    assert.equal(await p.inputValue('#scoring'),isPublic?'public':'host');
    assert.equal(await p.isDisabled('#scoring'),true);
    await p.click('#enter');
    await p.waitForSelector('#stamp');
    assert.ok((await p.innerText('#stamp')).includes('R-1234567890ABCDEF0123'));
    assert.equal(await p.locator('.nf-score').count(),+isPublic);
    if(isPublic){
      assert.equal(await p.getAttribute('.nf-score','data-verdict'),'win');
      assert.match(await p.innerText('.nf-score'),/Victory/);
      await p.click('#lang');
      assert.match(await p.innerText('.nf-score'),/攻城成功/);
      await p.click('#leave');
      await p.click('#archive');
      assert.equal(await p.locator('#panel .nf-score').count(),1);
    }
    assert.equal(calls,4);
    assert.equal(unexpected+errors,0);
    console.log('PASS offline isolation, scored entry, retry and interrupted delivery recovery');
  }finally{await browser.close()}
}
test(true).then(()=>test(false)).catch(e=>{console.error(e.stack,'in scored player regression');process.exitCode=1});
