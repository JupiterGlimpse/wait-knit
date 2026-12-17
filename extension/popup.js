'use strict';
async function playInTab(action){
  const status=document.getElementById('result');
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    const {knit}=await chrome.storage.local.get('knit');
    const result=await chrome.tabs.sendMessage(tab.id,{waitKnit:action,knit});
    if(!result?.ok) throw Error();
    if(action==='restore') status.textContent='Position reset';
    else window.close();
  }catch{
    status.textContent='Refresh ChatGPT, Gemini or Claude and try again.';
  }
}
document.getElementById('placement').onclick=event=>{
  if(event.target.tagName==='BUTTON')return playInTab(event.target.id);
};
