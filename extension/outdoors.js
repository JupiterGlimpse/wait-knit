// Three studies in motion, drawn in the shared transparent 1010 x 360 plane.
globalThis.outdoors=(()=>{
  const {sin,cos,PI,max}=Math;
  const accents=['#ba4e34','#43756c','#df9636','#425e87','#9b4d5b'];
  function tools({c,oval}){
    const ink=matchMedia('(prefers-color-scheme: dark)').matches?'#c6ccd3':'#2d343a';
    function line(color,size,...points){
      c.beginPath();
      for(const p of points)c.lineTo(...p);
      c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.lineWidth=size;c.stroke();
    }
    function shape(color,...points){
      c.beginPath();
      for(const p of points)c.lineTo(...p);
      c.closePath();c.fillStyle=color;c.fill();
    }
    function head(x,y,i){
      const tone=['#ba7955','#ddab89','#a96541','#d79060','#a66747'][i];
      oval(c,x,y,13,16,tone);
      oval(c,x-2,y-7,15,11,'#343332',-.23);
      if(i%2)oval(c,x-12,y-18,8,8,'#343332');
    }
    return {ink,line,shape,head};
  }
  function dance(env){
    const {c,oval}=env,{ink,line,head}=tools(env);
    return {reset(){},draw(t){
      for(let i=0;i<5;i++){
        const phase=t*PI*1.6-.63*i, sway=sin(phase);
        const beat=max(0,cos(2*phase));
        const x=170+168*i,y=312-13*(i%2);
        oval(c,x,y+8,58,5,'#84878538');
        c.save();c.translate(x,y);
        const pelvis=[13*sway,-83-12*beat];
        const shoulder=[pelvis[0]+12*sway,-143-12*beat];
        for(const side of [-1,1]){
          const kick=max(0,side*sway)**3;
          const knee=[side*(22+20*kick)+13*sway,-45-26*kick];
          const ankle=[side*(34+37*kick),-7-41*kick];
          line(ink,18,pelvis,knee,ankle);
          line(ink,11,ankle,[ankle[0]+side*14,ankle[1]+3]);
          const reach=sin(phase+side*1.2);
          const elbow=[shoulder[0]+side*32,shoulder[1]+9-31*reach];
          const wrist=[elbow[0]+side*(18+9*cos(phase)),elbow[1]-27-19*reach];
          line(accents[i],15,shoulder,elbow,wrist);
          oval(c,...wrist,8,8,'#bc825b');
        }
        line(accents[i],41,shoulder,pelvis);
        head(shoulder[0]+4*sway,shoulder[1]-34,i);
        c.restore();
      }
    }};
  }
  function meadow(env){
    const {c,base,rand,oval}=env,{ink,line,head}=tools(env);
    oval(base,500,291,411,41,'#95a277');
    for(let j=0;j<460;j++){
      const u=rand()*2-1,y=291+(rand()-.5)*70*(1-u*u);
      oval(base,500+u*397,y,rand()*12+2,1.7,rand()<.5?'#5f7e60aa':'#d6d391bb');
    }
    return {reset(){},draw(t){
      const breeze=sin(t*2);
      for(let j=0;j<95;j++){
        const x=120+j*8;
        line('#738861',2,[x,296],[x+6*breeze,276+13*cos(j*13)]);
      }
      const turn=t/2;
      for(let i=0;i<3;i++){
        const talk=max(0,cos((turn-i)*2*PI/3))**3;
        c.save();c.translate(301+i*200,281+(i%2)*16);c.scale(i===2?-1:1,1);
        const lean=sin(t*2.2+i)*4+talk*11;
        line(ink,21,[0,0],[49,-34],[80,1]);
        line(ink,17,[-8,0],[27,6],[61,2]);
        line(accents[i],45,[0,-9],[lean,-65]);
        line(accents[i],15,[lean-8,-60],[-23,-39],[-45,0]);
        const wrist=[69,-37-talk*(36+11*sin(8*t))];
        line(accents[i],15,[lean,-62],[34,-36],wrist);
        oval(c,...wrist,8,7,'#b47654');
        head(lean+4,-99+3*cos(4*t)*talk,i);
        c.restore();
      }
      // A tree bends above the left edge, leaving the conversation open.
      line('#786048',11,[192,282],[187,183],[192+5*breeze,128]);
      line('#786048',7,[188,206],[152,157]);
      for(let i=0;i<18;i++){
        const x=187+48*sin(i*9)+6*breeze;
        oval(c,x,124+40*cos(i*13),46,39,['#587463','#758855','#91a269'][i%3],.4);
      }
    }};
  }
  function sail(env){
    const {c}=env,{line,shape}=tools(env);
    return {reset(){},draw(t){
      const wave=(x,n)=>253+n*14+9*sin(.031*x-t*2+n*.6)+5*cos(.014*x+t);
      function water(row){
        const pts=[];
        for(let x=99+row*18;x<924-row*23;x+=6)pts.push([x,wave(x,row)]);
        line(['#68a7b9','#408f9f','#39728b','#82b6c0'][row],5,...pts);
      }
      water(0);water(1);
      const x=513+142*sin(t*.39);
      c.save();c.translate(x,wave(x,1));
      c.rotate(Math.atan2(wave(x+48,1)-wave(x-48,1),96));
      const puff=sin(t*2)*6;
      line('#445361',5,[0,0],[0,-218]);
      shape('#bf4c34',[-7,-205],[-68+puff,-95],[-115,-28],[-9,-28]);
      shape('#efc280',[9,-181],[94+puff,-32],[9,-34]);
      shape('#dc673e',[0,-219],[-47,-214+puff],[0,-202]);
      shape('#314e62',[-111,-17],[119,-17],[78,10],[-76,10]);
      line('#df9c63',5,[-108,-18],[116,-18]);
      c.restore();
      water(2);water(3);
    }};
  }
  return {dance,meadow,sail};
})();
