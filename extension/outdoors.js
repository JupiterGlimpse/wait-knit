// Meadow, drawn in the shared transparent 1010 x 360 plane.
globalThis.outdoors=(()=>{
  const {sin,cos,PI,max,min}=Math;
  const accents=['#f38369','#64afe0','#ffbf52'];
  const ease=v=>{const x=max(0,min(1,v));return x*x*(3-2*x)};
  function tools({c,oval}){
    const ink=matchMedia('(prefers-color-scheme: dark)').matches?'#c6ccd3':'#2d343a';
    function line(color,size,...points){
      c.beginPath();
      for(const p of points)c.lineTo(...p);
      c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.lineWidth=size;c.stroke();
    }
    function head(x,y,i){
      const tone=['#ad8069','#c2967c','#96715f'][i];
      oval(c,x,y,13,16,tone);
      oval(c,x-2,y-7,15,11,'#343332',-.23);
      if(i%2)oval(c,x-12,y-18,8,8,'#343332');
    }
    return {ink,line,head};
  }
  function meadow(env){
    const {c,base,rand,oval}=env,{ink,line,head}=tools(env);
    oval(base,500,291,411,41,'#bde298');
    for(let j=0;j<460;j++){
      const u=rand()*2-1,y=291+(rand()-.5)*70*(1-u*u);
      oval(base,500+u*397,y,rand()*12+2,1.7,rand()<.5?'#6bb476aa':'#edf5acbb');
    }
    const cream='#fffaf0',yellow='#ffe180';
    const cosmos=[yellow,5,.47],daisy=[cream,9,.24];
    const flax=[cream,5,.43],buttercup=[yellow,6,.39];
    // Root, height, sideways reach, flower radius, start time and variety.
    const flowers=[
      [138,290,87,-29,17,.3,buttercup], [148,294,58,5,14,1.3,cosmos],
      [127,297,34,-32,10,3.7,flax], [172,301,39,10,12,0,daisy],
      [217,303,96,13,17,2.4,flax], [223,306,54,22,13,.4,buttercup],
      [212,308,35,-9,9,4.6,daisy],
      [395,311,51,9,13,.1,flax], [430,316,115,-11,20,1.6,cosmos],
      [448,316,77,-1,13,3.3,buttercup], [442,321,37,-10,11,.6,daisy],
      [579,324,38,4,12,2.8,cosmos], [604,319,65,-5,15,0,buttercup],
      [615,321,33,13,9,5.1,daisy],
      [794,297,151,-20,19,.8,flax], [824,293,194,-4,24,.1,cosmos],
      [853,290,136,24,21,2.2,buttercup], [877,292,83,39,16,4.7,cosmos],
      [781,302,80,-26,15,3.8,cosmos], [802,308,103,16,16,1.1,buttercup],
      [841,306,81,18,18,3.2,flax], [880,300,47,13,12,.2,daisy],
      [791,312,47,-9,14,.5,daisy], [830,310,43,7,12,5.6,cosmos]
    ];
    function sprout(t,x,y,h,tilt,r,delay,[petal,count,width]){
      const age=t-delay;
      if(age<=0)return;
      const duration=.62+h*.013;
      const grown=ease(age/duration);
      const wind=sin(t*2+x*.012);
      const bend=tilt+h*.046*wind;
      const bow=sin(x)*min(15,h*.12);
      const stem=u=>x+bend*u*u+bow*4*u*(1-u);
      const tip=stem(grown),top=y-h*grown;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+2*bow*grown,y-h*grown/2,tip,top);
      c.strokeStyle='#439e72';c.lineWidth=h>100?4:3;c.stroke();
      // Unfurl tapered leaves from alternating sides of the curved stem.
      for(let n=0;n<(h>100?4:2);n++){
        const u=.16+n*.16, side=(n+x)%2?1:-1;
        const k=ease((grown-u)*4);
        if(!k)break;
        const a=stem(u),b=y-h*u;
        const length=min(35,h*.37)*(1-n*.1)*k;
        const dx=side*length,dy=-length*(1.25-.56*k+.12*wind);
        c.beginPath();c.moveTo(a,b);
        c.quadraticCurveTo(a+.12*dx,b+dy*1.18,a+dx,b+dy);
        c.quadraticCurveTo(a+.81*dx,b+.04*dy,a,b);
        c.fillStyle=side>0?'#8ace5d':'#4bb589';c.fill();
      }
      const bloom=ease((age-duration*.78)/.76);
      if(bloom){
        const size=r*bloom;
        for(let j=0;j<count;j++){
          const z=j*2*PI/count+x+.1*wind;
          oval(c,tip+.54*size*cos(z),top+.54*size*sin(z),
            .53*size,width*size,petal,z);
        }
        oval(c,tip,top,.32*size,.32*size,'#ed9833');
      }
    }
    return {reset(){},draw(t){
      const breeze=sin(t*2);
      for(let j=0;j<95;j++){
        const x=120+j*8;
        line('#80bf69',2,[x,296],[x+6*breeze,276+13*cos(j*13)]);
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
        oval(c,...wrist,8,7,'#ac806a');
        head(lean+4,-99+3*cos(4*t)*talk,i);
        c.restore();
      }
      // A tree bends above the left edge, leaving the conversation open.
      line('#786048',11,[192,282],[187,183],[192+5*breeze,128]);
      line('#786048',7,[188,206],[152,157]);
      for(let i=0;i<18;i++){
        const x=187+48*sin(i*9)+6*breeze;
        oval(c,x,124+40*cos(i*13),46,39,['#58ad80','#85cb79','#afdf78'][i%3],.4);
      }
      for(const flower of flowers)sprout(t,...flower);
    }};
  }
  return {meadow};
})();
