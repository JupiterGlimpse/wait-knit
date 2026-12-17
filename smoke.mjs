import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,realpathSync} from 'node:fs';
import {chromium} from 'playwright';
import {PNG} from 'pngjs';

const dir=realpathSync('build/extension');
// Chromium derives the unpacked extension ID from its absolute path on Linux.
const id=createHash('sha256').update(dir).digest('hex').slice(0,32)
  .replace(/./g,c=>String.fromCharCode(97+parseInt(c,16)));
const context=await chromium.launchPersistentContext('',{
  channel:'chromium',headless:true,viewport:{width:1280,height:800},
  args:['--disable-extensions-except='+dir,'--load-extension='+dir,'--mute-audio']
});
try{
  const page=context.pages()[0]||await context.newPage();
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(5000);
  await context.route(/^https?:/,route=>route.fulfill({
    contentType:'text/html',body:'<!doctype html><body><form><textarea id="prompt-textarea"></textarea></form></body>'
  }));
  const overlay=page.locator('html > div');
  for(const [host,attr] of [
    ['chatgpt.com','data-testid="stop-button"'],
    ['gemini.google.com','data-test-id="stop-button"'],
    ['claude.ai','data-testid="stop-response-button"'],
    ['example.com','data-testid="stop-button"']
  ]){
    await page.goto('https://'+host+'/');
    assert.equal(await overlay.count(),0);
    await page.locator('form').evaluate((el,a)=>el.insertAdjacentHTML('beforeend','<button '+a+'>Stop</button>'),attr);
    if(host==='example.com'){
      await page.waitForTimeout(350);
      assert.equal(await overlay.count(),0);
      continue;
    }
    await overlay.waitFor({state:'visible'});
    await page.locator('button').evaluate(el=>el.remove());
    await overlay.waitFor({state:'detached'});
  }
  await page.goto('chrome-extension://'+id+'/popup.html');
  assert.deepEqual(await page.locator('.modes button').allTextContents(),['Unwind','Spark','Bloom']);
  await page.goto('chrome-extension://'+id+'/gallery.html');
  mkdirSync('build/screens',{recursive:true});
  await page.locator('#playing').uncheck();
  const checkArt=async()=>{
    const {data,width,height}=PNG.sync.read(await page.locator('#art').screenshot());
    let ink=0;
    for(let i=0;i<data.length;i+=4){
      if(Math.min(data[i],data[i+1],data[i+2])<210)ink++;
    }
    assert.ok(ink>width*height*.002,'Empty preview');
  };
  for(const mode of ['knit','volcano','meadow']){
    await page.locator('button[data-mode="'+mode+'"]').click();
    await page.locator('#art[data-mode="'+mode+'"]').waitFor({state:'visible'});
    await page.locator('#size').selectOption(mode==='knit'?'chat':'large');
    assert.ok(await page.locator('#art').evaluate(el=>el.offsetHeight>50));
    await page.mouse.move(0,0);
    await checkArt();
    await page.screenshot({path:'build/screens/'+mode+'.png'});
  }
  await page.locator('#size').selectOption('chat');
  await page.locator('#stop').click();
  assert.ok(await page.locator('#art').isHidden());
  await page.locator('#stop').click();
  assert.ok(await page.locator('#art').isVisible());
  await page.setViewportSize({width:390,height:844});
  for(const mode of ['knit','volcano','meadow']){
    await page.locator('button[data-mode="'+mode+'"]').click();
    await page.locator('#art[data-mode="'+mode+'"]').waitFor({state:'visible'});
    await checkArt();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);
}finally{
  await context.close();
}
