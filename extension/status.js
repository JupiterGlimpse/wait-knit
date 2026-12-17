'use strict';
const preview=document.getElementById('eruption');
const signal=document.getElementById('signal');
const svg=document.getElementById('sampleScene');
let image;
function drawPreview(){
  if(preview.hidden)return;
  image??=mountLandscape(svg,()=>false,paintVolcano);
  image.draw(.83);
}
new MutationObserver(drawPreview).observe(preview,{attributes:true,attributeFilter:['hidden']});
drawPreview();
async function check(){
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    const state=await chrome.tabs.sendMessage(tab.id,{waitKnit:'status'});
    if(!state?.ok||state.version!==chrome.runtime.getManifest().version)throw Error();
    signal.textContent=state.active?'Connected · Responding':'Connected · Idle';
  }catch{
    signal.textContent='Open or refresh ChatGPT, Gemini or Claude.';
  }
}
check();
setInterval(check,900);
