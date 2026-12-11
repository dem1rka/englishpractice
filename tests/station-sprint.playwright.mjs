
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const url=(process.env.WORDPORT_TEST_URL??'http://127.0.0.1:5188/')+'#game/station-sprint';
const evidence='.hallmark/elementary-qa';
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  await page.addInitScript(()=>{
    sessionStorage.setItem('wordport-station-timetables','[2,2,2]');
    Math.random=()=>0;
  });
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.setDefaultTimeout(4000);
  await page.clock.install();
  await page.clock.pauseAt(Date.now()+1200);
  await page.goto(url);
  const tick=ms=>page.clock.runFor(ms);
  const button=name=>page.getByRole('button',{name,exact:true});
  const show=name=>page.getByRole('heading',{name,exact:true}).waitFor();
  const see=text=>page.getByText(text,{exact:true}).waitFor();
  const click=async name=>{await button(name).click({force:true});await tick(110);};
  const position=()=>page.locator('canvas').evaluate(el=>[Number(el.dataset.x),Number(el.dataset.y),Number(el.dataset.time)]);
  const until=async time=>{
    const [, , at]=await position();
    if (at<time) await tick((time-at)*1000+130);
  };
  const shot=slug=>page.screenshot({path:evidence+'/dispatch-'+slug+'.png',scale:'css'});
  const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  async function go(x,y,keys=arrows) {
    for (let i=0;i<110;i++) {
      if (await page.getByRole('heading',{name:'Shift cleared',exact:true}).count()) return;
      const [px,py]=await position();
      assert.ok(Number.isFinite(px)&&Number.isFinite(py),'Run this exercise against the Vite dev server.');
      const active=[];
      if (Math.abs(px-x)>10) active.push(px>x?keys[0]:keys[1]);
      if (Math.abs(py-y)>10) active.push(py>y?keys[2]:keys[3]);
      if (!active.length) return;
      for(const direction of active) await page.keyboard.down(direction);
      await tick(105);
      for(const direction of active) await page.keyboard.up(direction);
      if (await page.getByRole('heading',{name:'Train missed',exact:true}).count()) break;
    }
    assert.fail('Could not reach '+x+','+y+' from '+await position());
  }
  async function use(label,optional=false) {
    if (optional && !await button('E '+label).count()) return;
    await button('E '+label).waitFor();
    await page.keyboard.press('e');
    await tick(115);
  }

  await tick(550);
  await show('Night Dispatch');
  await shot('brief');
  await click('Start shift');
  assert.match(await page.locator('audio').getAttribute('src'),/eastport-1-opening\.wav$/);
  await until(15.2);
  await show('Train missed');
  await shot('missed');
  await click('Replay shift');
  await go(179,106); await use('Guide Mira');
  await go(503,106); await go(503,219); await go(620,219); await tick(320);
  await use('Leave Mira at platform 2');
  await see('Mira is waiting at platform 2. No train Mira can take is due here.');
  await shot('wrong-platform');
  await use('Guide Mira');
  await see('Mira is following you.');
  await page.keyboard.press('Escape'); await tick(125); await show('Shift paused');
  await click('Restart shift');
  assert.ok((await position())[2]<1);
  await go(179,106,['a','d','w','s']); await use('Guide Mira');
  await go(342,106); await shot('play');
  await go(620,106); await tick(320); await use('Leave Mira at platform 1');
  await go(332,106); await go(332,343); await go(223,343); await use('Guide Sol');
  await go(620,343); await tick(420); await use('Leave Sol at platform 3');
  await until(19.6);
  await show('Shift cleared'); await shot('win');

  await click('Next shift'); await click('Start shift');
  await go(290,106); await use('Guide Jo');
  await go(337,188); await use('Open service gate');
  await see('Service gate open. Stairs closed.');
  await go(337,219); await go(503,219);
  await page.keyboard.press('p'); await tick(125);
  await show('Shift paused');
  const paused=await position();
  await tick(1500);
  assert.deepEqual(await position(),paused);
  await click('Resume shift'); await until(6.15);
  await see('The Eastport train is now at platform 3.');
  assert.match(await page.locator('audio').getAttribute('src'),/eastport-3-change\.wav$/);
  await shot('platform-change');
  await go(503,341); await go(620,341); await tick(350); await use('Leave Jo at platform 3');
  await go(171,341); await use('Guide Lina');
  await go(499,341); await go(501,219); await go(620,219); await tick(300); await use('Leave Lina at platform 2',true);
  await go(504,219); await go(504,341); await go(291,341); await go(291,327); await use('Guide Teo');
  await go(333,331); await go(333,219); await go(505,219); await go(505,106); await go(620,106);
  await tick(300); await use('Leave Teo at platform 1',true); await until(30);
  await show('Shift cleared'); await see('3 of 3 passengers aboard.');

  await click('Next shift'); await click('Start shift');
  await go(197,105); await use('Guide Ada'); await go(333,106); await go(335,219); await go(620,219);
  await tick(320); await use('Leave Ada at platform 2');
  await go(333,219); await go(333,108); await go(291,108); await use('Guide Ren');
  await go(333,106); await go(333,219); await go(620,219); await tick(330); await use('Leave Ren at platform 2',true);
  await shot('boarding');
  await go(500,219); await go(500,341); await go(164,341); await use('Guide Niko');
  await go(620,341); await until(27);
  await show('Shift cleared'); await see('3 of 3 passengers aboard.');
  await click('View dispatch report'); await show('Night Dispatch complete');
  await see('8 of 8 passengers aboard across three shifts.');
  await shot('campaign');
  await click('Play again'); await show('Night Dispatch');
  assert.deepEqual(await position(),[235,111,0]);
  await see('The Eastport train leaves from platform 2.');
  await see('I need the first train to Eastport.');
  assert.match(await page.locator('.night-passenger').filter({hasText:'Mira'}).innerText(),/Harbour.*step-free/);
  await click('Start shift');
  await go(331,106); await go(331,343); await go(223,343); await use('Guide Sol');
  await go(503,343); await go(503,219); await go(620,219); await tick(320); await use('Leave Sol at platform 2',true);
  await until(8);
  assert.match(await page.locator('.night-passenger').filter({hasText:'Sol'}).innerText(),/Aboard/);
  assert.deepEqual(errors,[]);
  console.log('Three shifts, eight passengers, real keyboard events, gate switch, diversion, pause, missed train and replay passed.');
} finally {
  await browser.close();
}
