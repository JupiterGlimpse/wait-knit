import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
test('popup switches to a saved eruption and requests a preview on click',async()=>{
  const elements={};
  const node=()=>({style:{setProperty(){}},setAttribute(){}});
  const document={documentElement:node(),getElementById:id=>elements[id]??=node()};
  let stored={mode:'knit',seconds:5,version:2}, sent, closed=false;
  const env={document,location:{protocol:'chrome-extension:'},clearTimeout,
    window:{addEventListener(){},close(){closed=true}},
    chrome:{storage:{local:{
      get(key,cb){const result={knit:stored};return cb?cb(result):Promise.resolve(result)},
      async set({knit}){stored=knit}
    }},tabs:{async query(){return [{id:7}]},async sendMessage(id,msg){sent=msg;return {ok:true}}}}};
  runInNewContext(read('extension/palette.js')+'\n'+read('extension/popup.js'),env);
  assert.ok(!elements.snow);
  assert.equal(elements.eruption.hidden,false);
  await elements.volcano.onclick();
  assert.equal(sent.waitKnit,'play');
  assert.equal(sent.knit.mode,'volcano');
  assert.equal(stored.seconds,0);
  assert.ok(closed);
  assert.equal(elements.d5,undefined);
  await elements.knit.onclick();
  assert.equal(sent.knit.mode,'knit');
  assert.equal(stored.seconds,0);
  assert.equal(stored.version,3);
  await elements.meadow.onclick();
  assert.equal(sent.knit.mode,'meadow');
  assert.doesNotMatch(elements.palette.innerHTML,/id="(swim|sail)"/);
  for(const mode of ['swim','sail','dance']){
    stored={mode,version:3};
    let restored;
    env.mountPalette(false,value=>{restored=value.mode});
    assert.equal(restored,'meadow');
  }
});
test('extension follows generation and keeps timed previews independent',()=>{
  let now=0, generating=true, mounts=0, visible=false, schedule;
  let message, latest, grip, saved, selected, loadPosition, box;
  const element=()=>({style:{},setAttribute(){},append(child){if(child.onpointerdown||child.title)grip=child},
    querySelectorAll:()=>[mountain],
    setPointerCapture(){},getBoundingClientRect(){return {left:parseFloat(this.style.left),top:parseFloat(this.style.top)}},
    attachShadow:element,remove(){visible=false}});
  const mountain={...element(),hasAttribute:()=>true,appendChild(){},addEventListener(k,fn){this.capture=fn}};
  const timers=new Map();
  let hidden=false,offscreen=false;
  const button={closest:()=>hidden?{}:null,matches:()=>false,
    getBoundingClientRect:()=>({width:32,height:32,top:offscreen?-100:200,left:400,bottom:offscreen?-68:232})};
  const document={createElement:element,createElementNS:element,documentElement:element(),hidden:false,
    querySelector:()=>box?{closest:()=>null,getBoundingClientRect:()=>box}:null,
    querySelectorAll:()=>generating?[button]:[],addEventListener(){}};
  document.documentElement.append=n=>{latest=n;grip=null};
  const env={document,location:{hostname:'chatgpt.com'},Date:{now:()=>now},window:{addEventListener(){}},innerWidth:800,innerHeight:600,
    getComputedStyle:()=>({visibility:'visible'}),matchMedia:()=>({matches:false}),
    MutationObserver:class {constructor(fn){schedule=fn} observe(){}},
    chrome:{runtime:{getManifest:()=>({version:'0.8.0'}),onMessage:{addListener(fn){message=fn}}},
      storage:{local:{get(k,fn){if(k==='knit')fn({knit:{mode:'volcano',seconds:5}});else loadPosition=fn},set(data){saved=data}},onChanged:{addListener(){}}}},
    setTimeout(fn,ms){timers.set(ms,fn);return ms},clearTimeout(ms){timers.delete(ms)},
    mountKnit:()=>({start(){mounts++;visible=true},destroy(){},color(){},mode(v){selected=v}})};
  runInNewContext(read('extension/placement.js')+'\n'+read('extension/content.js'),env);
  const update=()=>{schedule();timers.get(60)()};
  assert.ok(visible);assert.equal(selected,'volcano');
  const down={pointerId:8,button:0,clientX:380,clientY:70,preventDefault(){}};
  mountain.onpointerdown(down);
  mountain.onpointermove({...down,clientX:382});
  mountain.onpointerup(down);
  assert.equal(saved,undefined);
  mountain.onpointerdown(down);
  const atLeft={...down,clientX:110,clientY:220};
  mountain.onpointermove(atLeft);
  mountain.onpointerup(atLeft);
  assert.equal(saved['layout:chatgpt.com'].edge,'left');
  assert.equal(latest.style.left,'0px');
  let blocked=false;
  mountain.capture({detail:1,stopImmediatePropagation(){blocked=true},preventDefault(){}});
  assert.ok(blocked);
  assert.equal(mounts,1);
  box={left:60,width:680,top:460,height:100};
  const grab={...down,clientX:120,clientY:220};
  mountain.onpointerdown(grab);
  mountain.onpointermove({...grab,clientX:400,clientY:454});
  assert.equal(latest.style.top,'384px');
  mountain.onpointerup({...grab,clientX:400,clientY:460});
  assert.equal(latest.style.top,'390px');
  assert.equal(saved['layout:chatgpt.com'].edge,'free');
  box.top=400;
  update();
  assert.equal(latest.style.top,'390px');
  box=null;
  loadPosition({'layout:chatgpt.com':{edge:'top',x:.5,y:0}});
  update();
  assert.equal(latest.style.top,'390px');
  mountain.onpointerdown({...grab,clientX:400,clientY:460});
  mountain.onpointermove({...grab,clientX:400,clientY:544});
  mountain.onlostpointercapture(grab);
  update();
  assert.equal(latest.style.top,'474px');
  now=600;document.hidden=true;update();assert.equal(visible,false);
  now=6600;document.hidden=false;update();assert.equal(mounts,2);
  assert.equal(latest.style.top,'474px');
  generating=false;update();assert.equal(visible,false);
  generating=true;update();assert.equal(mounts,3);assert.equal(selected,'volcano');
  generating=false;
  const send=waitKnit=>message({waitKnit,knit:{mode:'knit',seconds:5,version:3}},null,res=>assert.ok(res.ok));
  send('adjust');
  const rect=latest.getBoundingClientRect();
  const start={pointerId:2,button:0,clientX:rect.left+22,clientY:rect.top+12,preventDefault(){}};
  grip.onpointerdown(start);
  grip.onpointermove({...start,clientX:796,clientY:172});
  grip.onpointerup({...start,clientX:796,clientY:172});
  assert.equal(saved['layout:chatgpt.com'].edge,'right');
  assert.equal(grip,null);
  send('play');
  assert.equal(latest.style.left,'556px');
  env.innerWidth=640;update();
  assert.equal(latest.style.left,'396px');
  now+=5000;update();assert.equal(visible,true);
  now+=7000;update();assert.equal(visible,false);
  send('play');
  generating=true;update();now+=300;generating=false;update();assert.equal(visible,false);
  generating=true;update();now+=45000;offscreen=true;update();assert.equal(visible,true);
  hidden=true;update();assert.equal(visible,false);
  hidden=false;update();send('play');generating=false;update();assert.equal(visible,false);
  message({waitKnit:'status'},null,r=>assert.equal(r.active,false));
});
for(const [hostname,selector] of [
  ['chatgpt.com','[data-testid="stop-button"]'],
  ['gemini.google.com','[data-test-id="stop-button"]'],
  ['claude.ai','[data-testid="stop-response-button"]']
])test(hostname+' stop control starts and stops the overlay',()=>{
  let present=true,visible=false,refresh;
  const stub=()=>({style:{},setAttribute(){},append(){},attachShadow:stub,remove(){visible=false},querySelectorAll:()=>[]});
  const button={closest:()=>null,matches:()=>false,getBoundingClientRect:()=>({width:26,height:26})};
  const document={documentElement:stub(),createElement:stub,createElementNS:stub,addEventListener(){},
    querySelector:()=>null,querySelectorAll:query=>present&&query.includes(selector)?[button]:[]};
  const env={document,location:{hostname},window:{addEventListener(){}},innerWidth:900,innerHeight:700,
    getComputedStyle:()=>({visibility:'visible'}),matchMedia:()=>({matches:false}),
    MutationObserver:class {observe(){}},clearTimeout(){},
    chrome:{runtime:{onMessage:{addListener(){}}},storage:{local:{get(){}},onChanged:{addListener(){}}}},
    mountKnit:()=>({color(){},mode(){},start(){visible=true},destroy(){visible=false}})};
  env.MutationObserver=class {constructor(fn){refresh=fn}observe(){}};
  env.setTimeout=fn=>fn();
  runInNewContext(read('extension/placement.js')+'\n'+read('extension/content.js'),env);
  assert.ok(visible);
  present=false;refresh();assert.equal(visible,false);
});
test('extension text is English and all three scene labels match',()=>{
  for(const file of readdirSync(new URL('extension/',import.meta.url))){
    if(/\.(js|css|html|json)$/.test(file))assert.doesNotMatch(read('extension/'+file),/\p{Script=Han}/u,file);
  }
  for(const name of ['Unwind','Spark','Bloom']){
    assert.ok(read('extension/palette.js').includes('>'+name+'<'));
    assert.ok(read('extension/gallery.js').includes("'"+name+"'"));
  }
});
test('manifest and every popup dependency resolve from the extension root',()=>{
  const manifest=JSON.parse(read('extension/manifest.json'));
  assert.deepEqual(manifest.content_scripts[0].matches,['https://chatgpt.com/*','https://gemini.google.com/*','https://claude.ai/*']);
  assert.deepEqual(manifest.permissions,['storage']);
  const icon=readFileSync(new URL('extension/'+manifest.icons[128],import.meta.url));
  assert.equal(icon.readUInt32BE(16),128);
  assert.equal(icon.readUInt32BE(20),128);
  const popup=read('extension/'+manifest.action.default_popup);
  const files=new Set([...manifest.content_scripts[0].js,...Array.from(popup.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1])]);
  for(const file of files){
    const source=read('extension/'+file);
    if(file.endsWith('.js'))new Script(source);
    assert.doesNotMatch(source,/\/Users\/|\bfetch\(/);
  }
});
test('meadow produces motion',()=>{
  const env={matchMedia:()=>({matches:false})};
  runInNewContext(read('extension/outdoors.js'),env);
  for(const paint of Object.values(env.outdoors)){
    let coords=[];
    const mark=(...args)=>{for(const x of args)if(typeof x==='number'){assert.ok(Number.isFinite(x));coords.push(x)}};
    const canvas=new Proxy({},{get:()=>mark});
    const scene=paint({c:canvas,base:canvas,oval:mark,rand:()=>.4});
    coords=[];scene.draw(.2);
    const first=coords;
    coords=[];scene.draw(.75);
    assert.ok(first.length>20);
    assert.notDeepEqual(first,coords);
  }
});
