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

  window.drawSpaceWeather=(ctx,width,height,time,travel,moving)=>{
    const size=Math.min(width,height);
    ctx.save();
    ctx.globalAlpha=.45;
    ctx.translate(width*(.74-travel*.018),height*.21);
    ctx.rotate(-.34);
    ctx.drawImage(galaxy,-size*.18,-size*.071,size*.36,size*.142);
    ctx.restore();

    ctx.save();
    ctx.fillStyle='#b6d2f0';
    ctx.beginPath();
    for(let i=0;i<29;i++){
      const x=((i*.2713+time*(.003+i%3*.0018)-travel*.013)%1+1)%1*width;
      const y=((i*.3777-time*(.002+i%4*.0015))%1+1)%1*height;
      const radius=.42+i%5*.19;
      ctx.rect(x,y,radius,radius);
    }
    ctx.globalAlpha=.46;
    ctx.fill();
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
