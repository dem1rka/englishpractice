import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = process.env.WORDPORT_TEST_URL ?? 'http://127.0.0.1:5188/';
const routes = {
  'wildlife-watch': 'Last Van Out', 'pocket-market': 'Pallet Call',
  'sound-dock': 'Harbour Bearings', 'tense-tunnel': 'Last Slot',
  'house-of-clues': 'Slip Lock', 'robot-routine': 'One Sheet', 'lost-and-found': 'Quay Power',
};
const screenshots = '.hallmark/elementary-qa';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.setDefaultTimeout(5000);
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });

const button = (name, surface = page) => surface.getByRole('button', { name, exact: typeof name === 'string' }).first();
const click = async (...names) => { for (const name of names) await button(name).click(); };
const shown = text => page.getByText(text, { exact: true }).first().waitFor();
const times = (name, n) => Array(n).fill(name);
const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'Viewport overflows on ' + page.url());
const open = async id => {
  await page.goto(root + '#game/' + id);
  await page.locator('.redesign .arc-surface').waitFor();
  assert.equal(await page.locator('h1').innerText(), routes[id]);
  await fits();
};
const outcome = async (success, title) => {
  const result = page.locator('.port-outcome');
  await result.waitFor();
  assert.equal(await result.getAttribute('data-outcome'), success ? 'success' : 'failure');
  assert.equal(await result.locator('h3').innerText(), title);
};
const win = async (title, last = false) => {
  await outcome(true, title);
  await click(last ? 'Close the shift' : 'Next assignment');
  if (last) await shown('3 of 3 assignments completed.');
};
const shot = async name => page.locator('.port-mission').screenshot({
  path: screenshots + '/verified-' + name + '.png', animations: 'disabled',
});
const pack = async (id, row, col) => click(new RegExp('^' + id + ' '), 'Row ' + row + ', column ' + col);
const coord = i => 'row ' + (Math.floor(i / 4) + 1) + ', column ' + (i % 4 + 1);
const selectPaper = i => click(new RegExp('^Paper ' + coord(i)));
const gate = 'Open next gate';
const ferry = /^Ferry The ferry/, skiff = /^Skiff The skiff/, tug = /^Tug The tug/;

async function dispatch() {
  await open('wildlife-watch');
  await click('At six', 'Ferry', 'Read old report');
  await shown('Ferry was off at six.');
  await shown('7 min left');
  await click('At six', 'Gate', 'Read live report');
  await shown('Gate is off now.');
  await click(...times('Wait one minute', 6));
  await outcome(false, 'Cargo too warm');
  await click('Replay assignment', 'Fix Gate', 'Cold room', 'Fix Cold room');
  await shot('last-van');
  await click('Wait one minute');
  await win('Cargo cold');
  await click('Power', 'Fix Power', 'Van 2 to Gate', 'Wait one minute');
  await win('Cargo cold');
  await click('Fix Gate', 'Ferry', 'Fix Ferry', 'Cold room', 'Fix Cold room');
  await win('Cargo cold', true);
  await click('Replay the shift');
  await shown('7 min left');
}

async function pallet() {
  await open('pocket-market');
  await click('Rotate', 'Row 1, column 1', 'Lift');
  await pack('Camera', 1, 1); await pack('Water', 1, 3); await pack('Blanket', 3, 1); await pack('Radio', 2, 4);
  await click('Road test');
  await outcome(false, 'Load failed the road test');
  await click('Replay assignment');
  await pack('Camera', 1, 1); await pack('Water', 1, 3); await pack('Blanket', 3, 1); await pack('Radio', 2, 5);
  await shot('pallet');
  await click('Road test');
  await win('Load delivered');
  await pack('Camera', 1, 1); await pack('Water', 1, 4); await pack('Blanket', 2, 2); await pack('Radio', 1, 3);
  await click('Road test');
  await win('Load delivered');
  await pack('Camera', 1, 1); await pack('Water', 2, 2); await pack('Blanket', 2, 4); await pack('Radio', 1, 4);
  await click('Road test');
  await win('Load delivered', true);
}

async function bearings() {
  await open('sound-dock');
  await click('Play radio call', 'Show radio text');
  await shown('Moon here. We need a pilot. We are east of Pier 2.');
  await page.waitForFunction(() => document.querySelector('.redesign audio')?.currentTime > 0);
  await click('North', 'North', 'North', 'East', 'East');
  await outcome(false, 'Boat grounded');
  await click('Replay assignment', 'North', 'North', 'East', 'Sweep sonar');
  await shown('Sweep found a contact.');
  await shot('harbour');
  await click('East', 'Take crew aboard', 'South', 'South', 'West', 'West');
  await win('Crew home');
  await click('Show radio text');
  await shown('Moon here. We need a pilot. We are west of Pier 2.');
  await click('North', 'West', 'West', 'West', 'North', 'Take crew aboard', 'South', 'East', 'East', 'South');
  await win('Crew home');
  await click('East', 'East', 'East', 'North', 'North', 'North', 'Take crew aboard', 'South', 'South', 'South', 'West');
  await win('Crew home', true);
}

