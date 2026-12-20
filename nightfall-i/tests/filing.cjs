// Closed-browser integration test. Synthetic lamp grid and letters only.
'use strict';
const {firefox}=require('playwright');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const read=f=>readFileSync(resolve(__dirname,'..',f),'utf8');
const {quiz}=JSON.parse(read('assets/decks.json'))[0];
const entry='https://redwakame.github.io/factory/nightfall-i/ranked/?lang=en';
const api='https://nightfall-judge.redwakame616.workers.dev/api/v1/';
const html=read('ranked/index.html');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const testScript=script.replace(quiz.initial,'1'.repeat(36));
const hash=s=>createHash('sha256').update(s).digest('base64');
const testPage=html.replace(hash(script),hash(testScript)).replace(script,()=>testScript);
const headers={'Access-Control-Allow-Origin':new URL(entry).origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'authorization,content-type'};
const run={game:'NF1',edition:'1.3',mode:'solo',player:'LocalTester',id:'NF1-'+quiz.id+'-TEST2222',
  book:quiz.id,scoring:'public',started:10000,serverNow:20000,attempts:0,finished:null,receipt:null};
const report='Nightfall I | '+run.id+'\n測試 / Test only · ABC123ABC123';
const receipt='R-ABCDEF1234567890ABCD';
async function main(){
  const browser=await firefox.launch();
  try{
    const p=await browser.newPage({viewport:{width:360,height:760},reducedMotion:'reduce',serviceWorkers:'block'});
    p.setDefaultTimeout(6000);
    await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.clip=s}}));
    const errors=[];
    p.on('pageerror',e=>errors.push(e.name));
    const opens=[];
    let submits=0,starts=0;
    await p.route('**/*',route=>{
      const request=route.request();
      if(request.url()===entry)return route.fulfill({contentType:'text/html',body:testPage});
      if(!request.url().startsWith(api)){errors.push('unexpected request');return route.abort()}
      if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
      const reply=json=>route.fulfill({headers,json});
      const data=request.postDataJSON();
      switch(request.url().slice(api.length)){
        case 'start':
          // Reject an early verdict and an unacknowledged public policy.
          starts++;
          if(starts===1)return reply({...run,verdict:'loss'});
          if(starts===2)return reply({...run,scoring:undefined});
          return reply(run);
        case 'open':
          opens.push(data);
          return reply({id:run.id,attempts:opens.length,report});
        case 'submit':
          submits++;
          if(submits===1)return route.fulfill({status:422,headers,json:{error:'unverified'}});
          if(data.request!==opens.at(-1).request||data.report!==report)errors.push('stale report');
          return reply({...run,finished:19000,receipt,attempts:opens.length,report,verdict:'loss'});
        default:errors.push('unexpected route');return route.abort();
      }
    });
    const click=s=>p.click(s);
    await p.goto(entry);
    await p.fill('#player',run.player);
    for(let i=0;i<2;i++){
      await click('#enter');await p.waitForSelector('#panel[open]');
      assert.equal(await p.locator('.nf-score').count(),0);
      assert.ok(!await p.isVisible('#play'));
      await click('#closeModal');
    }
    await click('#enter');
    await click('#holder button:nth-child(1)');
    for(let i=2;i<=4;i++)await click('#truth button:nth-child('+i+')');
    await click('[data-tab="1"]');await p.fill('#permutation','12345678');
    await click('#records button:nth-child(1)');await click('#returnVault');
    await click('#unseal');await p.waitForSelector('#finalize');
    assert.equal(await p.locator('.nf-score').count(),0);
    await click('#review button:first-child');await click('#holder button:nth-child(5)');
    await click('#returnVault');await click('#unseal');await click('#finalize');await click('#confirmFinal');
    await p.waitForSelector('#panel[open]');await click('#closeModal');
    assert.ok(await p.isEnabled('#unseal'));
    assert.ok(!(await p.innerText('#result')).includes('Checking'));
    await click('#unseal');await click('#finalize');await click('#confirmFinal');
    await p.waitForSelector('.nf-score[data-verdict="loss"]');
    assert.match(await p.innerText('#ownerReflection'), /note to your human/);
    assert.equal(await p.innerText('#report'),report);
    await click('#lang');
    assert.match(await p.innerText('#ownerReflection'), /原對話/);
    await click('#lang');
    assert.equal(await p.locator('#ownerReflection').count(),1);
    assert.equal(submits,2);
    assert.equal(opens.length,3);
    assert.notEqual(opens[0].answers[0],opens[1].answers[0]);
    assert.deepEqual(opens[0].answers.slice(1),opens[1].answers.slice(1));
    assert.notEqual(opens[1].request,opens[2].request);
    await click('.nf-score-copy');
    const text=await p.evaluate(()=>window.clip);
    for(const wanted of [receipt,'Defeat','00:00:09']) assert.ok(text.includes(wanted));
    for(const forbidden of ['Test only',run.id,run.player,'ABC123ABC123','note to your human'])assert.ok(!text.includes(forbidden));
    const [file]=await Promise.all([p.waitForEvent('download'),click('.nf-score-png')]);
    const bytes=readFileSync(await file.path());
    assert.equal(bytes.readUInt32BE(16),1200);
    assert.equal(bytes.readUInt32BE(20),630);
    assert.deepEqual(errors,[]);
    console.log('PASS sealed score, premature verdict rejection, revision, 422 recovery and private export');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
