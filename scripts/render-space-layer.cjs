const fs = require('node:fs');
const path = require('node:path');

function spaceLayer(width,height,{animated=true,quiet=false}={}){
  const alpha=quiet?.66:1;
  const cx=width*.31,cy=height*.35;
  let art='<defs><radialGradient id="deep-galaxy"><stop stop-color="#bdcfef" stop-opacity=".37"/><stop offset=".24" stop-color="#665683" stop-opacity=".29"/><stop offset="1" stop-color="#363755" stop-opacity="0"/></radialGradient><linearGradient id="meteor-tail"><stop stop-color="#8dc9fa" stop-opacity="0"/><stop offset="1" stop-color="#d6eeff" stop-opacity=".8"/></linearGradient></defs>';
  art+='<g aria-hidden="true" opacity="'+alpha+'">';
  [[cx,cy,.72,-24],[width*.83,height*.76,.49,19]].forEach(([x,y,scale,angle])=>{
    art+='<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')"><ellipse rx="97" ry="34" fill="url(#deep-galaxy)"/>';
    for(let i=0;i<4;i++)art+='<ellipse rx="'+(30+i*14)+'" ry="'+(8+i*4)+'" fill="none" stroke="#9bb6db" stroke-width=".65" opacity="'+(.14-i*.022)+'"/>';
    art+='<circle r="1.9" fill="#d5e1ff" opacity=".45"/></g>';
  });
  for(let i=0;i<83;i++){
    const x=((i+1)*167.17)%width,y=((i+1)*89.31)%height;
    const radius=.3+(i%7)*.115;
    const motion=animated&&i%3===0?'<animateTransform attributeName="transform" type="translate" values="0 0;'+(6+i%12)+' '+(-8-i%11)+';0 0" dur="'+(8+i%7)+'s" begin="-'+(i%12)+'s" repeatCount="indefinite"/>':'';
    art+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+radius.toFixed(2)+'" fill="'+(i%9===0?'#f0ba8a':'#b9d3f0')+'" opacity="'+(.15+(i%5)*.072).toFixed(2)+'">'+motion+'</circle>';
  }
  if(animated){
    for(let i=0;i<3;i++){
      const x=width*(.18+i*.30), y=height*(.65-i*.17), delay=i*3.45;
      art+='<g transform="translate('+x+' '+y+')">';
      for(const direction of [-1,1]){
        art+='<circle r="1.2" fill="#dceeff" opacity="0"><animateTransform attributeName="transform" type="translate" values="'+(-28*direction)+' '+(-11*direction)+';0 0;'+(22*direction)+' '+(-16*direction)+';'+(22*direction)+' '+(-16*direction)+'" keyTimes="0;.37;.67;1" dur="12s" begin="-'+delay+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.72;.75;0;0" keyTimes="0;.20;.41;.68;1" dur="12s" begin="-'+delay+'s" repeatCount="indefinite"/></circle>';
      }
      art+='<circle r="0" fill="none" stroke="#b9ddf8" stroke-width=".75"><animate attributeName="r" values="0;0;8;8" keyTimes="0;.37;.56;1" dur="12s" begin="-'+delay+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.67;0;0" keyTimes="0;.37;.40;.56;1" dur="12s" begin="-'+delay+'s" repeatCount="indefinite"/></circle></g>';
    }
    for(let i=0;i<3;i++){
      const offset=i*5.4, x=width*(.12+i*.29), y=height*(.17+i*.18);
      art+='<g transform="translate('+x+' '+y+')"><g opacity="0"><path d="M-55 -26L0 0" stroke="url(#meteor-tail)" stroke-width="1.3"/><circle r="1.2" fill="#e1f3ff"/>'+
        '<animateTransform attributeName="transform" type="translate" values="0 0;95 45;95 45" keyTimes="0;.11;1" dur="17s" begin="-'+offset+'s" repeatCount="indefinite"/>'+
        '<animate attributeName="opacity" values="0;.82;0;0" keyTimes="0;.036;.11;1" dur="17s" begin="-'+offset+'s" repeatCount="indefinite"/></g></g>';
    }
  }
  return art+'</g>';
}
module.exports=spaceLayer;

if(require.main===module){
  const root=path.resolve(__dirname,'..');
  const creative=path.join(root,'creative','cosmogenesis');
  const docs=path.join(root,'docs','cosmogenesis');
  const variants=[
    [creative,'accretion-clockwise-optimized','accretion-deep-space-encounters',1120,468,true,true],
    [creative,'chronos-preview-silk-branches','chronos-deep-space-encounters',1120,380,true,false],
    [creative,'chronos-preview-still-silk-branches','chronos-deep-space-still-encounters',1120,380,false,false],
    [creative,'antigravity-gateway-silk-core','antigravity-deep-space-encounters',1120,360,true,true],
    [creative,'antigravity-gateway-still-silk-core','antigravity-deep-space-still-encounters',1120,360,false,true],
    [docs,'antigravity-orbit-core','antigravity-orbit-space-encounters',1120,360,true,true],
    [docs,'antigravity-orbit-still-core','antigravity-orbit-space-still-encounters',1120,360,false,true]
  ];
  for(const [dir,source,target,w,h,animated,quiet] of variants){
    const original=fs.readFileSync(path.join(dir,source+'.svg'),'utf8');
    const backdrop=source.startsWith('accretion')?/<image[^>]*\/>/:/<\/defs>\s*<rect[^>]*\/>/;
    if(!backdrop.test(original))throw new Error('Missing backdrop in '+source);
    const result=original.replace(backdrop,base=>base+spaceLayer(w,h,{animated,quiet}));
    fs.writeFileSync(path.join(dir,target+'.svg'),result);
  }
}
