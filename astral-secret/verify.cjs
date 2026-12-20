// Optional development test. No test dependency is needed to play.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = new URL(process.argv[2] || 'http://127.0.0.1:8000/astral-secret/');
const en = process.argv[3] === 'en';
url.searchParams.set('lang', en ? 'en' : 'zh');
const rounds = '一二三四';
const letters = 'ABC';
const compact = (s) => s.replace(/\s+/g, '');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const problems = new Set();
  let scenario = 'initial load';
  try {
    const context = await browser.newContext({
      locale: 'zh-TW',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
      viewport: { width: 1060, height: 920 },
    });
    const allowed = (raw) => {
      const u = new URL(raw);
      return (
        ['data:', 'about:', 'blob:'].includes(u.protocol) ||
        (u.origin === url.origin && u.pathname.startsWith(url.pathname))
      );
    };
    context.on('request', (r) => {
      if (!allowed(r.url())) problems.add('External request: ' + r.url());
    });
    await context.route(/^https?:/, (route) =>
      allowed(route.request().url()) ? route.continue() : route.abort('blockedbyclient'),
    );
    await context.routeWebSocket(/.*/, (ws) => {
      problems.add('Unexpected WebSocket: ' + ws.url());
      ws.close();
    });
    context.on('requestfailed', (r) => problems.add(r.url() + ' ' + r.failure()?.errorText));
    context.on('response', (r) => {
      if (r.status() >= 400) problems.add(r.status() + ' ' + r.url());
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => problems.add(e.stack || e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') problems.add(m.text());
    });

    // Advance the browser clock past animation and duplicate-tap guards.
    // No game state, deck, RNG, or score functions are inspected or patched.
    const epoch = Date.now();
    await page.clock.install({ time: new Date(epoch) });
    await page.clock.pauseAt(new Date(epoch + 10000));
    const advance = () => page.clock.fastForward(1200);
    await page.goto(url.href, { waitUntil: 'load', timeout: 15000 });
    await advance();
    const names = (await page.locator('.caption:visible').allInnerTexts()).map(compact);
    assert.equal(names.length, 9, 'Expected nine visible star names on the opening screen');
    assert.equal(new Set(names).size, 9);
    assert.ok(names.every(Boolean));
    const roster = [...names].sort();
    async function press(selector) {
      await page.locator(selector).evaluate((button) => button.click());
      await advance();
    }

    let played = 0;
    for (const name of names) {
      // 0 = honest, 1–8 = either wrong column on any one of four rounds.
      for (let variation = 0; variation < 9; variation++) {
        const lie = Math.floor((variation - 1) / 2);
        const offset = 1 + ((variation - 1) % 2);
        scenario = JSON.stringify({ name, lieRound: lie + 1, offset });
        if (played) await press('.actions button:last-child');
        await press('#start');
        const pairs = new Set();
        let correct, chosen;
        for (let round = 0; round < 4; round++) {
          const { groups, actual, selected } = await page.evaluate(
            ({ name, shift }) => {
              const visible = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
              const cards = [...document.querySelectorAll('.choice')].filter(visible);
              const groups = cards.map((c) =>
                [...c.querySelectorAll('.caption')]
                  .filter(visible)
                  .map((el) => el.innerText.replace(/\s+/g, '')),
              );
              const actual = groups.findIndex((group) => group.includes(name));
              if (cards.length !== 3 || actual < 0)
                throw Error('Invalid visible groups ' + JSON.stringify(groups));
              const selected = (actual + shift) % 3;
              const labels = cards.map((c, i) => c.querySelector('.letter')?.innerText.trim() || 'ABC'[i]);
              cards[selected].click();
              return { groups, actual: labels[actual], selected: labels[selected] };
            },
            { name, shift: round === lie ? offset : 0 },
          );
          assert.deepEqual(groups.flat().sort(), roster, 'Each round must display every star once');
          for (const group of groups) {
            assert.equal(group.length, 3);
            for (let i = 0; i < 3; i++)
              for (let j = i + 1; j < 3; j++) {
                pairs.add([group[i], group[j]].sort().join('|'));
              }
          }
          if (round === lie) {
            correct = actual;
            chosen = selected;
            assert.ok(letters.includes(correct) && letters.includes(chosen) && chosen !== correct);
          }
          await advance();
        }
        assert.equal(pairs.size, 36, 'Every pair must be together exactly once');
        const [titles, truth, evidence] = await page.evaluate(() => {
          const read = (q) =>
            [...document.querySelectorAll(q)]
              .filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
              .map((el) => el.innerText.replace(/\s+/g, ''));
          return [read('h2'), read('.truth')[0], read('.evidence')[0]];
        });
        assert.deepEqual(
          names.filter((n) => titles.some((t) => t.includes(n))),
          [name],
          titles.join(' / '),
        );
        assert.ok(truth && evidence, 'Missing visible truth or evidence');
        assert.ok(evidence.includes(name), evidence);
        if (en) {
          assert.equal(truth, lie < 0 ? 'Youtoldthetrutheverytime.' : 'Youliedinround' + (lie + 1) + '.');
          if (lie < 0) assert.ok(evidence.includes('allfour'));
          else assert.equal(evidence, 'Youpicked' + chosen + ',butthe' + name + 'wasin' + correct + '.');
        } else if (lie < 0) {
          assert.match(truth, /沒|誠實|真話|說實話|全對|都對|沒有說謊/);
          assert.doesNotMatch(truth, /第[一二三四1-4]輪/);
          assert.match(evidence, /每|都|四|4/);
        } else {
          assert.match(truth, new RegExp('第[' + rounds[lie] + (lie + 1) + ']輪'));
          assert.match(truth, /騙|謊|藏|瞞/);
          assert.deepEqual(evidence.match(/[ABC]/g), [chosen, correct], evidence);
        }
        played++;
      }
    }
    assert.equal(played, 81);
    await page.waitForTimeout(80);
    assert.deepEqual([...problems], []);
    console.log(
      en ? 'English' : '繁中',
      'PASS: 81 scenarios (9 honest, 72 with one lie), 324 visible deals, 0 external requests or browser errors.',
    );
  } catch (err) {
    console.error('Failed scenario:', scenario, [...problems]);
    throw err;
  } finally {
    await browser.close();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
