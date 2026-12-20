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
  await page.addInitScript(()=>{
    window.writes=[];
    Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>window.writes.push(text)}});
  });
  const copyAfterEdit=async (selector,control,expected)=>{
    await page.locator(selector).evaluate(el=>{el.value+='\nUnrelated text';});
    await page.click(control);
    assert(await page.evaluate(text=>window.writes.at(-1)===text,expected));
    assert(await page.inputValue(selector)===expected);
  };
  await page.goto(entry+'?lang='+lang);
  assert.equal(await page.getAttribute('html','lang'),lang==='zh'?'zh-Hant':'en');
  await visible();
  const policy=await page.getAttribute('meta[http-equiv="Content-Security-Policy"]','content');
  for(const directive of ['default-src','connect-src','base-uri','form-action'])
    assert(policy.split(';').map(s=>s.trim()).includes(directive+" 'none'"));
  assert.equal(await page.locator('dialog[open]').count(),0);
  const title=lang==='zh'?'AI 助理安全':'AI Agent Safety';
  const access=lang==='zh'?'允許一次':'Allow once';
  const scope=lang==='zh'?'原對話':'original chat';
  await page.getByRole('button',{name:title}).focus();
  await page.keyboard.press('Enter');
  assert(await page.getByRole('dialog',{name:title}).isVisible());
  const help=await page.innerText('#panelBody');
  assert(help.includes(access)&&help.includes(scope)&&help.includes(lang==='zh'?'本機':'locally'));
  assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'safety');
  await page.click('#brief');
  const letter=await page.inputValue('#panelBody textarea');
  assert(letter.includes(access)&&letter.includes(scope)&&!letter.includes('file:'));
  assert.equal(await page.evaluate(()=>window.writes.length),0);
  await copyAfterEdit('#panelBody textarea','#copySheet',letter);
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
  assert(brief.includes(lang==='zh'?'original chat':'原對話'));
  assert(brief.endsWith(lang==='zh'?'[End game data]':'【遊戲資料結束】'));
  const line=other+' | 1 | 123456';
  for(const text of [id+' | 1 | 123456',other+' | 2 | 123456',other+' | 1 | 112345',line+'\nMore text']) {
    await page.fill('#reply',text);
    await page.click('#apply');
    assert.equal(await page.inputValue('#answer'),'');
  }
  const paste='<b data-private>Extra notes</b>\n'+other+' ｜ １ ｜ １２３４５６';
  await page.fill('#reply',paste);
  await page.click('#lang');
  assert.equal(await page.inputValue('#reply'),paste);
  assert.equal(await page.locator('[data-private]').count(),0);
  assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('Extra notes')));
  await page.click('#lang');
  await copyAfterEdit('#prompt','#copyBrief',brief);
  assert.equal(await page.evaluate(()=>window.writes.length),2);
  // Older builds retained the entire reply. Resume the same run without displaying the extra text.
  await page.evaluate(reply=>{
    const key='nightfall.ii.preview.2.practice.chat';
    const state=JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key,JSON.stringify({...state,reply,draft:'Unrelated notes'}));
  },paste);
  await page.reload();
  await page.click('#chat');
  assert.equal(await page.inputValue('#reply'),line);
  assert.equal(await page.inputValue('#answer'),'');
  assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('Extra notes')));
  await page.click('#apply');
  assert.equal(await page.inputValue('#answer'),'123456');
  assert.equal(await page.getAttribute('#attempts','data-total'),'0');
  await page.fill('#reply','Another draft');
  assert.equal(await page.inputValue('#answer'),'');
  await page.fill('#answer','Unrelated notes');
  await page.reload();
  await page.click('#chat');
  assert.equal(await page.innerText('#runId'),other);
  assert.equal(await page.inputValue('#reply'),'');
  assert.equal(await page.inputValue('#answer'),'');
  await page.click('#journal');
  const journal=await page.inputValue('#panelBody textarea');
  assert(journal.includes(await page.innerText('#roomTitle')));
  await copyAfterEdit('#panelBody textarea','#copySheet',journal);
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
