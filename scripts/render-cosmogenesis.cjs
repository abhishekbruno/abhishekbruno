const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'assets','generated','cosmogenesis');
fs.mkdirSync(output,{recursive:true});
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name+'.json'),'utf8'));
const data=read('contributions');
const profile=read('profile');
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
let chart=heading('THE COSMIC WEB',data.total+' public contributions   /   '+range);
const colors=['#45445d','#818bb3','#65cbe8','#d5f1ff','#ffbb74'];
days.forEach(({date,count},index)=>{
  const x=54+Math.floor(index/7)*19.45,y=181+index%7*16.1;
  const band=[1,3,6,10].filter(n=>count>=n).length;
  const radius=[1.46,2.6,3.15,3.9,4.6][band];
  chart+='<g><title>'+escape(date)+' · '+count+' contributions</title>'+
    (band>2?star(x,y,9,'url(#ion)'):'')+star(x,y,radius,colors[band])+'</g>';
});
const bytes=Object.values(langs.bytes).reduce((a,b)=>a+b,0);
const named=Object.entries(langs.bytes).sort((a,b)=>b[1]-a[1]).slice(0,4);
chart+=text(52,316,'Contributions per day: 0 · 1–2 · 3–5 · 6–9 · 10+',15,'#b8bacd','system-ui,sans-serif')+
  text(52,345,profile.repositories+' public repositories · '+profile.stars+' stars · Updated '+profile.refreshed.slice(0,10)+' UTC',15,'#d6d8e6','system-ui,sans-serif')+
  text(52,371,named.map(([name,n])=>name+' '+(bytes?100*n/bytes:0).toFixed(1)+'%').join('  ·  ')+' of owned public repository bytes',15,'#b8bacd','system-ui,sans-serif');
scene('contribution-universe','The Contribution Universe',data.total+' contributions over 365 days, '+range,391,chart);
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
function workTrack(x,name,detail,project,icon,tone){
  return '<g transform="translate('+x+' 28)" color="'+tone+'">' +
    '<ellipse cx="0" cy="91" rx="122" ry="83" fill="url(#ion)" opacity=".24"/>'+
    '<path d="M-117 104Q0 55 117 104 M-115 113Q0 64 115 113" fill="none" stroke="currentColor" stroke-opacity=".23"/>'+
    '<g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round">'+icon+'</g>'+
    '<path d="M0 166V206" stroke="currentColor" stroke-opacity=".47"/><circle cy="207" r="4" fill="currentColor"/>'+
    '<text y="253" text-anchor="middle" fill="#f1f3ff" font-family="system-ui,sans-serif" font-size="31" font-weight="600">'+escape(name)+'</text>'+
    '<text y="288" text-anchor="middle" fill="#b8bacd" font-family="system-ui,sans-serif" font-size="21">'+escape(detail)+'</text>'+
    '<text y="327" text-anchor="middle" fill="currentColor" font-family="system-ui,sans-serif" font-size="23">'+escape(project)+'</text>'+
    '</g>';
}
const editor='<path d="M0 27L67 63V132L0 165L-67 132V63Z M0 27V94 M-67 63L0 94L67 63 M0 94V165"/>'+
  '<path d="M0 44L47 70V119L0 143L-47 119V70Z M-47 70L0 95L47 70 M0 95V143" stroke-opacity=".42"/>'+
  '<path d="M-100 101H-67 M67 101H100 M0 15V27" stroke-opacity=".54"/>';
const desktop='<path d="M-71 48H42V117H-71Z M-57 34H57V101 M-43 21H70V87 M-71 66H42"/>'+
  '<path d="M-56 56h6m7 0h6m7 0h6 M-55 79H26 M-55 91H11 M-55 103H23" stroke-opacity=".58"/>'+
  '<path d="M-27 117V143H6 M-47 143H24" stroke-opacity=".68"/>';
const web='<path d="M1 23L74 77L52 144H-53L-75 77Z M1 23V94 M-75 77L1 94L74 77 M-53 144L1 94L52 144 M1 23L-53 144L74 77 M-75 77L52 144" />'+
  '<circle cx="1" cy="94" r="6" fill="currentColor"/>';
scene('what-i-build','What I build',
  'Unreal Editor tools use Python and MCP in Unreal Codex Bridge. Desktop apps use PySide6 and SQLite in TRIAD. Interactive web uses React and Three.js in the portfolio.',
  380,'<path d="M177 235H943" fill="none" stroke="#68738b" stroke-opacity=".35"/>'+
    workTrack(178,'Unreal Editor tools','Python · MCP','Unreal Codex Bridge',editor,'#82d9ef')+
    workTrack(560,'Desktop apps','PySide6 · SQLite','TRIAD',desktop,'#a6a8ec')+
    workTrack(942,'Interactive web','React · Three.js','Portfolio',web,'#e7b88f'));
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
