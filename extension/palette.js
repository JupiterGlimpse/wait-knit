'use strict';
function mountPalette(isDemo,onChange){
  const el=id=>document.getElementById(id);
  const panel=el('palette');
  const popup=location.protocol==='chrome-extension:';
  const key=isDemo?'wait-knit-demo':'wait-knit';
  const chips=['#c6ce1b','#f56c3f','#df759d','#9869d8','#5989e8','#279e86','#292827'];
  const channels=['R','G','B'];
  const times=popup?[]:[3,5,10,0];
  let seconds=popup||isDemo?0:5, color=chips[0], mode='knit';
  const modes=['knit','volcano','dance','meadow','sail'];
  if(!popup)modes.push('snow');
  panel.innerHTML='<div class="times modes"><button type="button" id="knit">慢慢想</button><button type="button" id="volcano">灵光一闪</button>'+
    '<button type="button" id="dance">一起摇摆</button><button type="button" id="meadow">草地闲聊</button><button type="button" id="sail">乘风出海</button>'+
    (popup?'':'<button type="button" id="snow">打雪仗</button>')+'</div>'+
    '<div id="tones"><header><span id="sample"></span><strong id="material">毛线颜色</strong><output id="hex"></output></header>'+
    '<div class="chips">'+chips.map((c,i)=>'<button type="button" id="chip'+i+'" aria-label="'+c+'" title="'+c+'" style="--yarn:'+c+'"></button>').join('')+'</div>'+
    channels.map(k=>'<label>'+k+'<input type="range" id="'+k+'" aria-label="'+k+'" min="0" max="255"><output id="v'+k+'" for="'+k+'"></output></label>').join('')+
    '</div>'+(popup?'':'<div class="caption">显示时长</div><div class="times">'+times.map(t=>'<button type="button" id="d'+t+'">'+(t?t+' 秒':'持续')+'</button>').join('')+'</div>');
  function paint(c,t,reason){
    if(/^#[a-f0-9]{6}$/i.test(c)) color=c;
    if(times.includes(t)) seconds=t;
    const rgb=channels.map((k,i)=>parseInt(color.slice(1+i*2,3+i*2),16));
    document.documentElement.style.setProperty('--yarn',color);
    el('hex').textContent=color.toUpperCase();
    channels.forEach((k,i)=>{
      const slider=el(k);
      slider.value=rgb[i];
      el('v'+k).textContent=rgb[i];
      const end=v=>'rgb('+rgb.map((n,j)=>i===j?v:n).join(',')+')';
      slider.style.setProperty('--ramp','linear-gradient(to right,'+end(0)+','+end(255)+')');
    });
    chips.forEach((v,i)=>el('chip'+i).setAttribute('aria-pressed',v===color));
    times.forEach(v=>el('d'+v).setAttribute('aria-pressed',v===seconds));
    for(const id of modes) el(id).setAttribute('aria-pressed',id===mode);
    el('tones').hidden=!['knit','snow'].includes(mode);
    el('material').textContent=mode==='snow'?'围巾色调':'毛线颜色';
    onChange({color,seconds,mode},reason);
  }
  let timer;
  function save(){
    const value={color,seconds,mode,version:3};
    if(popup) return chrome.storage.local.set({knit:value});
    else try{localStorage.setItem(key,JSON.stringify(value))}catch{}
  }
  function update(c,t,reason){
    paint(c,t,reason);
    clearTimeout(timer);
    if(reason==='mode'||reason==='time')return save();
    else timer=setTimeout(save,60);
  }
  channels.forEach(k=>{
    el(k).oninput=()=>update('#'+channels.map(v=>Number(el(v).value).toString(16).padStart(2,'0')).join(''),seconds,'color');
    el(k).onchange=save;
  });
  chips.forEach((c,i)=>el('chip'+i).onclick=()=>update(c,seconds,'color'));
  times.forEach(t=>el('d'+t).onclick=()=>update(color,t,'time'));
  for(const id of modes) el(id).onclick=async ()=>{
    mode=id;
    const saved=update(color,seconds,'mode');
    if(!popup) return panel.hidePopover?.();
    await saved;
    await playInTab('play');
  };
  window.addEventListener('pagehide',()=>{if(timer)save()});
  function load(value){
    mode=popup&&(value?.version!==3||!modes.includes(value?.mode))?'volcano':
      modes.includes(value?.mode)?value.mode:'knit';
    const selected=location.hash?.slice(1);
    if(isDemo&&modes.includes(selected)){
      mode=selected;
      paint(value?.color,0,'init');
    }else paint(value?.color,value?.seconds,'init');
  }
  if(popup) chrome.storage.local.get('knit',data=>load(data.knit));
  else {
    let value;
    try{value=JSON.parse(localStorage.getItem(key))}catch{}
    load(value);
  }
}
if(location.protocol==='chrome-extension:') mountPalette(false,value=>{
  const preview=document.getElementById('eruption');
  preview.hidden=value.mode!=='volcano';
});
