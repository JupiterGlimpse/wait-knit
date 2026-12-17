(() => {
  const scenes=[
    ['knit','Unwind',12],['volcano','Spark',.83],['meadow','Bloom',4.6]
  ];
  const art=document.getElementById('art');
  const playing=document.getElementById('playing');
  const choices=document.getElementById('choices');
  const size=document.getElementById('size');
  const frame=document.getElementById('stage');
  const draft=document.getElementById('draft');
  const stop=document.getElementById('stop');
  const state=document.getElementById('state');
  playing.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const light=matchMedia('(prefers-color-scheme: dark)').matches;
  function mount(container){
    const root=container.attachShadow({mode:'closed'});
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.style.cssText='display:block;width:100%;height:auto';
    const thread=document.createElementNS(svg.namespaceURI,'g');
    thread.id='thread';
    for(const [name,v] of Object.entries({fill:'none',stroke:'#c6ce1b','stroke-width':6,'stroke-linejoin':'round','stroke-linecap':'round'})){
      thread.setAttribute(name,v);
    }
    for(const name of ['fabric','back','right','left','front','supply','ball']){
      const p=document.createElementNS(svg.namespaceURI,'path');
      p.id=name;
      if(name==='right'||name==='left'){
        p.setAttribute('stroke','none');
        p.setAttribute('fill',light?'#eeede8':name==='left'?'#292827':'#393837');
      }
      thread.append(p);
    }
    const spinner=document.createElementNS(svg.namespaceURI,'g');
    spinner.id='spinner';
    spinner.style.display='none';
    svg.append(thread,spinner);
    root.append(svg);
    const scene=mountKnit(root);
    return {scene,set([mode,,at],on){
      svg.setAttribute('viewBox',mode==='knit'?'0 90 1010 484':'0 214 1010 360');
      scene.mode(mode);
      scene.start(at,on);
      if(!on)scene.pause();
    }};
  }
  const stage=mount(art);
  function select(id){
    const current=scenes.find(([mode])=>mode===id)||scenes.find(([mode])=>mode==='meadow');
    art.dataset.mode=current[0];
    art.hidden=false;
    stop.title=stop.ariaLabel='Stop preview';
    stop.dataset.action='stop';
    state.textContent='Thinking...';
    stage.set(current[0]==='meadow'&&playing.checked?['meadow',current[1],0]:current,playing.checked);
    for(const button of choices.children)button.setAttribute('aria-pressed',button.dataset.mode===current[0]);
  }
  for(const row of scenes){
    const [mode,name]=row;
    const button=document.createElement('button');
    button.dataset.mode=mode;
    const thumb=document.createElement('span');
    thumb.setAttribute('aria-hidden','true');
    button.append(thumb,document.createTextNode(name));
    choices.append(button);
    const view=mount(thumb);
    view.set(row,false);
    view.scene.destroy();
    button.onclick=()=>{if(location.hash==='#'+mode)select(mode);else location.hash=mode};
  }
  playing.onchange=()=>{
    if(art.hidden)select(art.dataset.mode);
    else if(playing.checked)stage.scene.resume();
    else stage.scene.pause();
  };
  size.onchange=()=>{
    frame.dataset.view=size.value;
    art.classList.toggle('actual',size.value==='actual');
    if(art.hidden)select(art.dataset.mode);
  };
  function send(){
    if(draft.value.trim())document.getElementById('message').textContent=draft.value.trim();
    draft.value='';
    select(art.dataset.mode);
  }
  document.getElementById('composer').onsubmit=e=>{e.preventDefault();send()};
  stop.onclick=()=>{
    if(art.hidden||draft.value.trim())return send();
    stage.scene.pause();
    art.hidden=true;
    state.textContent='Stopped';
    stop.title=stop.ariaLabel='Restart preview';
    stop.dataset.action='send';
  };
  draft.oninput=()=>{
    const sending=art.hidden||draft.value.trim();
    stop.dataset.action=sending?'send':'stop';
    stop.title=stop.ariaLabel=sending?'Simulate reply':'Stop preview';
  };
  window.addEventListener('hashchange',()=>select(location.hash.slice(1)));
  select(location.hash.slice(1));
})();
