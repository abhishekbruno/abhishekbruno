const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'assets','generated','cosmogenesis');
fs.mkdirSync(output,{recursive:true});
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name+'.json'),'utf8'));
const data=read('contributions');
const langs=read('languages');
const days=data.days;
if(!Array.isArray(days)||days.length!==365||!days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&Number.isSafeInteger(d.count)&&d.count>=0)){
  throw new Error('Invalid public contribution snapshot');
}
const width=1120;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function text(x,y,s,size=19,fill='#f1f3ff',family='monospace'){
  return '<text x="'+x+'" y="'+y+'" font-family="'+family+'" font-size="'+size+'" fill="'+fill+'">'+escape(s)+'</text>';
}
function star(x,y,r,fill='#a6c8ff',opacity=1){
  return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(2)+'" fill="'+fill+'" opacity="'+opacity.toFixed(2)+'"/>';
}
function scene(id,label,description,height,content){
  fs.writeFileSync(path.join(output,id+'.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 '+height+'" role="img" aria-labelledby="title desc">'+
    '<title id="title">'+escape(label)+'</title><desc id="desc">'+escape(description)+'</desc>'+
    '<defs><radialGradient id="dust"><stop stop-color="#29306d" stop-opacity=".48"/><stop offset="1" stop-color="#05050a" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="ion"><stop stop-color="#84e1ff" stop-opacity=".57"/><stop offset=".25" stop-color="#425a9e" stop-opacity=".24"/><stop offset="1" stop-color="#05050a" stop-opacity="0"/></radialGradient></defs>'+
    '<rect width="1120" height="'+height+'" fill="#030306"/>'+content+
    '</svg>\n');
}
function heading(name,sub){
  return text(52,90,name,48,'#f1f3ff','system-ui,sans-serif')+
    (sub?text(53,130,sub,17,'#bec0d0','system-ui,sans-serif'):'');
}
const range=days[0].date+' — '+days.at(-1).date+' UTC';
const colors=['#343b55','#7e93b8','#82d2e9','#def6ff','#ffc790'];
const coordinates=index=>{
  const column=Math.floor(index/7), row=index%7;
  return [54+column*19.45,136+row*19+Math.sin(column*.17)*21];
};
function activity(animated){
  let chart='<ellipse cx="698" cy="171" rx="435" ry="141" fill="url(#dust)" opacity=".48"/>';
  const active=days.flatMap((day,i)=>day.count>0?[i]:[]);
  for(let i=1;i<active.length;i++){
    const prev=active[i-1], next=active[i];
    if(next-prev>8)continue;
    const [x,y]=coordinates(prev), [nx,ny]=coordinates(next);
    chart+='<path d="M'+x+' '+y+' Q'+((x+nx)/2)+' '+(Math.min(y,ny)-8)+' '+nx+' '+ny+'" fill="none" stroke="#86b2d8" stroke-width=".7" opacity=".28"/>';
  }
  days.forEach(({date,count},index)=>{
    const [x,y]=coordinates(index);
    const band=[1,3,6,10].filter(n=>count>=n).length;
    const radius=[.85,1.85,2.55,3.3,4.3][band];
    chart+='<g><title>'+escape(date)+' · '+count+' contributions</title>'+
      (band>=3?star(x,y,13,'url(#ion)'):'')+star(x,y,radius,colors[band])+
      (animated&&band>=3?'<circle cx="'+x+'" cy="'+y+'" r="5" fill="none" stroke="'+colors[band]+'" stroke-width=".8"><animate attributeName="r" values="5;13;13" dur="5.7s" begin="-'+(index%17*.31).toFixed(2)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0;0" dur="5.7s" begin="-'+(index%17*.31).toFixed(2)+'s" repeatCount="indefinite"/></circle>':'')+'</g>';
  });
  return chart+text(52,54,data.total+' public contributions',27,'#e8f0ff','system-ui,sans-serif')+
    text(52,80,range,15,'#a4adbf','system-ui,sans-serif')+
    text(52,308,'One star per day · brighter stars mark more activity',15,'#a4adbf','system-ui,sans-serif');
}
scene('activity-stars','Public contribution activity',data.total+' contributions over 365 days, '+range,335,activity(true));
scene('activity-stars-still','Public contribution activity',data.total+' contributions over 365 days, '+range,335,activity(false));

const bytes=Object.values(langs.bytes).reduce((a,b)=>a+b,0);
const named=Object.entries(langs.bytes).filter(([,size])=>size>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
const languageColors=['#7dddf2','#ffc88e','#cbaef7','#91c4ac','#a1bafb'];
let languageChart=heading('Languages I use','Share of code bytes across owned public repositories');
languageChart+='<ellipse cx="810" cy="175" rx="270" ry="155" fill="url(#dust)"/>';
named.forEach(([name,size],index)=>{
  const share=100*size/bytes, y=178+index*38, radius=42+index*20, color=languageColors[index];
  const fraction=share/100;
  languageChart+=text(53,y,name,19,'#edf3ff','system-ui,sans-serif')+
    '<path d="M245 '+(y-6)+'H443" stroke="#242a3c" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M245 '+(y-6)+'h'+(198*fraction).toFixed(2)+'" stroke="'+color+'" stroke-width="3" stroke-linecap="round"/>'+
    text(466,y,share.toFixed(1)+'%',17,color,'system-ui,sans-serif')+
    '<g transform="translate(813 215) rotate(-22)"><ellipse rx="'+(radius*1.65)+'" ry="'+(radius*.73)+'" fill="none" stroke="'+color+'" opacity=".2"/>'+
    '<ellipse rx="'+(radius*1.65)+'" ry="'+(radius*.73)+'" pathLength="100" stroke-dasharray="'+share.toFixed(2)+' 100" fill="none" stroke="'+color+'" stroke-width="2.6" stroke-linecap="round"/></g>';
});
if(!named.length)languageChart+=text(53,178,'No public language bytes available',19,'#a4adbf','system-ui,sans-serif');
scene('language-orbits','Most-used languages',named.map(([name,size])=>name+' '+(100*size/bytes).toFixed(1)+'%').join(', '),390,languageChart);
if(process.argv.includes('--data-only'))process.exit(0);

// Fixed seed keeps the existing Gravity and Event Horizon plates reproducible.
let seed=318648684;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function cloud(cx,cy,radius,spread,amount){
  let svg='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+radius*.92+'" ry="'+radius*.43+'" fill="url(#dust)"/>';
  for(let i=0;i<amount;i++){
    const angle=random()*Math.PI*2, reach=Math.pow(random(),1.8)*radius;
    const x=cx+Math.cos(angle)*reach,y=cy+Math.sin(angle)*reach*spread;
    svg+=star(x,y,.38+random()*1.08,random()>.94?'#ffbb74':'#a7caff',.12+random()*.69);
  }
  return svg;
}
const names=['CODEX CLIENT','LOOPBACK HTTP / SSE','NATIVE MCP ROUTER','EDITOR TOOLSETS'];
let diagram=heading('UNREAL CODEX BRIDGE','Experimental · Windows verification documented on Unreal Engine 5.8.4');
diagram+='<path d="M134 233H1000" stroke="#6595ae" stroke-opacity=".64"/>';
names.forEach((name,i)=>{
  const x=145+i*274;
  diagram+='<ellipse rx="37" ry="11" cx="'+x+'" cy="233" fill="none" stroke="#75d1ed" stroke-opacity=".62" transform="rotate(-22 '+x+' 233)"/>'+
    cloud(x,233,57,.5,68)+star(x,233,6,i===2?'#ffbb74':'#d8ecff')+text(x-64,288,name,14,'#d9eaff');
});
diagram+=text(54,327,'PROJECT AND EDITOR IDENTITY CHECKS GUARD EDITOR MUTATIONS',14,'#a5abc6');
scene('gravity','Unreal Codex Bridge architecture','Codex client, loopback HTTP and SSE, native Unreal MCP router, and editor toolsets.',347,diagram);
scene('horizon','The Multiverse and the Event Horizon','Conceptual project worlds recede into a distant stellar horizon.',277,
  heading('STILL CREATING','Unreal SDK · local desktop tooling · interactive applications')+
  cloud(806,162,154,.32,170)+cloud(1015,104,103,.47,121)+
  '<path d="M421 220Q813 111 1117 211" fill="none" stroke="#627ca6" stroke-opacity=".55"/><path d="M421 228Q813 117 1117 219" fill="none" stroke="#6bdcff" stroke-opacity=".36"/>');
