import test from 'node:test';
import assert from 'node:assert/strict';
import './extension/placement.js';
const {drop,locate}=globalThis.placement;
const box={left:100,top:480,width:600};
const g={width:800,height:600,w:200,h:100,box};
test('follow the web composer but leave a free placement alone',()=>{
  const preset=drop(g,300,387);
  assert.equal(preset.edge,'composer');
  const higher={...g,box:{...box,top:340}};
  assert.deepEqual(locate(higher,preset),{x:300,y:240});
  const free=drop(g,100,210);
  assert.deepEqual(locate(higher,free),{x:100,y:210});
});
test('window edges and proportional free placement',()=>{
  const native={...g,box:null};
  assert.equal(drop(native,302,380).edge,'free');
  assert.equal(drop(native,320,12).edge,'top');
  assert.equal(drop(native,13,221).edge,'left');
  const right=drop(native,593,250);
  assert.equal(right.edge,'right');
  assert.deepEqual(locate({...native,width:430,height:420},right),{x:230,y:160});
  for(const x of [-800,10,139,999]){
    for(const y of [-200,0,110,980]){
      const spot=locate(native,drop(native,x,y));
      assert.ok(spot.x>=0&&spot.x<=600&&spot.y>=0&&spot.y<=500);
    }
  }
});
test('manual release near a composer or edge keeps the user position',()=>{
  for(const [x,y] of [[300,387],[10,100],[580,26]]){
    const point=globalThis.placement.manual(g,x,y);
    assert.equal(point.edge,'free');
    assert.deepEqual(locate(g,point),{x,y});
  }
});
