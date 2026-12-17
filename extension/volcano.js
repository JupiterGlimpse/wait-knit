globalThis.paintVolcano=function({c,base,rand,gradient,oval,target}){
  const {sin,cos,exp,min,max,abs}=Math;
  const ridge=x=>196+max(0,abs(x-493)-34)*.44+sin(x/42)*4+sin(x/8)*2;
  // Use one silhouette for texture clipping, lava and the drag surface.
  const profile=[];
  for(let x=143;x<=843;x+=2)profile.push([x,ridge(x)+rand()*3]);
  for(let x=843;x>=143;x-=5)profile.push([x,353-12*((x-493)/350)**2+2*sin(x/37)]);
  function clipMountain(ctx){
    ctx.beginPath();
    for(const [x,y] of profile)ctx.lineTo(x,y);
    ctx.closePath();
    ctx.clip();
  }
  base.save();
  clipMountain(base);
  base.fillStyle=gradient(base,190,354,[[0,'#472e2c'],[.45,'#262026'],[1,'#19171c']]);
  base.fillRect(140,184,710,176);
  for(let i=0;i<1700;i++){
    const dx=rand()*2-1, x=493+dx*220,y=ridge(x)+rand()*72;
    base.beginPath();base.moveTo(x,y);
    const m=dx*1.6+rand()*.5;
    for(let j=0;j<30;j++){
      base.lineTo(x+j*4*m+rand()*6,y+j*4+rand()*5);
    }
    base.lineWidth=rand()*3;
    base.strokeStyle=i%3?'#04071123':'#d4845412';
    base.stroke();
  }
  base.restore();
  const flows=[-1.3,-.53,.44,1.15].map((slope,i)=>{
    const points=[];
    let x=486+12*i;
    for(let y=198;y<=366;y+=2){
      x+=slope*2+sin(y*.17+i)*1.5+(rand()-.5)*5;
      points.push([x,y]);
    }
    return points;
  });
  const drops=Array.from({length:350},()=>({
    start:rand()**1.7*1.36, dx:(rand()-.5)*344, v:120+rand()*347,
    x:478+rand()*32, r:.55+rand()**3*2.35
  }));
  const mist=Array.from({length:46},()=>[rand(),rand()*95-47,rand()*60+18]);
  let now=0,epoch=0;
  target(453,182,84,33,'Erupt again',()=>{epoch=now});
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(126,28,6,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  return {outline:'M'+profile.map(([x,y])=>x+' '+y.toFixed(1)).join('L')+'Z',reset(){epoch=0},draw(t){
    now=t;
    const phase=(t-epoch)%2.9;
    const heat=.18+.82*exp(-((phase-.68)**2)/.49);
    for(const [start,offset,size] of mist){
      const q=(start+t*.163)%1;
      const x=498+offset*(.35+q)+q*q*193,y=191-248*q;
      const gas=c.createRadialGradient(x,y,0,x,y,size);
      gas.addColorStop(0,'rgba(75,103,131,'+sin(q*3.14)*.28+')');
      gas.addColorStop(1,'rgba(75,103,131,0)');
      oval(c,x,y,size,size,gas);
    }
    c.globalCompositeOperation='lighter';
    glow(493,186,78+118*heat,'rgba(222,49,4,'+heat*.85+')');
    c.save();
    clipMountain(c);
    for(const [i,flow] of flows.entries()){
      c.beginPath();
      for(const [x,y] of flow) c.lineTo(x,y);
      c.strokeStyle='#9829015a';c.lineWidth=6;c.stroke();
      c.setLineDash([25,4,3,6,7,4]);c.lineDashOffset=-t*(19+i);
      c.strokeStyle='#ff4e09';c.lineWidth=i===1?2.6:1;c.stroke();c.setLineDash([]);
    }
    c.restore();
    oval(c,495,198,36,3+heat*3,'#ff9c25');
    for(const d of drops){
      const u=phase-d.start-.12;
      if(u<0)continue;
      const x=d.x+d.dx*u+14*u*u,y=198-d.v*u+314*u*u;
      if(y>ridge(x)+7||u>1.83)continue;
      const trail=.008+d.r*.003;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-d.dx*trail,y+(d.v-628*u)*trail);
      c.lineWidth=d.r*1.35;
      c.strokeStyle=u<.35?'#ff8521':u<.94?'#ec490e':'#b32b0a';c.stroke();
      if(d.r>2) glow(x,y,8,'#e9470b65');
    }
    glow(495,196,38+heat*35,'rgba(253,106,10,'+heat+')');
  }};
};
