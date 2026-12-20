'use strict';

// Exercise the built series browser with local art and a stub for Nightfall II.
// Never follow an original game's invitation link.
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {firefox} = require('playwright');

const entry = 'https://redwakame.github.io/factory/nightfall-i/ranked/';
const city = 'https://redwakame.github.io/factory/nightfall-ii/ranked/?lang=';
const canary = 'PrivateQA';
const games = ['', 'city', 'dusk', 'vault', 'palace', 'gallery', 'midnight'];
const numbers = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const assets = new URL('../assets/', entry).href;
const art = games.map(game => assets + (!game ? 'nightfall-i.webp' :
  'series/' + game + (game === 'midnight' ? '.svg' : '.webp')));

async function checkWidth(page) {
  const overflow = await page.evaluate(() => {
    const elements = document.querySelectorAll('html, #home, #nf-series, #nf-series *');
    return [...elements].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      .map(el => [el.id || el.className || el.tagName, el.scrollWidth - el.clientWidth]);
  });
  assert.deepEqual(overflow, [], 'horizontal overflow at ' + page.viewportSize().width + 'px');
}

async function checkGame(page, index, language) {
  const english = language === 'en';
  const cards = page.locator('#nf-grid button');
  assert.deepEqual(await cards.evaluateAll(items => items.map(b => b.getAttribute('aria-pressed'))),
    games.map((_, i) => String(i === index)));
  const title = await page.innerText('#nf-title');
  const story = await page.innerText('#nf-story');
  const rank = await page.innerText('#nf-rank');
  for (const text of [title, story, rank]) assert.match(text, english ? /[a-z]/i : /\p{Script=Han}/u);
  const label = await cards.nth(index).getAttribute('aria-label');
  assert.ok(label.startsWith(numbers[index] + ' ') && label.includes(title) && label.includes(rank));
  await page.locator('#nf-art').evaluate(img => img.decode());
  assert.equal(await page.locator('#nf-art').evaluate(img => img.currentSrc), art[index]);
  const upgraded=index>=2 && index<=5 && page.viewportSize().width>=600;
  if(upgraded)await page.waitForSelector('#nf-requires a');
  const requires = await page.innerText('#nf-requires');
  assert.match(await page.innerText('#nf-note'), english ? /estimated difficulty/i : /難度為試評/);
  assert.equal(await page.isVisible('#nf-first'), index === 0);
  assert.equal(await page.isVisible('#nf-open'), index !== 0);
  const link = page.locator('#nf-open');
  if (index === 0) {
    assert.match(requires, english ? /no invitation/i : /免邀請/);
    assert.equal(await link.getAttribute('href'), null);
  } else if (index === 1) {
    assert.match(await link.innerText(), english ? /enhanced edition/i : /加強版/);
    assert.match(requires, english ? /English and Traditional Chinese/i : /繁中與英文/);
    assert.match(requires, english ? /no invitation/i : /免邀請/);
    assert.match(requires, english ? /online scoring/i : /線上計分/);
    assert.match(requires, english ? /download.*offline/i : /下載離線版/);
    assert.equal(await link.getAttribute('href'), '../../nightfall-ii/ranked/?lang=' + language);
    assert.equal(await link.evaluate(a => a.href), city + language);
    assert.equal(await link.getAttribute('target'), null);
  } else if (upgraded) {
    assert.equal(await link.getAttribute('href'),'../../nightfall-'+numbers[index].toLowerCase()+'/ranked/?lang='+language);
    assert.equal(await link.getAttribute('target'),null);
    assert.match(requires,english?/no invitation/i:/免邀請/);
    assert.equal(await page.getAttribute('#nf-requires a','href'),'https://fortress.muse-ai.cv/'+games[index]+'/');
  } else {
    assert.match(requires, english ? /invitation/i : /邀請/);
    assert.match(requires, english ? /Traditional Chinese/i : /繁體中文/);
    assert.equal(await link.getAttribute('href'), 'https://fortress.muse-ai.cv/' + games[index] + '/');
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.ok(await link.evaluate(a => a.relList.contains('noopener') && a.relList.contains('noreferrer')));
  }
  await checkWidth(page);
  return story;
}

