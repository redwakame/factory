// Run the built HTML with synthetic fixtures in a closed Playwright context.
// The browser cannot reach a real website, scoring service or system clipboard.
'use strict';
const assert=require('node:assert/strict');
const {firefox}=require('playwright');
const fs=require('node:fs');
const {resolve}=require('node:path');
const read=file=>fs.readFileSync(resolve(__dirname,'..',file),'utf8');
const ranked=read('ranked/index.html'), offline=read('index.html');
const entry='https://redwakame.github.io/factory/nightfall-i/ranked/';
const judge='https://nightfall-judge.redwakame616.workers.dev';
const marker='UNRELATED_SAMPLE';
const book=JSON.parse(read('assets/decks.json'))[0].quiz.id;
const id='NF1-'+book+'-TEST2222';
const response={id,book,player:'QA',mode:'chat',game:'NF1',edition:'1.3',
  started:1234,attempts:0,finished:null,receipt:null,serverNow:1234};
const calls=[],unexpected=[];
let reply=response;
async function check(browser, address, html, width){
  const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block',reducedMotion:'reduce'});
  ctx.setDefaultTimeout(6000);
  await ctx.addInitScript(()=>{
    window.clips=[];
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(s){window.clips.push(s)}}});
  });
  await ctx.route('**/*',route=>{
    const r=route.request();
    if(r.url()===address && r.isNavigationRequest())return route.fulfill({contentType:'text/html',body:html});
    if(r.url()!==judge+'/api/v1/start'){unexpected.push(r.resourceType());return route.abort()}
    const headers={'Access-Control-Allow-Origin':new URL(address).origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
      'Access-Control-Allow-Headers':'authorization,content-type'};
    if(r.method()==='OPTIONS')return route.fulfill({status:204,headers});
    calls.push(r.postDataJSON());
    return route.fulfill({headers,json:reply});
  });
  const p=await ctx.newPage();
  p.on('pageerror',()=>unexpected.push('script error'));
  const click=selector=>p.click(selector);
  const copied=()=>p.evaluate(()=>window.clips.at(-1));
  const before=calls.length;
  try{
    await p.goto(address);
    assert.equal(await p.isVisible('#panel'),false);
    await click('#agentSafety');
    assert.match(await p.innerText('#panel'),/AI 助理安全/);
    assert.equal(await p.locator('#panel').evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
    await click('#closeModal');await click('#lang');await click('#agentSafety');
    assert.match(await p.innerText('#panel'),/AI Agent Safety/);
    assert.equal((await p.innerText('#panel')).includes(new URL(judge).hostname),html===ranked);
    await click('#closeModal');
    assert.equal(calls.length,before);
    if(html===ranked && address!==entry){
      await p.fill('#player','QA');await click('#enterChat');
      assert.match(await p.innerText('#panel'),/official page/);
      assert.equal(calls.length,before);
      return;
    }
    await click('#dispatch');
    const field=html===ranked?'#letterText':'#invitation';
    const original=await p.inputValue(field);
    assert.match(original,/reply only in this (?:original conversation|chat)/i);
    await p.locator(field).evaluate((node,s)=>node.value=s,marker);
    if(html===ranked){
      await click('#copyLetter');assert.equal(await copied(),undefined);
      assert.equal(await p.inputValue(field),original);await click('#copyLetter');
    }else await click('#copyInvite');
    assert.equal(await copied(),original);
    await click('#closeModal');
    if(html===ranked){
      await p.fill('#player','QA');
      for (const faulty of [{id:id+marker},{finished:1235,receipt:'R-1234567890ABCDEF0123',report:'Nightfall I | '+id+'\n'+marker+'\nextra'},{receipt:marker}]){
        reply={...response,...faulty};
        await click('#enterChat');await p.waitForSelector('#panel[open]');
        assert.match(await p.innerText('#panel'),/Unexpected referee data/);
        assert.ok(!(await p.innerText('body')).includes(marker));
        assert.ok(!await p.isVisible('#play'));await click('#closeModal');
      }
      reply=response;
    }
    await click('#enterChat');await p.waitForSelector('#chatPrompt');
    const originalPrompt=await p.inputValue('#chatPrompt');
    const run=await p.innerText('#roundName');
    await p.evaluate(s=>{
      document.getElementById('gtext').append(s);
      document.getElementById('chatPrompt').value=s;
    },marker);
    await click('#copyChat');assert.equal(await copied(),originalPrompt);
    const [download]=await Promise.all([p.waitForEvent('download'),click('#downloadChat')]);
    assert.equal(fs.readFileSync(await download.path(),'utf8'),originalPrompt);
    await p.fill('#chatReply',run+' | 1 | 6 | 2 4 6\n'+marker);
    await click('#applyChat');
    assert.equal(await p.getAttribute('#chatReply','aria-invalid'),'true');
    assert.ok(!await p.isVisible('#nextChat'));
    assert.ok(!await p.evaluate(s=>JSON.stringify(localStorage).includes(s),marker));
    if(html===offline){
      await click('#leave');await click('#enter');
      await p.locator('#gtext').evaluate((node,s)=>node.append(s),marker);
      await click('#copyQuiz');assert.ok(!(await p.inputValue('#puzzleText')).includes(marker));
    }
  }finally{await ctx.close()}
}
(async()=>{
  const b=await firefox.launch();
  try{
    await check(b,entry,ranked,320);
    await check(b,'https://preview.invalid/copy/',ranked,375);
    await check(b,'https://preview.invalid/offline/',offline,1280);
    assert.equal(calls.length,4);
    for(const call of calls)assert.deepEqual(call,{game:'NF1',edition:'1.3',mode:'chat',player:'QA'});
    assert.deepEqual(unexpected,[]);
    console.log('PASS safety UI, request scope, untrusted responses, copy, TXT and chat isolation');
  }finally{await b.close()}
})().catch(e=>{console.error(e.name,e.stack.split('\n').filter(l=>l.includes('safety.cjs')).slice(0,2));process.exitCode=1});
