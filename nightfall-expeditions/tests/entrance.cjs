'use strict'
// Inspect public, built files. Never contact GitHub Pages or start a real game.
const {firefox} = require('playwright')
const assert = require('node:assert/strict')
const {existsSync} = require('node:fs')
const {resolve,sep} = require('node:path')
const root = resolve(__dirname,'..','..')
const base = 'https://redwakame.github.io/factory/'
const editions = ['iii','iv','v','vi'].filter(id=>existsSync(resolve(root,'nightfall-'+id,'ranked','entry.js')))

async function check(browser,id,lang,width) {
  const page = await browser.newPage({viewport:{width,height:800}})
  const problems = []
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>problems.push(e.message))
  await page.route('**/*',async route=>{
    const req=route.request()
    const url=req.url()
    const path=resolve(root,new URL(url).pathname.slice('/factory/'.length))
    if(req.method()==='GET' && url.startsWith(base) && path.startsWith(root+sep) &&
        /\.(?:html|js|css|webp|woff2?|svg)$/.test(path) && existsSync(path)){
      return route.fulfill({path})
    }
    problems.push(req.method()+' '+new URL(url).origin)
    return route.abort()
  })
  const entry = base+'nightfall-'+id+'/ranked/?lang='+lang
  try {
    await page.goto(entry.replace('/?','/index.html?')+'&untrusted=QA')
    await page.waitForSelector('#entry')
    assert.equal(await page.locator('#scoring option').count(),3)
    assert.equal(await page.locator('#scoring').inputValue(),'public')
    assert.equal(await page.locator('#elapsed').isVisible(),false)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    assert.equal(await page.locator('#cover').evaluate(x=>x.naturalWidth>0),true)
    await page.fill('#player','AliasQA')
    await page.click('#brief')
    const letter=await page.locator('#details textarea').inputValue()
    assert.ok(letter.includes(entry))
    assert.ok(letter.includes('AI Agent Safety'))
    assert.ok(letter.includes(id.toUpperCase()))
    assert.doesNotMatch(letter,/untrusted|AliasQA/)
    assert.match(letter,lang==='zh'?/內建瀏覽功能/:/browser tool/)
    if(lang==='en')assert.doesNotMatch(letter,/\p{Script=Han}/u)
    await page.click('#close')
    await page.click('#safety')
    const safety=await page.innerText('#details')
    assert.match(safety,lang==='zh'?/資料保存/:/Data and retention/)
    await page.click('#close')
    await page.click('#history')
    assert.equal(await page.locator('.saved').count(),0)
    assert.deepEqual(problems,[])
    console.log('PASS',id.toUpperCase(),lang,width)
  } finally {await page.close()}
}

async function main(){
  assert.ok(editions.length>0)
  const browser=await firefox.launch()
  try {
    for(const id of editions){
      for(const lang of ['zh','en']){
        await Promise.all([360,1280].map(width=>check(browser,id,lang,width)))
      }
    }
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
