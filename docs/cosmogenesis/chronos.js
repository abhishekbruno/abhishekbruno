import {events} from './chronos-events.js';

const section = document.querySelector('.chronos');
const stage = section.querySelector('.chronos-stage');
const canvas = section.querySelector('canvas');
const ctx = canvas.getContext('2d', {alpha:false});
const panel = section.querySelector('.chronos-panel');
const nav = section.querySelector('.chronos-nav');
const motion = document.querySelector('#motion-control');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const branchButton = panel.querySelector('button');
const TAU = Math.PI * 2;
const clamp = (value,min=0,max=1) => Math.max(min,Math.min(max,value));
let width, height, scale, pending, last, flight, active=-1, hover=-1;
let clock=0, visible=false, branch=null, spline;
const noise = n => ((Math.sin(n*73.156+31.7)*43758.54)%1+1)%1;
const palette = ['#642813','#cc6730','#e49a59','#ffe0aa','#c0daf4','#6086b2'];
const orbits = Array.from({length:24},(_,i)=>[noise(i+31)*TAU,noise(i+131),noise(i+431)]);
const strands = Array.from({length:184},(_,i)=>({
  phase:noise(i)*TAU, span:.36+1.12*noise(i+61)**1.8, speed:.55+noise(i+320)*.94
}));
const stars = Array.from({length:170},(_,i)=>[noise(i+12),noise(i+301),noise(i+700)]);
const branchNames = [...new Set(events.map(event=>event.branch))];
const buttons = events.map((event,index)=>{
  const point = document.createElement('button');
  point.type='button';
  point.className='chronos-tear';
  point.dataset.label=event.title+' · '+event.date;
  point.setAttribute('aria-label',event.title);
  point.addEventListener('pointerenter',()=>{hover=index;request();});
  point.addEventListener('pointerleave',()=>{hover=-1;request();});
  point.addEventListener('focus',()=>{hover=index;request();});
  point.addEventListener('blur',()=>{hover=-1;request();});
  point.addEventListener('click',()=>jump(index));
  section.querySelector('.chronos-nodes').append(point);

  const item = document.createElement('button');
  item.type='button';
  item.textContent=event.title;
  item.addEventListener('click',()=>jump(index));
  nav.append(item);
  return {point,item};
});

function progress(){
  return clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-height));
}

function jump(index){
  if(!ctx){active=index;refreshPanel(index);return;}
  const travel=(events[index].position-events[0].position)/(events.at(-1).position-events[0].position);
  const top=scrollY+section.getBoundingClientRect().top;
  window.scrollTo({top:top+travel*Math.max(1,section.offsetHeight-height),behavior:'instant'});
}

function refreshPanel(index){
  const event=events[index];
  panel.querySelector('.chronos-meta').textContent=event.branch+' · Repository opened '+event.date+' UTC';
  panel.querySelector('h3').textContent=event.title;
  panel.querySelector('.chronos-description').textContent=event.description;
  panel.querySelector('.chronos-tech').textContent=event.technologies+' · '+event.status;
  const destination=panel.querySelector('.chronos-repo');
  destination.href=event.website||event.url;
  destination.textContent=event.website?'Visit live site ↗':'Repository ↗';
  branchButton.textContent=branch?'Show all branches':'Follow '+event.branch.toLowerCase();
  branchButton.setAttribute('aria-pressed',String(Boolean(branch)));
  buttons.forEach(({item},i)=>{
    item.hidden=Boolean(branch&&events[i].branch!==branch);
    if(i===index)item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
  });
}

branchButton.addEventListener('click',()=>{
  branch=branch?null:events[active].branch;
  refreshPanel(active);
  request();
});
function still(){return reduced.matches||motion.getAttribute('aria-pressed')==='true';}
function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  scale=Math.min(devicePixelRatio||1,1.35,Math.max(.72,Math.sqrt(1050000/(width*height))));
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  request();
}

// Fly along the spline's longitudinal axis and project its transverse offsets into screen space.
function project(u,dy=0,dz=0){
  const sample=clamp(u)*((spline?.length||1)-1);
  const head=spline?.[Math.floor(sample)], tail=spline?.[Math.ceil(sample)];
  const part=sample%1;
  const y=head?head[0]+(tail[0]-head[0])*part:2.2*Math.sin(u*22)+1.5*Math.sin(u*9);
  const z=head?head[1]+(tail[1]-head[1])*part:1.1*Math.sin(u*14)-Math.cos(u*23);
  const distance=u-flight;
  const depth=1/(1+Math.abs(distance)*1.9+dz*.055);
  return [
    width*(.49+distance*3.15*depth)+(z+dz)*height*.026*depth,
    height*(.43-distance*.61*depth)+(y+dy)*height*.051*depth,
    depth
  ];
}