async function shift() {
  await open('tense-tunnel');
  const min = 'Advance minute', wash = 'Send to Wash', check = 'Send to Check', load = 'Send to Load', express = 'Use express check';
  const blue = /^Blue van /, white = /^White van /, green = /^Green van /;
  await click(check);
  await shown('Blue van cannot start that job now.');
  await click(...times(min, 6));
  await outcome(false, 'Yard closed');
  await click('Replay assignment', blue, wash, white, check, express);
  assert.ok(await button(express).isDisabled());
  await shot('last-slot');
  await click(min, blue, check, white, load, green, wash, min, green, load, min);
  await win('Vans dispatched');
  await click(blue, wash, white, check, express, min, blue, check, min, white, load, green, wash, min, green, check, min, min);
  await win('Vans dispatched');
  await click(white, check, min, blue, wash, min, blue, check, white, load, green, wash, min, green, load, min);
  await win('Vans dispatched', true);
}

async function lock() {
  await open('house-of-clues');
  await click('Transfer west to east', gate);
  assert.match(await page.getByRole('status').textContent(), /Gate blocked/);
  await click(...times('Wait one minute', 9));
  await outcome(false, 'Lock closed');
  await click('Replay assignment', /^Fill east/, ferry, gate);
  await shot('slip-lock');
  await click(gate, gate, skiff, gate, gate, gate);
  await win('Boats through');
  await click(skiff, gate, gate, gate, /^Fill west/, /^Fill west/, /^Fill east/, tug, gate, gate, gate);
  await win('Boats through');
  await click('Transfer west to east', /^Fill east/, skiff, gate, gate, /^Fill west/, tug, gate, skiff, gate, /^Fill east/, tug, gate, gate);
  await win('Boats through', true);
}

async function sheet() {
  await open('robot-routine');
  const makeSigns = async (long, square, seams, turns = 0) => {
    for (const [a,b] of seams) { await selectPaper(a); await click('Cut to ' + coord(b)); }
    await selectPaper(long);
    await click(...times('Turn piece', turns), 'Fit long frame');
    await selectPaper(square);
    await click('Fit square frame');
  };
  const topSeams = [[1,2],[0,4],[1,5],[2,6],[5,6],[6,10],[7,11]];
  await click('Fit long frame');
  await shown('The part does not match the frame and its marks. Try a turn or a different cut.');
  await click('Finish signs');
  await outcome(false, 'Frames left empty');
  await click('Replay assignment');
  await makeSigns(0, 6, topSeams);
  await shot('one-sheet');
  await click('Finish signs');
  await win('Signs installed');
  await makeSigns(0, 6, topSeams, 2);
  await click('Finish signs');
  await win('Signs installed');
  await makeSigns(8, 2, [[8,4],[9,5],[9,10],[2,1],[6,5],[6,10],[7,11]]);
  await click('Finish signs');
  await win('Signs installed', true);
}

async function power() {
  await open('lost-and-found');
  const run = 'Run current', dock = 'Feed dock', pump = 'Feed pump';
  const west = 'Radio from west', east = 'Radio from east', tie = 'Join the buses', battery = 'Connect battery';
  await click(tie, run);
  await outcome(false, 'Breaker tripped');
  await click('Replay assignment', dock, east, run, pump, run);
  await outcome(false, 'Service request missed');
  await click('Replay assignment', dock, east, run, dock, pump, run);
  await shot('quay-power');
  await click(pump, dock, run);
  await win('Service stayed on');
  await click(dock, east, battery, run, dock, pump, run, tie, run);
  await win('Service stayed on');
  await click(pump, west, battery, run, run, pump, dock, tie, run);
  await win('Service stayed on', true);
}

try {
  for (const id of Object.keys(routes)) {
    await open(id);
    assert.ok(await page.locator('.play-board button:enabled').count(), routes[id]);
  }
  assert.deepEqual(errors, []);
  if (process.argv.includes('--preflight')) {
    console.log('Seven game routes mounted with enabled controls and zero runtime errors.');
  } else {
    await mkdir(screenshots, { recursive: true });
    for (const play of [dispatch, pallet, bearings, shift, lock, sheet, power]) {
      await play();
      console.log(play.name + ' passed all three assignments and the failure path');
    }
    for (const [width, height, mode] of [[1440,900,'dark'], [390,844,'light'], [320,760,'dark']]) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
      await page.evaluate(theme => localStorage.setItem('wordport-theme', theme), mode);
      await page.reload();
      for (const id of Object.keys(routes)) {
        await open(id);
        assert.equal(await page.locator('html').getAttribute('data-mode'), mode);
        await page.evaluate(() => document.fonts.ready);
      }
      if (width === 390) await shot('light-mobile');
    }
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const touch = await phone.newPage();
    await touch.goto(root + '#game/house-of-clues');
    for (const name of [/^Fill east/, gate, gate, gate, skiff, gate, gate, gate]) await button(name, touch).tap();
    await touch.getByRole('heading', { name: 'Boats through', exact: true }).waitFor();
    await phone.close();

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(root + '#home');
    await page.locator('.hero h1').waitFor();
    await fits();
    await page.goto(root + '#game/signal-tower');
    await page.locator('.round-heading h2').waitFor();
    assert.equal(await page.locator('h1').innerText(), 'Signal Tower');
    assert.deepEqual(errors, []);
    console.log('21 cleared assignments, radio audio, touch, both themes, homepage and legacy route passed.');
  }
} finally {
  await browser.close();
}
