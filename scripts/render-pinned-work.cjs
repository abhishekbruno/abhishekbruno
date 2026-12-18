const fs=require('node:fs');
const path=require('node:path');
const spaceLayer=require('./render-space-layer.cjs');

const out=path.join(__dirname,'..','docs','cosmogenesis');
const projects=[
  {name:'Codex Bridge',x:152,y:153,color:'#edb483',glyph:'M-24 -11h48v24h-48z M-17 -5l6 5-6 5 M-7 5H6'},
  {name:'MetaHuman',x:302,y:105,color:'#e9b193',glyph:'M-13 -4c0-18 26-18 26 0 0 9-5 15-13 20-8-5-13-11-13-20z M-18 22q18-14 36 0 M-19 -7h38 M0 -22v37'},
  {name:'Antigravity Bridge',x:476,y:155,color:'#f2c29b',glyph:'M-26 0C-26-15 26-15 26 0S-26 15-26 0Z M0-22C15-22 15 22 0 22S-15-22 0-22Z M-3 0h6'},
  {name:'Colab Compute',x:659,y:96,color:'#cbbce6',glyph:'M-23 6h46v13h-46z M-17 6V0a7 7 0 0 1 10-6 10 10 0 0 1 19 3 7 7 0 0 1 9 9 M-16 13h5 M-7 13h4'},
  {name:'Bushido Chronicles',x:822,y:149,color:'#a9d2e9',glyph:'M-24-12q24 6 48 0 M-18-5h36 M-14-12v32 M14-12v32 M-20 20h10 M10 20h10'},
  {name:'Portfolio',x:995,y:104,color:'#a6dcf5',glyph:'M0-23l22 12v24L0 25l-22-12v-24z M-22-11L0 2l22-13 M0 2v23'}
];
const links=[[0,1],[1,2],[1,3],[2,3],[2,4],[3,5],[4,5]];

for(const animated of [true,false]){
  const svg=[
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 243" role="img" aria-label="Pinned work"><rect width="1120" height="243" fill="#04050a"/>',
    spaceLayer(1120,243,{animated,quiet:true}),
    '<defs><radialGradient id="observatory"><stop stop-color="#878cc0" stop-opacity=".34"/><stop offset=".44" stop-color="#4f496e" stop-opacity=".18"/><stop offset="1" stop-color="#18152b" stop-opacity="0"/></radialGradient></defs>',
    '<text x="49" y="56" fill="#f2eef8" font-family="system-ui,sans-serif" font-size="36">Pinned work</text>'
  ];
  links.forEach(([i,j])=>{
    const a=projects[i],b=projects[j];
    svg.push('<path d="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" stroke="#8190b7" stroke-width=".75" stroke-dasharray="2 8" opacity=".36"/>');
    if(animated){
      const duration=(4.8+(i+j)*.24).toFixed(2), delay=-i*.81-j*.24;
      svg.push('<circle r="1.8" fill="'+b.color+'" opacity="0"><animateMotion path="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" dur="'+duration+'s" begin="'+delay+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.86;.58;0" keyTimes="0;.2;.8;1" dur="'+duration+'s" begin="'+delay+'s" repeatCount="indefinite"/></circle>');
    }
  });
  projects.forEach(({name,x,y,color,glyph},i)=>{
    const labelY=y+53;
    const engraving=Array.from({length:24},(_,j)=>{
      const angle=j*Math.PI/12, edge=j%6===0?39:40.5;
      const x=Math.cos(angle),y=Math.sin(angle);
      return 'M'+(x*edge).toFixed(2)+' '+(y*edge).toFixed(2)+'L'+(x*43).toFixed(2)+' '+(y*43).toFixed(2);
    }).join(' ');
    const moon=animated?'<g><ellipse rx="44" ry="30" fill="none" stroke="'+color+'" stroke-width=".58" opacity=".25"/><circle cx="44" r="2.0" fill="'+color+'"><animateMotion path="M0 0a44 30 0 1 1-88 0a44 30 0 1 1 88 0" dur="'+(7.8+i*.53)+'s" begin="-'+(i*.61)+'s" repeatCount="indefinite"/></circle></g>':'';

    svg.push('<g transform="translate('+x+' '+y+')"><circle r="54" fill="url(#observatory)"/>'+
      '<circle r="36" fill="#080b15" fill-opacity=".82" stroke="'+color+'" opacity=".55"/>'+
      '<path d="'+engraving+'" stroke="'+color+'" opacity=".46" stroke-width=".65"/>'+moon+
      '<path d="'+glyph+'" fill="none" stroke="'+color+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'+
      (animated?'<circle r="36" fill="none" stroke="'+color+'" stroke-width=".8"><animate attributeName="r" values="36;47;47" dur="6s" begin="-'+(i*.8)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.41;0;0" keyTimes="0;.10;.52;1" dur="6s" begin="-'+(i*.8)+'s" repeatCount="indefinite"/></circle>':'')+
      '</g><text x="'+x+'" y="'+labelY+'" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="#e8e9f6">'+name+'</text>');
  });
  fs.writeFileSync(path.join(out,animated?'pinned-observatory.svg':'pinned-observatory-still.svg'),svg.join('\n')+'\n</svg>\n');
}