const laneColors=['#d89862','#f0c888','#9ec6e6','#80a6d0'];
function strandOffset(u,index,t){
  const {span,phase,speed}=strands[index];
  const age=t*speed;
  const ripple=Math.sin(u*22-t*1.45+phase*.16)*span*.40;
  const focus=events[hover];
  const pinch=focus?Math.exp(-Math.pow((u-focus.position)*42,2))*.47:0;
  return [(Math.sin(phase+u*13-age*.38)*span+ripple)*(1-pinch),
    Math.cos(phase+u*17-age*.34)*span*(1-pinch)];
}

function drawStream(t){
  const begin=flight-.30, span=.60;
  const gradient=ctx.createLinearGradient(0,height*.55,width,height*.27);
  for(let i=0;i<7;i++){
    const u=clamp(begin+span*i/6);
    gradient.addColorStop(i/6,palette[Math.min(5,Math.floor(u*6))]);
  }
  ctx.strokeStyle=gradient;
  ctx.lineCap='round';
  const filaments=width<660?48:144;
  const steps=width<660?32:48;
  const focus=events[hover];
  const samples=Array.from({length:steps+1},(_,j)=>{
    const u=begin+span*j/steps;
    const pinch=focus?1-Math.exp(-(((u-focus.position)*42)**2))*.47:1;
    return {u,pinch,base:project(u)};
  });
  // Batch continuous strands in optical depth bands to cut Canvas stroke submissions.
  for(let band=0;band<8;band++){
    ctx.beginPath();
    for(let i=band;i<filaments;i+=8){
      const strand=strands[i], age=t*strand.speed;
      const phase=strand.phase, radius=strand.span;
      let lastX,lastY;
      samples.forEach(({u,pinch,base:[x,y,depth]},j)=>{
        const dy=(Math.sin(phase+u*13-age*.38)+Math.sin(u*22-t*1.45+phase*.16)*.40)*radius*pinch;
        const dz=Math.cos(phase+u*17-age*.34)*radius*pinch;
        const skew=1/(1+depth*dz*.055)-1;
        const px=x+(x-width*.49)*skew+dz*height*.026*depth*(1+skew);
        const py=y+(y-height*.43)*skew+dy*height*.051*depth*(1+skew);
        if(j)ctx.quadraticCurveTo(lastX,lastY,(lastX+px)*.5,(lastY+py)*.5);
        else ctx.moveTo(px,py);
        lastX=px;lastY=py;
      });
    }
    ctx.globalAlpha=(.10+band*.018)*(hover>=0?.77:1)*(branch?.66:1);
    ctx.lineWidth=.48+band*.098;
    ctx.stroke();
  }
  ctx.globalAlpha=.52;
  ctx.fillStyle=gradient;
  ctx.beginPath();
  for(let i=0;i<(width<660?44:108);i++){
    const u=begin+span*((noise(i+512)+t*(.055+noise(i+120)*.075))%1);
    const [y,z]=strandOffset(u,i,t);
    const [x,screenY,depth]=project(u,y,z);
    ctx.rect(x,screenY,depth*(i%6===0?2.25:1.2),depth);
  }
  ctx.fill();
  ctx.globalAlpha=1;
}

