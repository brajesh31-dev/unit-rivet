const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../site');
const types = {
  '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml'
};
const server = http.createServer((req, res) => {
  let route = new URL(req.url, 'http://localhost').pathname;
  if (route.startsWith('/unit-rivet/')) route = route.slice('/unit-rivet'.length);
  let file = path.resolve(root, '.' + (route === '/' ? '/index.html' : route));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file = path.join(root, '404.html');
    res.statusCode = 404;
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'text/plain');
  res.end(fs.readFileSync(file));
});

async function exercise(browser, url, width, reducedMotion) {
  const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state: 'visible'});
  assert.equal(await page.locator('#rounded').textContent(), '1.0000');
  assert.equal(await page.locator('#symbol').textContent(), 'in');
  assert.equal(await page.locator('#exact').textContent(), '1');
  assert.equal(await page.locator('#second').isVisible(), false);
  await page.locator('#target').selectOption('m');
  assert.equal(await page.locator('#rounded').textContent(), '0.0254');
  assert.equal(await page.locator('#exact').textContent(), '127 / 5000');

  await page.locator('#preset').selectOption('sum');
  assert.equal(await page.locator('#rounded').textContent(), '0.6096');
  assert.equal(await page.locator('#exact').textContent(), '381 / 625');
  await page.locator('#swap').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#a').inputValue(), '1');
  assert.equal(await page.locator('#pending').isVisible(), true);
  await page.locator('#calculate').click();
  assert.equal(await page.locator('#rounded').textContent(), '0.6096');

  await page.locator('#preset').selectOption('area');
  assert.equal(await page.locator('#length-power').textContent(), '2');
  await page.locator('#digits').selectOption('8');
  assert.equal(await page.locator('#rounded').textContent(), '0.55741824');
  await page.locator('#target').selectOption('ft2');
  assert.equal(await page.locator('#exact').textContent(), '6');
  await page.locator('#preset').selectOption('rate');
  assert.equal(await page.locator('#time-power').textContent(), '-1');
  assert.equal(await page.locator('#exact').textContent(), '30');
  await page.locator('#b').fill('0');
  await page.locator('#calculate').click();
  assert.match(await page.locator('#error').textContent(), /zero/);
  assert.equal(await page.locator('#result').isVisible(), false);
  await page.locator('#preset').selectOption('mismatch');
  assert.match(await page.locator('#error').textContent(), /matching/);
  assert.equal(await page.locator('#steps-empty').isVisible(), true);

  await page.locator('#preset').selectOption('volume');
  assert.equal(await page.locator('#exact').textContent(), '1000');
  await page.locator('#a').fill('1e3');
  await page.locator('#calculate').click();
  assert.match(await page.locator('#error').textContent(), /decimal/);
  await page.locator('#operation').selectOption('multiply');
  await page.locator('#a').fill('2');
  await page.locator('#au').selectOption('m2');
  await page.locator('#b').fill('3');
  await page.locator('#bu').selectOption('s');
  await page.locator('#calculate').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#exact').textContent(), '6');
  assert.equal(await page.locator('#symbol').textContent(), 'm^2 · s');
  assert.equal(await page.locator('#target option').count(), 1);
  await page.locator('#kind').selectOption('1,0');
  assert.equal(await page.locator('#units tr').count(), 7);

  const overflow = await page.evaluate(() => {
    const offenders = [...document.querySelectorAll('body *')]
      .filter(e => !e.closest('.table') && e.getBoundingClientRect().width > 0 &&
        e.getBoundingClientRect().right > innerWidth + 1)
      .map(e => [e.tagName, e.id, e.getBoundingClientRect().right]);
    return {width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth, offenders};
  });
  assert.ok(overflow.scroll <= overflow.width + 1, JSON.stringify(overflow));
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', width, reducedMotion);
}

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/unit-rivet/';
  let browser;
  try {
    if (!process.env.CHROMIUM_PATH) throw Error('CHROMIUM_PATH required');
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, headless: true});
    for (const width of [1280, 768, 390, 320]) {
      for (const motion of ['reduce', 'no-preference']) {
        await exercise(browser, url, width, motion);
      }
    }
    const page = await browser.newPage();
    await page.route('**/catalogue.json', route => route.fulfill({status: 503, body: 'unavailable'}));
    await page.goto(url);
    await page.locator('#failure').waitFor({state: 'visible'});
    await page.unroute('**/catalogue.json');
    await page.locator('#retry').click();
    await page.locator('#lab').waitFor({state: 'visible'});
    assert.equal((await page.goto(url + 'missing')).status(), 404);
    assert.match(await page.title(), /Unit not found/);
    await page.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
