const fs=require('node:fs');
const path=require('node:path');
const spaceLayer=require('./render-space-layer.cjs');
const out=path.join(__dirname,'..','docs','cosmogenesis');
const nodes=[
  [129,166,'#f7ba81'],[290,114,'#e6a782'],[462,158,'#f8d0a4'],
  [640,115,'#c6b2e4'],[814,146,'#99d2eb'],[996,91,'#9de2ff']
];
for(const animated of [true,false]){
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 243" role="img" aria-label="Pinned work"><rect width="1120" height="243" fill="#04050a"/>',
    spaceLayer(1120,243,{animated,quiet:true}),
    '<defs><linearGradient id="relay"><stop stop-color="#ed9d64"/><stop offset=".51" stop-color="#e4c6c4"/><stop offset="1" stop-color="#82c9ef"/></linearGradient><radialGradient id="beacon"><stop stop-color="#e8dbff" stop-opacity=".48"/><stop offset="1" stop-color="#1d243c" stop-opacity="0"/></radialGradient></defs>',
    '<text x="49" y="56" fill="#f2eef8" font-family="system-ui,sans-serif" font-size="36">Pinned work</text>'];
  for(let i=0;i<13;i++){
    const lift=i-6;
    const route='M0 '+(181+lift*2)+' Q70 '+(188+lift*3)+' 129 '+(166+lift*.85)+' T290 '+(114+lift*2)+' T462 '+(158+lift*1.1)+' T640 '+(115+lift*2)+' T814 '+(146+lift*1.4)+' T996 '+(91+lift*1.6)+' T1120 '+(96+lift*3);
    svg.push('<path d="'+route+'" fill="none" stroke="url(#relay)" stroke-width=".9" opacity="'+(.10+(6-Math.abs(lift))*.062)+'"/>');
    if(animated&&i%4===0)svg.push('<path d="'+route+'" fill="none" stroke="url(#relay)" stroke-width="1.75" opacity=".65" pathLength="100" stroke-linecap="round" stroke-dasharray="7 93"><animate attributeName="stroke-dashoffset" from="7" to="-93" dur="8s" begin="-'+(i*.45)+'s" repeatCount="indefinite"/></path>');
  }
  nodes.forEach(([x,y,color],i)=>{
    svg.push('<circle cx="'+x+'" cy="'+y+'" r="22" fill="url(#beacon)"/><circle cx="'+x+'" cy="'+y+'" r="4.1" fill="'+color+'"/>');
    if(animated)svg.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="none" stroke="'+color+'" stroke-width=".75"><animate attributeName="r" values="5;16;16" dur="5s" begin="-'+(i*.75)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0;0" dur="5s" begin="-'+(i*.75)+'s" repeatCount="indefinite"/></circle>');
  });
  fs.writeFileSync(path.join(out,animated?'pinned-work.svg':'pinned-work-still.svg'),svg.join('\n')+'\n</svg>\n');
}
