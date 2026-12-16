// The non-knitting scenes share the same drawing area below the input.
globalThis.mountLandscape = function(svg, canPlay, painter){
  const width=1010,height=360;
  function add(parent,tag,attrs={}){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
    parent.appendChild(el);
    return el;
  }
  const layer=add(svg,'g',{'pointer-events':'none'});
  const frame=add(layer,'foreignObject',{x:0,y:214,width,height});
  function surface(){
    const canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    return canvas.getContext('2d');
  }
  const c=surface(), base=surface(), grain=surface();
  frame.appendChild(c.canvas);
  let seed=3647;
  function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
  const pixels=grain.createImageData(width,height);
  for(let n=0;n<pixels.data.length;n+=4){
    pixels.data[n]=pixels.data[n+1]=pixels.data[n+2]=rand()<.5?0:255;
    pixels.data[n+3]=rand()*18;
  }
  grain.putImageData(pixels,0,0);
  function gradient(ctx,y,h,stops){
    const ramp=ctx.createLinearGradient(0,y,0,h);
    for(const [at,color] of stops) ramp.addColorStop(at,color);
    return ramp;
  }
  function oval(ctx,x,y,w,h,fill,angle=0){
    ctx.fillStyle=fill;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
    ctx.fill();
  }
  const buttons=[];
  function target(x,y,w,h,label,act){
    const hit=add(layer,'rect',{x,y:y+214,width:w,height:h,role:'button',fill:'transparent',
      cursor:'pointer','aria-label':label});
    add(hit,'title').textContent=label;
    hit.onclick=()=>{if(canPlay()) act()};
    hit.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();hit.onclick()}
    };
    buttons.push(hit);
  }
  const scene=painter({c,base,rand,gradient,oval,target});
  if(scene.outline){
    const mountain=add(layer,'path',{d:scene.outline,transform:'translate(0 214)',
      fill:'transparent','pointer-events':'none','data-mountain':''});
    layer.insertBefore(mountain,buttons[0]);
    base.globalCompositeOperation='source-atop';
    base.drawImage(grain.canvas,0,0);
    base.globalCompositeOperation='source-over';
  }
  let live;
  return {layer, reset:scene.reset, draw(t){
    if(live!==canPlay()){
      live=canPlay();
      buttons.forEach(b=>{
        b.setAttribute('tabindex',live?0:-1);
        b.setAttribute('pointer-events',live?'all':'none');
      });
    }
    c.clearRect(0,0,width,height);
    c.drawImage(base.canvas,0,0);
    c.save();
    scene.draw(t,layer.getAttribute('color'));
    c.restore();
    if(scene.grain)c.drawImage(grain.canvas,0,0);
  }};
};
