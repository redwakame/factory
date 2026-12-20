// Public regression checks. No fixture answers, links or server required.
'use strict';
const {firefox} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const entry = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function smoke(browser, lang, width) {
  const ctx = await browser.newContext({offline:true,viewport:{width,height:790}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.name));
  page.on('request',r=>{ if(/^https?:/.test(r.url())) errors.push('Unexpected remote request'); });
  const visible=async () => {
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await page.goto(entry+'?lang='+lang);
  assert.equal(await page.getAttribute('html','lang'),lang==='zh'?'zh-Hant':'en');
  await visible();
  await page.click('#brief');
  assert(!(await page.inputValue('#panelBody textarea')).includes('file:'));
  await page.keyboard.press('Escape');
  await page.click('#solo');
  const id=await page.innerText('#runId');
  assert.match(id,/^NF2-[A-Z0-9]{12}$/);
  assert.equal(await page.locator('nav button:disabled').count(),8);
  await page.click('[data-tile="1"]');
  await page.click('[data-tile="2"]');
  await page.click('#undo');
  await page.click('#lang');
  assert.equal(await page.inputValue('#answer'),'1');
  await page.click('#check');
  assert.equal(await page.getAttribute('#attempts','data-total'),'0');
  assert((await page.innerText('#feedback')).length>0);
  await visible();
  await page.click('#back');
  await page.click('#chat');
  const other=await page.innerText('#runId');
  assert.notEqual(id,other);
  const brief=await page.inputValue('#prompt');
  assert(brief.includes(other)&&!brief.includes(id)&&!brief.includes('@'));
  assert(brief.includes(await page.innerText('#roomTitle')));
  for(const text of [id+' | 1 | 123456',other+' | 2 | 123456',other+' | 1 | 112345']) {
    await page.fill('#reply',text);
    await page.click('#apply');
    assert.equal(await page.inputValue('#answer'),'');
  }
  await page.fill('#reply','Here is my answer.\n'+other+' ｜ １ ｜ １２３４５６');
  await page.click('#apply');
  assert.equal(await page.inputValue('#answer'),'123456');
  await page.fill('#reply','Another draft');
  assert.equal(await page.inputValue('#answer'),'');
  await page.reload();
  await page.click('#chat');
  assert.equal(await page.innerText('#runId'),other);
  assert.equal(await page.inputValue('#reply'),'Another draft');
  await page.click('#journal');
  assert((await page.inputValue('#panelBody textarea')).includes(await page.innerText('#roomTitle')));
  await page.click('#close');
  await visible();
  await page.click('#back');
  await page.click('#solo');
  assert.equal(await page.innerText('#runId'),id);
  assert.equal(await page.inputValue('#answer'),'1');
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  const browser=await firefox.launch({headless:true});
  try {
    for(const lang of ['zh','en']) for (const width of [320,390,768,1366]) {
      await smoke(browser,lang,width);
      console.log('PASS',lang,width);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
