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
    signal.textContent=state.active?'已识别停止按钮 · 回答中':'已连接 · 未检测到停止按钮';
  }catch{
    signal.textContent='未连接 · 请刷新 Gemini 或 ChatGPT 聊天页';
  }
}
check();
setInterval(check,900);
