// Shared renderer. The root can be a page, a ShadowRoot or a test fixture.
globalThis.mountKnit = function mountKnit(root) {
  'use strict';
  const $ = id => root.getElementById(id);
  const {sin,cos,PI,abs,hypot} = Math;
  const turn = 2*PI;
  const point = (x,y) => x.toFixed(1)+' '+y.toFixed(1)+' ';
  const line = (id,d) => $(id).setAttribute('d',d);
  const blend = (a,b,t) => a+(b-a)*t;
  const ease = t => t*t*(3-2*t);
  let landscape, current='knit';
  for(let i=0;i<12;i++){
    const ray=document.createElementNS('http://www.w3.org/2000/svg','path');
    ray.setAttribute('d','M938 138v7');
    ray.setAttribute('opacity',.19+i*.073);
    ray.setAttribute('transform','rotate('+i*30+' 938 155)');
    $('spinner').appendChild(ray);
  }
  
  // Local x runs from the stop to the tip. Both rods pivot around the same working stitch.
  function needle(name,px,py,tx,ty){
    const length=hypot(tx-px,ty-py);
    $(name).setAttribute('transform','translate('+point(px,py)+') rotate('+Math.atan2(ty-py,tx-px)*180/PI+')');
    line(name,'M0 -10 H'+(length-48)+' Q'+(length-24)+' -10 '+length+' 0 Q'+(length-24)+' 10 '+(length-48)+' 10 H0 Z M0 -34 A16 34 0 1 1 0 34 A16 34 0 1 1 0 -34');
  }
  
  function draw(seconds){
    const cycle=seconds/0.78, a=(seconds-21)/0.78*turn;
    $('spinner').setAttribute('transform','rotate('+360*(cycle%1)+' 938 155)');
    if(landscape) return landscape.draw(seconds);
    const pull=(1-cos(a))*.5, swing=sin(a);
    const travel=sin(a/16);
    const x=536+69*travel+6*swing, y=204-12*pull+4*sin(a/4);
    const l=.365+.044*swing, r=.375-.043*swing;
    const reach=80-27*pull;
    needle('left',26,y+(x-26)*l,x+reach,y-reach*l);
    needle('right',986,y+(986-x)*r,x-55-15*swing,y-(55+15*swing)*r);
  
    // The working strand leaves the bottom of the spool and tightens during the pull.
    const hookX=x+21-17*pull, hookY=y-4-13*pull;
    line('supply','M939 193 C877 194 826 192 789 184 '+
      'C735 171 '+point(720+22*pull,114+47*pull)+point(664+22*pull,114+47*pull)+
      'Q'+point(x+65,114+49*pull)+point(hookX,hookY)+
      'q-3 11 2 23 Q'+point(x+38,y+60)+point(x+36,y+38)+
      'Q'+point(x+28,y+19)+point(x+25,y+10));
    let ball='';
    for(let i=0;i<4;i++){
      const ang=a*.38+i*1.78;
      const u=938+3*cos(ang),v=155+3*sin(ang),w=35+i*1.9;
      const p=point(u,v-w);
      ball+='M'+p+'C'+point(u+48,v-w-1)+point(u+54,v+w-5)+point(u+1,v+w)+
        'C'+point(u-47,v+w+1)+point(u-57,v-w+3)+p;
    }
    line('ball',ball);
  
    // Loops behind the steel come up over the rods, then fall into the next row.
    let back='',front='',fabric='';
    const shift=1.55*travel+.075*swing;
    const feed=cycle/4.8;
    const rows=Math.min(8,Math.floor(feed)+1);
    const phase=feed%1;
    const columns=14;
    for(let i=0;i<columns;i++){
      const offset=i-8.4-shift;
      const sx=x+offset*42;
      const slope=offset<0?-l:r;
      const sy=y+offset*42*slope;
      const spread=i-6.5;
      const base=493+spread*47+travel*8;
      const drop=293+abs(spread)*10+spread*spread*1.15+5*sin(a/3+i*.37);
      const tx=blend(sx,base,.64);
      const ty=Math.max(sy+31,drop);
      const topX=sx+6, topY=sy-13;
      back+='M'+point(tx-9,ty+1)+'Q'+point(sx-14,sy+20)+point(sx-10,sy-2);
      front+='M'+point(sx-11,sy-6-11*slope)+'Q'+point(sx,sy-18)+point(topX,topY)+
        'C'+point(sx+20,sy-4)+point(tx+3,ty-16)+point(tx+10,ty)+
        'Q'+point(tx+6,ty+10)+point(tx-9,ty+1);
  
      // A new loop opens at the needle as the previous row moves down one pitch.
      let prevX=tx,prevY=ty;
      for(let row=0;row<=rows;row++){
        const depth=row+phase;
        const fall=1-Math.exp(-depth*.66);
        const endX=blend(tx,493+spread*51,fall)+fall*7*sin(a/5-depth*.33);
        const endY=ty+depth*55+(368-ty)*fall*.42;
        const scale=row===0?ease(phase):1;
        const w=21*scale, h=10*scale;
        if(scale>.001){
          fabric+='M'+point(prevX-7*scale,prevY+3*scale)+
            'C'+point(prevX-8*scale,prevY-21*scale)+point(prevX+13*scale,prevY-12*scale)+point(prevX+8*scale,prevY+3*scale)+
            'C'+point(prevX+7*scale,prevY+12*scale)+point(endX+w,endY-h*1.8)+point(endX+w,endY-h)+
            'C'+point(endX+w*.8,endY+3*scale)+point(endX-w*.8,endY+3*scale)+point(endX-w,endY-h)+
            'C'+point(endX-w,endY-h*1.8)+point(prevX-7*scale,prevY+12*scale)+point(prevX-7*scale,prevY+3*scale);
        }
        prevX=endX;prevY=endY;
        if(endY>610) break;
      }
    }
    line('back',back);
    line('front',front);
    line('fabric',fabric);
  }

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=null, time=0, speed=1, active=false, manual=false;
  function tick(now) {
    if(last===null) last=now;
    if(now-last>=32) {
      time+=Math.min(now-last,100)*speed/1000;
      last=now;
      draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=null;
    draw(time);
    if(active&&!document.hidden&&(manual||!media.matches)) frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  media.addEventListener('change',sync);
  return {
    mode(value) {
      if(value===current) return;
      current=value;
      const thread=$('thread');
      landscape?.layer.remove();
      landscape=null;
      if(value!=='knit'){
        landscape=mountLandscape(thread.parentNode,()=>active&&!document.hidden&&(manual||!media.matches),
          value==='snow'?paintSnow:value==='volcano'?paintVolcano:outdoors[value]);
        landscape.layer.setAttribute('id','landscape');
        landscape.layer.setAttribute('color',thread.getAttribute('stroke'));
      }
      thread.setAttribute('display',landscape?'none':'inline');
      sync();
    },
    start(at=0, force=false) { active=true; manual=force; time=at; landscape?.reset(); sync(); },
    pause() { active=false; sync(); },
    resume() { active=true; manual=true; sync(); },
    color(hex) {
      $('thread').setAttribute('stroke',hex);
      landscape?.layer.setAttribute('color',hex);
    },
    speed(value) { if(value>0 && value<=4) speed=value; },
    destroy() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',sync);
      media.removeEventListener('change',sync);
    }
  };
};