function drawBranch(event,index,t){
  const lane=branchNames.indexOf(event.branch);
  const side=lane%2===0?-1:1;
  const highlight=branch===event.branch||events[hover]?.branch===event.branch;
  const origin=event.position;
  const emergence=clamp((flight-origin+.30)/.24);
  const focus=emergence*emergence*(3-2*emergence);
  const widthFactor=1+lane*.23;
  const color=laneColors[lane];
  const location=(p,i,peel=0)=>{
    const lift=Math.pow(p,1.45)*13*side*widthFactor;
    const fan=Math.sin(p*8+t*.71+i*.91)*p*.66 + (noise(i+360)-.5)*p*1.4;
    return project(origin+p*.19,lift+fan+peel,p*3.5+fan*.64);
  };
  ctx.strokeStyle=color;
  for(let i=0;i<(width<660?7:17);i++){
    ctx.beginPath();
    for(let j=0;j<=23;j++){
      const [x,y]=location(j/23*(.12+.88*focus),i);
      if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.lineWidth=.62+noise(i+1)*.42;
    ctx.globalAlpha=(highlight?.37:branch?.045:.16)*focus;
    ctx.stroke();
  }
  const reach=.12+.88*focus;
  for(let twig=0;twig<3;twig++){
    const fork=.29+twig*.195;
    if(reach<=fork)continue;
    const length=Math.min(.35+twig*.025,reach-fork);
    const direction=twig===1?-1:1;
    const point=(u,fiber)=>{
      const drift=Math.sin(u*6-t*.96+twig*.65)*u*.41;
      const peel=direction*(3.0+twig*.56)*u**1.45;
      return location(fork+u*length,4,peel+drift+fiber*u*.22);
    };
    ctx.beginPath();
    for(let fiber=-1;fiber<=1;fiber++){
      for(let j=0;j<=16;j++){
        const [x,y]=point(j/16,fiber);
        if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      }
    }
    ctx.lineWidth=.77;
    ctx.globalAlpha=(highlight?.58:branch?.09:.38)*focus;
    ctx.stroke();
    const phase=(t*.31+twig*.21+index*.13)%1;
    const [x,y]=point(phase,0);
    ctx.fillStyle=color;
    ctx.globalAlpha=.72*focus*Math.sin(Math.PI*phase);
    ctx.fillRect(x,y,1.8,1);
  }
  ctx.fillStyle=color;
  ctx.globalAlpha=(highlight?.8:.39)*focus;
  for(let i=0;i<12;i++){
    const phase=(noise(i+index*19)+t*(.12+noise(i)*.14))%1;
    const [x,y]=location(phase*(.12+.88*focus),i);
    ctx.fillRect(x,y,1.5,1.15);
  }
  ctx.globalAlpha=1;
}

const glows = ['#ffc878','#e2efff'].map(color=>{
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=96;
  const brush=stamp.getContext('2d');
  const glow=brush.createRadialGradient(48,48,0,48,48,48);
  glow.addColorStop(0,'#fff8e4');glow.addColorStop(.07,color);
  glow.addColorStop(.21,color+'75');glow.addColorStop(1,color+'00');
  brush.fillStyle=glow;brush.fillRect(0,0,96,96);
  return stamp;
});

// The Antigravity README documents Codex Bridge as its primary upstream foundation.
const lineage = ['unreal-codex-bridge','unreal-antigravity-bridge']
  .map(id=>events.find(event=>event.id===id).position);
function drawLineage(t){
  if(flight<lineage[0]-.19||flight>lineage[1]+.21||branch&&branch!=='Unreal tooling')return;
  const distance=lineage[1]-lineage[0];
  const sample=p=>project(lineage[0]+distance*p,-5.1*Math.sin(p*Math.PI),-2.3*Math.sin(p*Math.PI));
  ctx.beginPath();
  for(let j=0;j<=40;j++){
    const [x,y]=sample(j/40);
    if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.strokeStyle='#f5b984';ctx.lineWidth=1.05;ctx.globalAlpha=branch?.58:.27;ctx.stroke();
  ctx.fillStyle='#f5d0a6';ctx.globalAlpha=.85;
  for(let i=0;i<8;i++){
    const [x,y]=sample((t*.34+i*.117)%1);
    ctx.fillRect(x,y,1.4,1.1);
  }
  ctx.globalAlpha=1;
}

function drawNexus(event,index,t){
  const [x,y,depth]=project(event.position);
  const hot=index===active||index===hover;
  const cool=index>=events.length-2;
  const size=(hot?65:30)*depth*event.significance;
  const point=buttons[index].point;
  const onScreen=x>22&&x<width-22&&y>80&&y<height*.70&&(!branch||event.branch===branch);
  point.hidden=!onScreen;
  if(onScreen){
    point.style.transform='translate('+Math.round(x-22)+'px,'+Math.round(y-22)+'px)';
    point.classList.toggle('is-current',hot);
  }
  ctx.globalAlpha=branch&&event.branch!==branch?.31:1;
  ctx.drawImage(glows[+cool],x-size*.5,y-size*.5,size,size);
  if(hot){
    const phase=(t*.34+noise(index))%1;
    ctx.strokeStyle=cool?'#d5eaff':'#ffd2a0';
    ctx.globalAlpha=.34*(1-phase);
    ctx.lineWidth=.75;
    ctx.beginPath();ctx.ellipse(x,y,6+size*.7*phase,4+size*.36*phase,-.16,0,TAU);ctx.stroke();
    ctx.fillStyle=ctx.strokeStyle;
    orbits.forEach(([angle,distance,flicker])=>{
      const a=angle+t*(.24+flicker*.57);
      ctx.globalAlpha=.25+flicker*.6;
      ctx.fillRect(x+Math.cos(a)*(6+size*.38*distance),y+Math.sin(a)*(4+size*.24*distance),1.22,1.05);
    });
  }
  ctx.globalAlpha=1;
}

// Rasterize the diffuse dust once. The star layers still drift against it as the camera travels.
const nebula=document.createElement('canvas');
nebula.width=512;nebula.height=288;
const cloud=nebula.getContext('2d');
if(cloud){
  for(let i=0;i<35;i++){
    const u=noise(i+104), v=noise(i+491);
    const x=u*512, y=204-x*.24+(v-.5)*88;
    const radius=26+noise(i+700)*58;
    const haze=cloud.createRadialGradient(x,y,0,x,y,radius);
    haze.addColorStop(0,i%3===0?'#51304732':'#2a426838');
    haze.addColorStop(1,'#18244200');
    cloud.fillStyle=haze;
    cloud.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
}

function draw(time){
  pending=0;
  if(!visible||document.hidden||!width||!height)return;
  const staticFrame=still();
  const dt=clamp(time-(last||time-16),0,40);
  last=time;
  if(!staticFrame)clock+=dt/1000;
  const target=events[0].position+progress()*(events.at(-1).position-events[0].position);
  flight=flight===undefined||staticFrame?target:flight+(target-flight)*(1-Math.exp(-dt/109));
  let nearest=0, min=Infinity;
  events.forEach((e,i)=>{
    if(branch&&e.branch!==branch)return;
    const distance=Math.abs(e.position-flight);
    if(distance<min){nearest=i;min=distance;}
  });
  if(nearest!==active){
    active=nearest;
    refreshPanel(active);
  }
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.fillStyle='#030409';ctx.fillRect(0,0,width,height);
  ctx.drawImage(nebula,-width*(.04+flight*.08),0,width*1.18,height);
  window.drawSpaceWeather?.(ctx,width,height,staticFrame?0:clock,flight,!staticFrame);
  stars.forEach(([x,y,z],i)=>{
    const shift=flight*(.02+z*.22);
    const px=((x+1-shift)%1)*width;
    const py=y*height;
    ctx.globalAlpha=.11+z*.41;
    ctx.fillStyle=i%4===0?'#efb27f':'#9fc3df';
    const size=z>.94?2.4:.55+z*.6;
    ctx.fillRect(px,py,size,size);
  });
  ctx.globalAlpha=1;
  events.forEach((event,i)=>{
    if(event.position-flight>-.33&&event.position-flight<.33)drawBranch(event,i,clock);
  });
  drawStream(clock);
  drawLineage(clock);
  events.forEach((event,i)=>{
    if(Math.abs(event.position-flight)<.31)drawNexus(event,i,clock);
    else buttons[i].point.hidden=true;
  });
  if(flight>.58){
    ctx.strokeStyle='#668abb';ctx.lineWidth=.8;
    for(let lane=0;lane<3;lane++){
      ctx.beginPath();
      for(let j=0;j<=27;j++){
        const fraction=j/27;
        const [x,y]=project(events.at(-1).position+fraction*.29,
          (lane-1)*7*fraction*fraction+Math.sin(fraction*6)*fraction, fraction*3);
        if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      }
      ctx.globalAlpha=.21*clamp((flight-.58)*7);
      ctx.stroke();
    }
  }
  // A few out-of-focus foreground grains drift faster than the distant star field.
  for(let i=0;i<8;i++){
    const x=((stars[i][0]+clock*.009+1-flight*.44)%1)*width;
    const y=stars[i][1]*height;
    const radius=7+stars[i][2]*14;
    ctx.globalAlpha=.14;
    ctx.drawImage(glows[i%2],x,y,radius,radius);
  }
  ctx.globalAlpha=1;
  if(!staticFrame)request();
}

function request(){
  if(ctx&&visible&&!pending&&!document.hidden)pending=requestAnimationFrame(draw);
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(!visible){cancelAnimationFrame(pending);pending=0;last=0;}
  request();
},{threshold:0}).observe(stage);
new ResizeObserver(resize).observe(stage);
new MutationObserver(request).observe(motion,{attributeFilter:['aria-pressed']});
addEventListener('scroll',request,{passive:true});
document.addEventListener('visibilitychange',()=>{last=0;request();});
reduced.addEventListener('change',request);
fetch(new URL('chronos-spline.json',import.meta.url)).then(response=>response.ok?response.json():null).then(data=>{
  if(data?.length>2){spline=data;request();}
}).catch(()=>{});
active=0;
refreshPanel(0);
