const fs=require('node:fs');
const path=require('node:path');
const spaceLayer=require('./render-space-layer.cjs');
const out=path.join(__dirname,'..','creative','cosmogenesis');
const cx=791,cy=148;
for(const animated of [true,false]){
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 312" role="img" aria-label="Still creating, a star releasing an expanding burst of energy">',
    '<rect width="1120" height="312" fill="#030409"/>',spaceLayer(1120,312,{animated,quiet:true}),
    '<defs><radialGradient id="burst"><stop stop-color="#fffdf0"/><stop offset=".07" stop-color="#dfebff"/><stop offset=".19" stop-color="#839ef6" stop-opacity=".77"/><stop offset=".48" stop-color="#7057b9" stop-opacity=".34"/><stop offset=".75" stop-color="#c97659" stop-opacity=".15"/><stop offset="1" stop-color="#371f40" stop-opacity="0"/></radialGradient><linearGradient id="jet"><stop stop-color="#52417e" stop-opacity="0"/><stop offset=".39" stop-color="#9cb2f6" stop-opacity=".5"/><stop offset=".5" stop-color="#e6f2ff"/><stop offset=".61" stop-color="#a7b6ed" stop-opacity=".56"/><stop offset="1" stop-color="#be7762" stop-opacity="0"/></linearGradient></defs>',
    '<ellipse cx="'+cx+'" cy="'+cy+'" rx="210" ry="122" fill="url(#burst)" opacity=".72"/>',
    '<g transform="translate('+cx+' '+cy+') rotate(-25)">'];
  for(let i=0;i<34;i++){
    const offset=i-16.5, length=148+(i*41)%158;
    svg.push('<path d="M'+(-length)+' '+(offset*3.4)+' Q-90 '+(offset*2.5)+' 0 0 T'+length+' '+(-offset*3.4)+'" fill="none" stroke="url(#jet)" stroke-width="'+(.65+(i%5)*.25)+'" opacity="'+(.22+(i%6)*.075)+'"/>');
  }
  svg.push('</g>');
  for(let ring=0;ring<4;ring++){
    const rx=29+ring*28,ry=19+ring*15,tone=ring%2?'#efaf93':'#a8c2ff';
    svg.push('<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+tone+'" stroke-width="1.1" opacity=".21">'+
      (animated?'<animate attributeName="rx" values="6;'+(151+ring*11)+'" dur="6.6s" begin="-'+ring*1.24+'s" repeatCount="indefinite"/><animate attributeName="ry" values="4;'+(89+ring*5)+'" dur="6.6s" begin="-'+ring*1.24+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.56;0" keyTimes="0;.16;1" dur="6.6s" begin="-'+ring*1.24+'s" repeatCount="indefinite"/>':'')+'</ellipse>');
  }
  for(let i=0;i<92;i++){
    const angle=i*2.39996, distance=42+(i*37%160);
    const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance*.57;
    const color=i%5?'#ccd7ff':'#ffb581';
    svg.push('<circle cx="'+(cx+x*.68).toFixed(1)+'" cy="'+(cy+y*.68).toFixed(1)+'" r="'+(.38+i%7*.17)+'" fill="'+color+'" opacity=".65">'+
      (animated&&i%2===0?'<animateTransform attributeName="transform" type="translate" values="'+(-x*.68).toFixed(1)+' '+(-y*.68).toFixed(1)+';'+(x*.57).toFixed(1)+' '+(y*.57).toFixed(1)+'" dur="'+(3.9+i%5*.61)+'s" begin="-'+(i%13*.4)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.92;0" dur="'+(3.9+i%5*.61)+'s" begin="-'+(i%13*.4)+'s" repeatCount="indefinite"/>':'')+'</circle>');
  }
  svg.push('<circle cx="'+cx+'" cy="'+cy+'" r="43" fill="url(#burst)"/><circle cx="'+cx+'" cy="'+cy+'" r="6.7" fill="#fff8ec">'+(animated?'<animate attributeName="r" values="4;8;5;4" keyTimes="0;.12;.37;1" dur="6.6s" repeatCount="indefinite"/>':'')+'</circle>',
    '<text x="53" y="141" font-family="system-ui,sans-serif" font-size="43" font-weight="540" fill="#f4f1fb">STILL CREATING</text>',
    '<text x="55" y="180" font-family="system-ui,sans-serif" font-size="18" fill="#c4c7dc">Developer tools and interactive applications</text></svg>');
  fs.writeFileSync(path.join(out,animated?'stellar-finale.svg':'stellar-finale-still.svg'),svg.join('\n')+'\n');
}
