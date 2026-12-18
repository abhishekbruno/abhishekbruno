'use strict';
const canvas=document.querySelector('#field');
const ctx=canvas.getContext('2d',{alpha:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=[...document.querySelectorAll('.chapter')];
const title=document.querySelector('#genesis-title');
const clip=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
const ease=n=>{n=clip(n);return n*n*(3-2*n);};
const mix=(a,b,t)=>a+(b-a)*t;
const tau=Math.PI*2;
const palette=['#24233d','#45456b','#66699f','#999ed0','#d5e4ff','#50d8ff','#ffb65c'];
const budget=matchMedia('(max-width:650px)').matches?760:1850;
let count=budget, sample=0, cost=0, slowSamples=0;
let w=0,h=0,dpr=1, frame=0, lastScroll=0, typography=[];
let origin=performance.now(), lastInput=origin, fastUntil=0;
let state={chapter:0,progress:0};
const points=new Float32Array(budget*7);
const screen=new Float32Array(budget*3);
const chains=new Int32Array(budget);
const buckets=new Int32Array(palette.length*5);
let seed=862721;
function next(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
for(let i=0;i<budget;i++){
  const k=i*7;
  points[k]=next()*tau;
  points[k+1]=Math.pow(next(),1.35);
  points[k+2]=next();
  points[k+3]=next();
  points[k+4]=next();
  points[k+5]=next();
  points[k+6]=next();
}
function sampleGlyphs(){
  const mask=document.createElement('canvas');
  const bounds=title.getBoundingClientRect();
  const style=getComputedStyle(title);
  mask.width=Math.ceil(bounds.width);
  mask.height=Math.ceil(bounds.height);
  const m=mask.getContext('2d',{willReadFrequently:true});
  m.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  m.textBaseline='alphabetic';
  m.fillStyle='#fff';
  const b=Number.parseFloat(style.fontSize);
  const spacing=Number.parseFloat(style.letterSpacing)||0;
  const layouts=w<=600?['ABHISHEK','BRUNO']:['ABHISHEK BRUNO'];
  const targets=[];
  let index=0;
  layouts.forEach((line,row)=>{
    const total=[...line].reduce((sum,char)=>sum+m.measureText(char).width+spacing,0)-spacing;
    let x=(mask.width-total)/2;
    const y=(row+.79)*b*.95;
    [...line].forEach(char=>{
      const width=m.measureText(char).width;
      m.fillText(char,x,y);
      if(char!==' ') targets.push([x,x+width,row,index++]);
      x+=width+spacing;
    });
  });
  const pixels=m.getImageData(0,0,mask.width,mask.height).data;
  typography=targets.map(([left,right,row,letter])=>{
    const pts=[];
    const stride=w<650?2:3;
    for(let y=Math.max(0,Math.floor(row*b*.95));y<Math.min(mask.height,(row+1)*b*.95);y+=stride)
      for(let x=Math.max(0,Math.floor(left));x<Math.min(mask.width,right);x+=stride)
        if(pixels[(y*mask.width+x)*4+3]>156) pts.push([x, y, letter]);
    return pts;
  }).flat();
}
function resize(){
  w=innerWidth;
  h=innerHeight;
  dpr=Math.min(devicePixelRatio||1,w<650?1.35:1.8);
  canvas.width=Math.round(w*dpr);
  canvas.height=Math.round(h*dpr);
  sampleGlyphs();
  request();
}
function light(x,y,r,center,edge){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,center);
  glow.addColorStop(1,edge);
  ctx.fillStyle=glow;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}
function scene(){
  const scroll=scrollY;
  let index=0;
  for(let i=1;i<chapters.length;i++){
    if(scroll>=chapters[i].offsetTop-h*.38) index=i;
  }
  const start=index===0?0:chapters[index].offsetTop-h*.38;
  const next=index+1<chapters.length?chapters[index+1].offsetTop-h*.38:chapters[index].offsetTop+h*.30;
  return {chapter:index,progress:clip((scroll-start)/Math.max(1,next-start))};
}
const clusterCenters=[[.24,.29],[.51,.40],[.75,.27]];
function paint(time){
  frame=0;
  if(document.hidden)return;
  const began=performance.now();
  state=scene();
  const {chapter,progress}=state;
  const stationary=reduced.matches;
  const intro=stationary?1:clip((time-origin)/2200);
  const expansion=stationary?1:ease(clip((intro-.39)*1.77)+progress*.55);
  const gather=stationary?1:ease(progress*1.03);
  const p=stationary?1:progress;
  const size=Math.min(w,h);
  const coreX=w*.52,coreY=h*.42;
  const bounds=title.getBoundingClientRect();
  const cx=chapter===1?w*.5:coreX;
  const cy=chapter===2?h*.32:coreY;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#030306';ctx.fillRect(0,0,w,h);
  const luminosity=chapter===0?.25+expansion*.65:chapter===1?.42:.34;
  light(cx,cy,size*.68,'rgba(44,27,91,'+luminosity*.31+')','rgba(4,4,13,0)');
  light(cx-size*.22,cy+size*.02,size*.5,'rgba(9,78,119,'+luminosity*.18+')','rgba(2,5,9,0)');
  if(chapter===0){
    const strength=.32+.35*intro;
    light(cx,cy,size*(.04+.27*expansion),'rgba(83,113,236,'+strength*.57+')','rgba(25,10,46,0)');
    light(cx,cy,15+size*.025*expansion,'rgba(240,248,255,'+strength+')','rgba(85,180,255,0)');
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.27);
    for(let i=0;i<5;i++){
      const radius=size*(.011+.073*(i+1)*expansion);
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*(.23+i*.037),0,.17+i*.66,Math.PI*1.69+i*.47);
      ctx.strokeStyle='rgba(151,179,237,'+((.22-i*.025)*intro)+')';ctx.lineWidth=i<2?1.4:.6;ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle='#f4f5ff';ctx.beginPath();ctx.arc(cx,cy,1.25+1.2*intro,0,tau);ctx.fill();
  }
  if(chapter===2){
    const linked=ease((p-.25)/.65);
    clusterCenters.forEach(([x,y],i)=>{
      light(x*w,y*h,size*(.04+.12*gather),'rgba(70,124,238,'+.22*gather+')','rgba(10,14,24,0)');
      if(i+1===clusterCenters.length)return;
      const [endX,endY]=clusterCenters[i+1];
      ctx.beginPath();ctx.moveTo(x*w,y*h);
      ctx.quadraticCurveTo((x+endX)*w*.5,(y+endY)*h*.5-size*.12,mix(x,endX,linked)*w,mix(y,endY,linked)*h);
      ctx.strokeStyle='rgba(110,202,246,'+.42*linked+')';ctx.lineWidth=.8;ctx.stroke();
    });
  }
  const typographyAvailable=chapter===1&&typography.length>20;
  const solid=stationary||time<fastUntil||p>.90?1:ease((p-.30)/.31);
  document.body.style.setProperty('--resolved',String(chapter===1&&typographyAvailable?Math.max(.12,solid):1));
  buckets.fill(-1);
  ctx.beginPath();
  for(let i=0;i<count;i++){
    const k=i*7;
    const angle=points[k], radius=points[k+1], z=points[k+2], strand=points[k+3];
    const speck=points[k+4], tint=points[k+5], interval=points[k+6];
    const turn=angle+radius*1.7+expansion*.32;
    const orbitX=Math.cos(turn)*radius*w*.65;
    const orbitY=Math.sin(turn)*radius*h*.58;
    const shellRadius=chapter===0?expansion*(.15+.85*z)+.007:.94;
    let x=cx+orbitX*shellRadius,y=cy+orbitY*shellRadius;
    let alpha=(.13+.61*speck)*(chapter===0?(.22+intro*.78):1);
    if(chapter===0){
      y=cy+(y-cy)*mix(.44+z*.49,1,ease(progress))+(x-cx)*.10*(1-ease(progress));
      if(i%5===0&&z>.4&&expansion>.18){
        const wake=.92-.13*expansion;
        ctx.moveTo(cx+(x-cx)*wake,cy+(y-cy)*wake);
        ctx.lineTo(x,y);
      }
    }
    if(typographyAvailable&&i%6!==0){
      const [gx,gy,letter]=typography[Math.floor(strand*typography.length)];
      const f=stationary?1:ease((p+.10-letter*.014)/.33);
      const targetX=bounds.left+gx,targetY=bounds.top+gy;
      const bend=Math.sin(f*Math.PI)*size*.09*(interval-.48);
      x=mix(x,targetX,f)+bend;
      y=mix(y,targetY,f)-bend*.4;
      const dissolve=stationary||time<fastUntil?0:ease((p-.70)/.30);
      const [endX,endY]=clusterCenters[i%3];
      x=mix(x,endX*w+orbitX*.13,dissolve);
      y=mix(y,endY*h+orbitY*.13,dissolve);
      alpha*=.66+.38*f-.40*solid*(1-dissolve);
    }
    if(chapter===2){
      const [gx,gy]=clusterCenters[i%3];
      const contraction=mix(.38,.11,gather);
      const twist=angle+gather*1.2;
      const spiral=(.08+radius)*size*contraction;
      const fromX=i%6===0?w*.5+orbitX:gx*w+orbitX*.13;
      const fromY=i%6===0?h*.42+orbitY:gy*h+orbitY*.13;
      x=mix(fromX,gx*w+Math.cos(twist)*spiral,ease(p));
      y=mix(fromY,gy*h+Math.sin(twist)*spiral*.61,ease(p));
    }
    const color=tint>.982?6:tint>.87?5:tint>.70?4:tint>.52?3:tint>.26?2:1;
    const key=color*5+Math.min(4,Math.floor(alpha*7));
    screen[i*3]=x;
    screen[i*3+1]=y;
    screen[i*3+2]=.56+z*1.06+(tint>.94?1.05:0);
    chains[i]=buckets[key];
    buckets[key]=i;
  }
  if(chapter===0){
    ctx.globalAlpha=.20;ctx.strokeStyle=palette[3];ctx.lineWidth=.55;ctx.stroke();
  }
  for(let k=0;k<buckets.length;k++){
    if(buckets[k]<0)continue;
    ctx.fillStyle=palette[Math.floor(k/5)];
    ctx.globalAlpha=.115+(k%5)*.15;
    ctx.beginPath();
    for(let i=buckets[k];i!==-1;i=chains[i]){
      const j=i*3;
      ctx.rect(screen[j],screen[j+1],screen[j+2],screen[j+2]);
    }
    ctx.fill();
  }
  ctx.globalAlpha=1;
  document.documentElement.dataset.scene=String(chapter);
  document.documentElement.dataset.progress=progress.toFixed(3);
  const elapsed=performance.now()-began;
  if(!stationary&&time-lastInput<170){
    sample++;cost+=elapsed;
    if(sample>=25){
      slowSamples=cost/sample>15?slowSamples+1:0;
      if(slowSamples>=2){count=Math.max(650,Math.floor(count*.72));slowSamples=0;}
      sample=0;cost=0;
    }
  }
  if(!stationary&&intro<1)request();
}
function request(){
  if(!frame&&!document.hidden)frame=requestAnimationFrame(paint);
}
addEventListener('scroll',()=>{
  const now=performance.now();
  if(Math.abs(scrollY-lastScroll)/Math.max(12,now-lastInput)>2.4)fastUntil=now+240;
  lastScroll=scrollY;lastInput=now;request();
},{passive:true});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',request);
reduced.addEventListener('change',request);
if(ctx){document.body.classList.add('motion-ready');resize();}
