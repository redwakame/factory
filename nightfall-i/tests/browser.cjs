'use strict';

// UI smoke test. All sample replies are synthetic. No judge or solution set needed.
const { firefox } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFile } = require('node:fs/promises');

const file = resolve(process.argv[2] || resolve(__dirname, '../dist/Nightfall-I.html'));
const url = pathToFileURL(file).href;
let step = 'launch Firefox';
function check(ok) {
  if (!ok) throw new Error(step);
}

async function main() {
  const browser = await firefox.launch();
  try {
    const context = await browser.newContext({
      offline: true, reducedMotion: 'reduce', serviceWorkers: 'block',
      viewport: { width: 390, height: 844 }
    });
    context.setDefaultTimeout(5000);
    let errors = 0;
    const page = await context.newPage();
    page.on('pageerror', () => errors++);
    page.on('request', r => { if (/^https?:/.test(r.url())) errors++; });
    const click = selector => page.click(selector);
    const value = () => page.inputValue('#chatReply');
    const id = () => page.innerText('#roundName');
    const apply = async text => {
      await page.fill('#chatReply', text);
      await click('#applyChat');
    };

    step = 'read a prompt and compare its TXT export';
    await page.goto(url);
    await click('#enterChat');
    const chat = await id();
    const prompt = await page.inputValue('#chatPrompt');
    check(prompt.includes(chat) && prompt.includes('守夜') && chat.length > 0);
    const download = page.waitForEvent('download');
    await click('#downloadChat');
    check(await readFile(await (await download).path(), 'utf8') === prompt);

    step = 'reject a foreign run and an answer from a different room';
    const answer = chat + ' | 1 | 6 | 2 4 6';
    for (const invalid of [answer.replace(chat, 'NF1-TEST0-00000000'), chat + ' | 2 | 12345678 | 1']) {
      await apply(invalid);
      check(await page.getAttribute('#chatReply', 'aria-invalid') === 'true');
      check(!await page.isVisible('#nextChat'));
    }

    step = 'apply a fenced reply and preserve it across a language switch';
    await apply(['```txt', answer, '```'].join('\n'));
    check(await value() === answer && await page.isVisible('#nextChat'));
    await click('#lang');
    const english = await page.inputValue('#chatPrompt');
    check(english !== prompt && english.includes(chat) && english.includes('sentries'));
    check(await value() === answer);

    step = 'retain a draft on navigation without replacing the applied reply';
    await page.fill('#chatReply', 'unfinished');
    await click('[data-tab="3"]');
    check(await page.isDisabled('#unseal') && (await page.innerText('#review')).includes('Reply not applied'));
    await click('[data-tab="0"]');
    check(await value() === 'unfinished');
    await click('#clearReply');
    check(await value() === answer);
    await click('#nextChat');
    await apply(chat + ' | 2 | 87654321 | 1');
    check(await page.isVisible('#nextChat'));
    await click('#leave');

    step = 'save a separate autonomous session';
    await click('#enter');
    const solo = await id();
    check(solo !== chat && !await page.isVisible('#chatRoom'));
    await page.locator('#holder button').first().click();
    await click('#leave');
    await click('#enterChat');
    check(await id() === chat);
    await page.fill('#chatReply', 'unsaved draft');

    step = 'reload both sessions and restore only applied changes';
    await page.reload();
    await click('#enterChat');
    check(await id() === chat && await value() === chat + ' | 2 | 87654321 | 01');
    await click('[data-tab="0"]');
    check(await value() === answer && await page.inputValue('#chatPrompt') === english);
    await click('#leave');
    await click('#enter');
    check(await id() === solo && await page.locator('#holder button').first().getAttribute('aria-pressed') === 'true');
    step = 'no page errors or network requests';
    check(!errors);
    console.log('PASS offline chat relay, language switch, drafts and independent saves');
  } finally {
    await browser.close();
  }
}

main().catch(() => {
  console.error('FAIL at ' + step);
  process.exitCode = 1;
});
