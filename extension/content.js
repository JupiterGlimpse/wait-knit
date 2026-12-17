(() => {
  'use strict';
  const claude=location.hostname==='claude.ai';
  const stopSelectors = [
    ...(claude?['button[data-testid="stop-response-button"]','button[aria-label^="Stop Response" i]','button[aria-label^="\u505c\u6b62\u54cd\u5e94"]']:[]),
    'button[data-testid="stop-button"]', 'button.stop-button','button.stop-response-button',
    'button[aria-label^="Stop generating response" i]','button[aria-label^="Stop responding" i]',
    'button[aria-label^="Stop streaming" i]','button[aria-label^="\u505c\u6b62\u8f93\u51fa"]',
    'button[aria-label^="\u505c\u6b62\u56de\u5e94"]','button[aria-label^="\u505c\u6b62\u56de\u590d"]',
    'button[aria-label^="\u505c\u6b62\u7522\u751f"]','button[aria-label^="\u505c\u6b62\u56de\u61c9"]',
    'button[aria-label^="Stop generating" i]', 'button[aria-label^="Stop response" i]',
    'button[aria-label^="\u505c\u6b62\u751f\u6210"]','button[aria-label^="\u505c\u6b62\u56de\u7b54"]',
    'button[data-test-id="stop-button"]', 'button[aria-label^="\u505c\u6b62\u56de\u8986"]'
  ].join(',');
  const genericStop='button[aria-label="Stop" i],button[aria-label="\u505c\u6b62"]';
  function findStop(){
    for(const button of document.querySelectorAll(stopSelectors+','+genericStop)){
      if(button.closest('[hidden],[aria-hidden="true"],[inert]'))continue;
      if(button.matches(genericStop)&&!button.matches(stopSelectors)&&
        !button.closest('form,input-area,.input-area-container,.text-input-field,[data-type="unified-composer"],[data-testid="chat-input"],[data-testid="chat-input-container"],fieldset'))continue;
      const rect=button.getBoundingClientRect();
      if(!rect.width||!rect.height)continue;
      const style=getComputedStyle(button);
      if(style.display==='none'||style.visibility==='hidden'||style.opacity==='0')continue;
      return button;
    }
    return null;
  }
  let host, loom, pending, deadline, overlay, since=null;
  const key='layout:'+location.hostname;
  let point=null, edit=false, previewUntil=0, drag, boxObserver, watched, changed=false;
  function valid(p){
    return p&&['free','left','right','top','composer'].includes(p.edge)&&
      [p.x,p.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1);
  }
  chrome.storage.local.get(key,data=>{
    if(valid(data[key])&&!changed&&!drag){point=data[key];schedule()}
  });
  function remember(next){
    if(!next)return;
    changed=true;
    point=next;
    chrome.storage.local.set({[key]:point});
  }
  function measure(){
    const width=innerWidth,height=innerHeight;
    const w=Math.min(mode==='knit'?244:260,width*.7,height*.8),h=w*(mode==='knit'?484:360)/1010;
    const input=document.querySelector(claude?
      '[data-testid="chat-input"][contenteditable="true"],.ProseMirror[contenteditable="true"],div[contenteditable="true"][role="textbox"]':
      '#prompt-textarea,rich-textarea [contenteditable="true"],textarea[data-testid="prompt-textarea"],.ql-editor[contenteditable="true"]');
    let box=null;
    const frame=input?.closest('[data-type="unified-composer"],.input-area-container,.text-input-field,[data-testid="chat-input-container"],fieldset,form')||input;
    if(frame){
      const r=frame.getBoundingClientRect();
      if(r.width>=w&&r.top>=h&&r.top<height&&r.height<height*.65)
        box={top:r.top,left:r.left,width:r.width};
    }
    if(watched!==frame&&typeof ResizeObserver!=='undefined'){
      boxObserver?.disconnect();
      watched=frame;
      if(frame){
        boxObserver=new ResizeObserver(schedule);
        boxObserver.observe(frame);
      }
    }
    return {width,height,w,h,box};
  }
  function place(g,p){
    const fallback={edge:g.box?'composer':'top',x:g.box?.width ? .8 : .5,y:0};
    const pos=placement.locate(g,!p||(p.edge==='composer'&&!g.box)?fallback:p);
    Object.assign(host.style,{width:g.w+'px',left:pos.x+'px',top:pos.y+'px'});
  }
  function finish(next){
    remember(next);
    edit=false;
    previewUntil=Date.now()+12000;
    hide();
    update();
  }
  function makeDraggable(grip,direct=false){
    let suppressClick=false;
    grip.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      suppressClick=false;
      const r=host.getBoundingClientRect();
      drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,startX:e.clientX,startY:e.clientY};
      grip.setPointerCapture(e.pointerId);
      grip.style.cursor='grabbing';
      e.preventDefault();
    };
    function move(e){
      if(drag?.id!==e.pointerId)return;
      if(!drag.next&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4)return;
      const g=measure();
      // A user-selected position must not start tracking the composer on reflow.
      drag.next=placement.manual(g,e.clientX-drag.x,e.clientY-drag.y);
      place(g,drag.next);
    }
    grip.onpointermove=move;
    function release(e){
      if(drag?.id!==e.pointerId)return;
      const next=drag.next;
      drag=null;
      grip.style.cursor='grab';
      if(!direct)return finish(next);
      suppressClick=!!next;
      remember(next);
    }
    grip.onpointerup=e=>{
      move(e);
      release(e);
    };
    grip.onpointercancel=grip.onlostpointercapture=release;
    if(direct)grip.addEventListener('click',e=>{
      if(suppressClick&&e.detail!==0){
        e.stopImmediatePropagation();
        e.preventDefault();
      }
      suppressClick=false;
    },true);
  }
  function configureSurface(){
    overlay.setAttribute('viewBox',mode==='knit'?'0 90 1010 484':'0 214 1010 360');
    if(edit||mode!=='volcano')return;
    for(const grip of overlay.querySelectorAll('[data-mountain],#landscape [role="button"]')){
      if(grip.onpointerdown)continue;
      if(grip.hasAttribute('data-mountain')){
        grip.setAttribute('pointer-events','fill');
        const title=document.createElementNS(overlay.namespaceURI,'title');
        title.textContent='Drag to move';
        grip.appendChild(title);
      }
      grip.style.cssText='touch-action:none;cursor:grab;user-select:none';
      makeDraggable(grip,true);
    }
  }
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    const action=message.waitKnit;
    if(action==='status'){
      respond({ok:true,active:!!findStop(),mode,version:chrome.runtime.getManifest().version});
      return;
    }
    if(!['adjust','play','restore'].includes(action))return;
    hide();
    if(!findStop())since=null;
    settings(message.knit);
    if(action==='restore'){
      changed=true;
      point=null;
      chrome.storage.local.remove(key);
    }
    edit=action==='adjust';
    previewUntil=Date.now()+(edit?60000:12000);
    update();
    respond({ok:true});
  });
  window.addEventListener('keydown',e=>{
    if(previewUntil&&e.key==='Escape'){previewUntil=0;edit=false;hide();update()}
  });
  let color='#c6ce1b', mode='volcano';
  function settings(value){
    if(!value) return;
    if(/^#[0-9a-f]{6}$/i.test(value.color)) color=value.color;
    const selected=['dance','swim','sail'].includes(value.mode)?'meadow':value.mode;
    mode=value.version===3&&['knit','meadow'].includes(selected)?selected:'volcano';
    if(loom){
      loom.color(color);
      loom.mode(mode);
      configureSurface();
      host.setAttribute('aria-hidden',mode==='knit');
    }
    schedule();
  }
  chrome.storage.local.get('knit',data=>settings(data.knit));
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==='local'&&changes.knit) settings(changes.knit.newValue);
  });
  function hide(){
    boxObserver?.disconnect();
    remember(drag?.next);
    watched=drag=null;
    if(!host) return;
    loom.destroy();
    host.remove();
    host=loom=overlay=null;
  }
  function show(elapsed){
    if(!host){
      host=document.createElement('div');
      host.setAttribute('aria-hidden',mode==='knit');
      host.style.cssText='all:initial;position:fixed;pointer-events:none;z-index:2147483646';
      const root=host.attachShadow({mode:'closed'});
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      overlay=svg;
      svg.setAttribute('viewBox','0 90 1010 484');
      svg.style.cssText='width:100%;display:block;overflow:hidden';
      const group=document.createElementNS(svg.namespaceURI,'g');
      for(const [attr,val] of Object.entries({id:'thread',fill:'none',stroke:'#c6ce1b','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'})){
        group.setAttribute(attr,val);
      }
      for(const name of ['fabric','back','right','left','front','supply','ball','spinner']){
        const p=document.createElementNS(svg.namespaceURI,'path');
        p.id=name;
        if(name==='right'||name==='left'){
          p.setAttribute('stroke','none');
          p.setAttribute('fill',matchMedia('(prefers-color-scheme: dark)').matches?'#bcbab7':'#292827');
        }
        if(name==='spinner') p.style.display='none';
        group.append(p);
      }
      svg.append(group);
      root.append(svg);
      document.documentElement.append(host);
      loom=mountKnit(root);
      loom.color(color);
      loom.mode(mode);
      loom.start(elapsed);
      configureSurface();
      if(edit){
        const grip=document.createElement('div');
        grip.style.cssText='position:absolute;inset:0;pointer-events:auto;touch-action:none;cursor:grab;outline:1px dashed #669481;outline-offset:-1px;user-select:none';
        grip.title='Drag and release to save';
        root.append(grip);
        makeDraggable(grip);
      }
    }
    if(!drag)place(measure(),point);
  }
  function update(){
    clearTimeout(pending);
    pending=null;
    clearTimeout(deadline);
    const now=Date.now();
    const active=!!findStop();
    const ended=since!==null&&!active;
    if(ended||previewUntil<=now||(active&&!edit)){
      if(edit) hide();
      edit=false;
      previewUntil=0;
    }
    since=active?(since??now):null;
    if(previewUntil>now)deadline=setTimeout(update,previewUntil-now);
    if(document.hidden||(!active&&!previewUntil))return hide();
    show(active?(now-since)/1000:0);
  }
  function schedule(){
    if(!pending) pending=setTimeout(update,60);
  }
  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-label','data-testid','data-test-id','aria-hidden','inert','style','hidden','class']});
  document.addEventListener('transitionend',schedule,true);
  window.addEventListener('resize',schedule);
  window.addEventListener('scroll',schedule,{passive:true,capture:true});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',schedule);
  update();
})();
