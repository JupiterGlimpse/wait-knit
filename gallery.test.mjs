import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('extension/'+name,import.meta.url),'utf8');

test('gallery uses bundled scenes and one animation clock, without extension APIs',()=>{
  const html=read('gallery.html');
  assert.ok(read('popup.html').includes('href="gallery.html"'));
  const frames=new Map(),listeners={};
  let sequence=0;
  const node=()=>({
    children:[],dataset:{},attrs:{},style:{},classList:{toggle(k,v){this[k]=v}},
    setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},
    append(...nodes){for(const n of nodes)this.appendChild(n)},
    appendChild(n){this.children.push(n);n.parentNode=this},
    insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n);n.parentNode=this},
    remove(){this.parentNode.children=this.parentNode.children.filter(n=>n!==this)},
    attachShadow(){return this.shadow=node()},
    getElementById(id){
      if(this.id===id)return this;
      for(const n of this.children){const found=n.getElementById(id);if(found)return found}
    },
    getContext(){
      return new Proxy({canvas:this,createImageData:()=>({data:[]})},
        {get:(ctx,k)=>ctx[k]??(()=>({addColorStop(){}}))});
    }
  });
  const ids=Object.fromEntries(Array.from(html.matchAll(/id="([^"]+)"/g),m=>[m[1],node()]));
  const env={
    document:{getElementById:id=>ids[id],createElement:node,createElementNS:node,createTextNode:node,
      addEventListener(){},removeEventListener(){}},
    location:{hash:'#sail'},window:{addEventListener(k,v){listeners[k]=v}},
    requestAnimationFrame(cb){frames.set(++sequence,cb);return sequence},
    cancelAnimationFrame(id){frames.delete(id)},
    matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}})
  };
  const scripts=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>read(m[1]));
  runInNewContext(scripts.join('\n'),env);
  const choices=ids.choices.children;
  assert.deepEqual(choices.map(b=>b.dataset.mode),['knit','volcano','meadow']);
  assert.equal(ids.art.dataset.mode,'meadow');
  for(const hash of ['#swim','#dance','']){
    env.location.hash=hash;
    listeners.hashchange();
    assert.equal(ids.art.dataset.mode,'meadow');
    assert.equal(frames.size,1);
  }
  assert.match(html,/id="stage" data-view="chat"/);
  ids.draft.value='';
  ids.stop.onclick();
  assert.equal(ids.art.hidden,true);
  assert.equal(frames.size,0);
  ids.draft.value='An offline message';
  ids.composer.onsubmit({preventDefault(){}});
  assert.equal(ids.message.textContent,'An offline message');
  assert.equal(ids.art.hidden,false);
  assert.equal(frames.size,1);
  for(const button of choices){
    button.onclick();
    env.location.hash='#'+button.dataset.mode;
    listeners.hashchange();
    assert.equal(button.attrs['aria-pressed'],'true');
    assert.equal(ids.art.dataset.mode,button.dataset.mode);
    assert.equal(frames.size,1);
  }
  ids.playing.checked=false;ids.playing.onchange();
  assert.equal(frames.size,0);
  ids.size.value='actual';ids.size.onchange();
  assert.equal(ids.art.classList.actual,true);
  ids.playing.checked=true;ids.playing.onchange();
  assert.equal(frames.size,1);
});

test('outdoor motion has finite coordinates and flowers open in stages',()=>{
  const env={matchMedia:()=>({matches:false})};
  runInNewContext(read('outdoors.js'),env);
  assert.deepEqual(Object.keys(env.outdoors),['meadow']);
  let flowers=0;
  const coords=(...values)=>{for(const v of values)assert.ok(Number.isFinite(v))};
  const c=new Proxy({},{get:()=>coords});
  const oval=(ctx,x,y,w,h,fill,tilt=0)=>{
    coords(x,y,w,h,tilt);
    assert.ok(w>=0&&h>=0);
    if(fill==='#ed9833')flowers++;
  };
  for(const [mode,make] of Object.entries(env.outdoors)){
    const scene=make({c,base:c,rand:()=>.5,oval});
    for(const t of [0,.16,.9,1.4,2.5,4,7,12,50]){
      flowers=0;
      scene.draw(t);
      if(mode==='meadow'&&t===0)assert.equal(flowers,0);
      if(mode==='meadow'&&t===1.4)assert.ok(flowers>0&&flowers<8);
      if(mode==='meadow'&&t===4)assert.ok(flowers>=8&&flowers<24);
      if(mode==='meadow'&&t>=12)assert.equal(flowers,24);
    }
  }
});