async function exercise(browser, language, width) {
  const url = entry + '?lang=' + language + '&private=' + canary;
  const ctx = await browser.newContext({
    locale:language === 'en' ? 'zh-TW' : 'en-US', viewport:{width,height:800},
    reducedMotion:'reduce', serviceWorkers:'block'
  });
  ctx.setDefaultTimeout(5000);
  const loaded = new Set(), blocked = [], errors = [];
  let initial = true;
  await ctx.route('**/*', route => {
    const req = route.request();
    if (initial && req.isNavigationRequest() && req.url() === url) {
      initial = false;
      return route.fulfill({path:resolve(__dirname,'../ranked/index.html'), contentType:'text/html; charset=utf-8'});
    }
    if (req.method() === 'GET' && req.resourceType() === 'image' && art.includes(req.url())) {
      loaded.add(req.url());
      return route.fulfill({path:resolve(__dirname,'../assets',req.url().slice(assets.length))});
    }
    const crest = /^https:\/\/redwakame\.github\.io\/factory\/nightfall-(iii|iv|v|vi)\/ranked\/(seal|mist)\.svg$/.exec(req.url());
    if (crest && req.method()==='GET' && req.resourceType()==='image') {
      assert.ok(!req.headers().referer);
      const available = width >= 600;
      if (!available) return route.fulfill({status:404,body:''});
      return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"/>'});
    }
    blocked.push(req.url());
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on('pageerror', err => errors.push(err.name));
  ctx.on('page', () => errors.push('unexpected new tab'));
  const address = url + '#room-' + canary;
  await page.goto(address);
  const unexpectedNavigation = () => errors.push('unexpected navigation');
  page.on('framenavigated', unexpectedNavigation);
  assert.ok((await page.getAttribute('html','lang')).startsWith(language));
  // Save the current language so we can detect any changes to runs or drafts.
  await page.click('#lang');
  await page.click('#lang');
  await page.fill('#player', canary);
  const saved = () => page.evaluate(() => Object.entries(localStorage).sort());
  const before = await saved();
  await checkWidth(page);
  assert.equal(loaded.size, 0, 'series art loaded before opening');

  const open = async () => {
    await page.click('#nf-pick');
    await page.waitForSelector('dialog#nf-series[open]');
  };
  await open();
  await page.waitForFunction(() => [...document.querySelectorAll('#nf-series img')]
    .every(img => img.complete && img.naturalWidth > 0));
  assert.deepEqual(loaded, new Set(art), 'load all seven pictures on first open');
  const cards = page.locator('#nf-grid button');
  assert.equal(await cards.count(), games.length);
  const stories = new Set();
  for (let i = 0; i < games.length; i++) {
    if (i) await cards.nth(i).click();
    stories.add(await checkGame(page,i,language));
  }
  assert.equal(stories.size, games.length);
  for (const [key, index] of [['Home',0], ['End',6], ['Home',0], ['ArrowRight',1]]) {
    await page.keyboard.press(key);
    assert.ok(await cards.nth(index).evaluate(b => b === document.activeElement));
    await checkGame(page,index,language);
  }
  for (const lang of [language === 'en' ? 'zh' : 'en', language]) {
    await page.click('#nf-lang');
    assert.ok((await page.getAttribute('html','lang')).startsWith(lang));
    await checkGame(page,1,lang);
    assert.equal(await page.inputValue('#player'), canary);
  }
  await page.click('#nf-close');
  await page.waitForSelector('#nf-pick:focus');
  await open();
  await page.keyboard.press('Escape');
  await page.waitForSelector('#nf-pick:focus');
  await open();
  await cards.first().click();
  await checkGame(page,0,language);
  await page.click('#nf-first');
  await page.waitForSelector('#player:focus');
  assert.ok(!await page.isVisible('#nf-series') && !await page.isVisible('#play'));
  assert.equal(await page.inputValue('#player'), canary);
  assert.deepEqual(await saved(), before, 'browsing modified saved runs or drafts');
  assert.equal(page.url(), address);

  // Switching from an external game must restore same-tab navigation. Only
  // the selected language can reach II, even in the Referer header.
  await open();
  await cards.last().click();
  await cards.nth(1).click();
  const chosen = language === 'en' ? 'zh' : 'en';
  await page.click('#nf-lang');
  await checkGame(page,1,chosen);
  const destination = city + chosen;
  page.off('framenavigated', unexpectedNavigation);
  await page.route(destination, route => {
    const req = route.request();
    if (req.method() !== 'GET' || !req.isNavigationRequest() || req.headers().referer) errors.push('unexpected II request');
    return route.fulfill({contentType:'text/html', body:'Nightfall II'});
  });
  await Promise.all([page.waitForURL(destination), page.click('#nf-open')]);
  assert.equal(await page.innerText('body'), 'Nightfall II');
  assert.equal(ctx.pages().length, 1);
  assert.deepEqual(blocked, [], 'unexpected request');
  assert.deepEqual(errors, [], 'unexpected page activity');
  await ctx.close();
}

async function test() {
  const browser = await firefox.launch();
  try {
    for (const language of ['zh','en']) {
      for (const width of [320,768,1280]) await exercise(browser,language,width);
    }
    console.log('PASS bilingual series browser, art, layout, keyboard, same-tab II, original links and isolation');
  } finally {
    await browser.close();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
