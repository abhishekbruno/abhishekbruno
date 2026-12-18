(() => {
  const galaxy=document.createElement('canvas');
  galaxy.width=192;
  galaxy.height=76;
  const art=galaxy.getContext('2d');
  if(!art)return;
  art.translate(96,38);
  art.scale(1,.39);
  const haze=art.createRadialGradient(0,0,0,0,0,94);
  haze.addColorStop(0,'#c0cef159');
  haze.addColorStop(.23,'#6252834d');
  haze.addColorStop(1,'#34395400');
  art.fillStyle=haze;
  art.fillRect(-96,-96,192,192);
  art.strokeStyle='#91add45b';
  art.lineWidth=1.15;
  for(let ring=0;ring<4;ring++){
    art.beginPath();
    art.ellipse(0,0,32+ring*14,19+ring*11,ring*.09,0,Math.PI*2);
    art.stroke();
  }

  const fields=new WeakMap();
  function particleField(ctx,width,height,time,moving){
    let field=fields.get(ctx);
    if(!field||field.width!==width||field.height!==height){
      const dots=Array.from({length:38},(_,i)=>{
        const x=((i*.2713)%1)*width, y=((i*.3777)%1)*height;
        const angle=i*2.39996, speed=7+i%7*2.3;
        return {x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,radius:.52+i%5*.18,
          hit:0};
      });
      for(let i=0;i<3;i++){
        const a=dots[i*2],b=dots[i*2+1],x=width*(.18+i*.28),y=height*(.66-i*.18);
        Object.assign(a,{x:x-22,y,vx:15,vy:0});
        Object.assign(b,{x:x+22,y,vx:-15,vy:0});
      }
      field={width,height,dots,last:time};
      fields.set(ctx,field);
    }
    const dt=moving?Math.min(.04,Math.max(0,time-field.last)):0;
    field.last=time;
    const {dots}=field;
    if(dt){
      for(const dot of dots){
        dot.x=(dot.x+dot.vx*dt+width)%width;
        dot.y=(dot.y+dot.vy*dt+height)%height;
        dot.hit=Math.max(0,dot.hit-dt*2);
      }
      for(let i=0;i<dots.length;i++){
        const a=dots[i];
        for(let j=i+1;j<dots.length;j++){
          const b=dots[j], dx=b.x-a.x,dy=b.y-a.y;
          const gap=4+a.radius+b.radius, squared=dx*dx+dy*dy;
          if(squared>=gap*gap||squared<.0001)continue;
          const distance=Math.sqrt(squared),nx=dx/distance,ny=dy/distance;
          const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
          if(closing<=0)continue;
          a.vx-=closing*nx;a.vy-=closing*ny;
          b.vx+=closing*nx;b.vy+=closing*ny;
          a.hit=b.hit=1;
        }
      }
    }
    return dots;
  }

  window.drawSpaceWeather=(ctx,width,height,time,travel,moving)=>{
    const size=Math.min(width,height);
    ctx.save();
    ctx.globalAlpha=.45;
    ctx.translate(width*(.74-travel*.018),height*.21);
    ctx.rotate(-.34);
    ctx.drawImage(galaxy,-size*.18,-size*.071,size*.36,size*.142);
    ctx.restore();

    ctx.save();
    const dots=particleField(ctx,width,height,time,moving);
    ctx.fillStyle='#b6d2f0';
    ctx.beginPath();
    for(const dot of dots)ctx.rect(dot.x,dot.y,dot.radius,dot.radius);
    ctx.globalAlpha=.52;ctx.fill();
    if(moving){
      ctx.strokeStyle='#c7eaff';ctx.lineWidth=.8;
      for(const dot of dots){
        if(dot.hit<=0)continue;
        ctx.globalAlpha=dot.hit*.74;
        ctx.beginPath();ctx.arc(dot.x,dot.y,2+(1-dot.hit)*9,0,Math.PI*2);ctx.stroke();
      }
    }
    if(moving){
      for(let i=0;i<3;i++){
        const phase=(time+i*5.37)%17/1.75;
        if(phase>=1)continue;
        const x=width*(.14+i*.27)+phase*size*.16;
        const y=height*(.14+i*.12)+phase*size*.07;
        const tail=Math.min(57,size*.10);
        const trail=ctx.createLinearGradient(x-tail,y-tail*.44,x,y);
        trail.addColorStop(0,'#acdbff00');
        trail.addColorStop(1,'#d7ecfd');
        ctx.globalAlpha=.78*Math.sin(Math.PI*phase);
        ctx.strokeStyle=trail;
        ctx.lineWidth=1.1;
        ctx.beginPath();
        ctx.moveTo(x-tail,y-tail*.44);
        ctx.lineTo(x,y);
        ctx.stroke();
        ctx.fillStyle='#e4f5ff';
        ctx.beginPath();
        ctx.arc(x,y,1.1,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  };
})();
