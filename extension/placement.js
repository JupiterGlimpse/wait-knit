// The offline preview and browser extension share viewport-local geometry.
globalThis.placement = (() => {
  const clamp=(v,max=1)=>Math.max(0,Math.min(v,max));
  function locate(g,p){
    const {width,height,w,h,box}=g;
    const dx=Math.max(0,width-w), dy=Math.max(0,height-h);
    let x=p.x*dx, y=p.y*dy;
    if(p.edge==='composer'&&box){
      x=box.left+Math.max(0,box.width-w)*p.x;
      y=box.top-h;
    }else if(p.edge==='top') y=0;
    else if(p.edge==='left') x=0;
    else if(p.edge==='right') x=dx;
    return {x:clamp(x,dx),y:clamp(y,dy)};
  }
  function manual({width,height,w,h},x,y){
    const dx=Math.max(0,width-w),dy=Math.max(0,height-h);
    const p={edge:'free',x:clamp(x/Math.max(1,dx)),y:clamp(y/Math.max(1,dy))};
    if(y<=0)p.edge='top';
    else if(x<=0)p.edge='left';
    else if(x>=dx)p.edge='right';
    return p;
  }
  function drop(g,x,y){
    const {width,w,h,box}=g;
    const dx=Math.max(0,width-w);
    const p=manual(g,x,y);
    if(box&&Math.abs(y+h-box.top)<=32&&x+w/2>=box.left&&x+w/2<=box.left+box.width){
      p.edge='composer';
      p.x=clamp((x-box.left)/Math.max(1,box.width-w));
    }else if(y<26) p.edge='top';
    else if(x<26) p.edge='left';
    else if(x>dx-26) p.edge='right';
    return p;
  }
  return {locate,drop,manual};
})();
