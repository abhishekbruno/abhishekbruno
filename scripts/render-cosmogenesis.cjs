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
    '<path d="M0 .5H1120 M0 '+(height-.5)+'H1120" stroke="#171829" stroke-width="1"/></svg>\n');
}
function heading(index,name,sub){
  return text(52,44,index,15,'#6bdcff')+text(52,105,name,48,'#f1f3ff','system-ui,sans-serif')+
    (sub?text(53,141,sub,16,'#b8bacd'):'');
}
const range=days[0].date+' — '+days.at(-1).date+' UTC';
let chart=heading('05 / VERIFIED GITHUB ACTIVITY','THE COSMIC WEB',data.total+' public contributions   /   '+range);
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
chart+=text(52,316,'0 · 1–2 · 3–5 · 6–9 · 10+ CONTRIBUTIONS PER DAY',14,'#b8bacd')+
  text(52,345,profile.repositories+' PUBLIC REPOSITORIES   /   '+profile.stars+' STARS   /   DATA '+profile.refreshed.slice(0,10)+' UTC',14,'#d6d8e6')+
  text(52,371,named.map(([name,n])=>name+' '+(bytes?100*n/bytes:0).toFixed(1)+'%').join('  ·  ')+' OF OWNED PUBLIC REPOSITORY BYTES',14,'#b8bacd');
scene('contribution-universe','The Contribution Universe',data.total+' contributions over 365 days, '+range,391,chart);
if(process.argv.includes('--data-only'))process.exit(0);

let seed=302019;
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
const nodes=[[676,111],[766,68],[844,123],[952,92],[1019,167],[851,195],[730,190]];
const constellation=nodes.reduce((out,[x,y],i)=>out+star(x,y,13,'url(#ion)')+star(x,y,i%2?3.2:2.7,'#85dcff'),'<path d="M676 111L766 68L844 123L952 92L1019 167L851 195L730 190Z M766 68L851 195L844 123L730 190" fill="none" stroke="#64a1bd" stroke-opacity=".57"/>');
scene('matter','Matter and Constellation','Three project clusters and a constellation representing the verified tool stack.',244,
  heading('02–03 / MATTER → CONSTELLATION','ENGINEERING SYSTEMS','Python · MCP · Unreal Engine · SQLite · React · Three.js')+
  cloud(740,144,144,.56,135)+cloud(877,99,133,.52,123)+cloud(997,161,124,.55,105)+constellation);
const names=['CODEX CLIENT','LOOPBACK HTTP / SSE','NATIVE MCP ROUTER','EDITOR TOOLSETS'];
let diagram=heading('04 / GRAVITY','UNREAL CODEX BRIDGE','Experimental · Windows verification documented on Unreal Engine 5.8.4');
diagram+='<path d="M134 233H1000" stroke="#6595ae" stroke-opacity=".64"/>';
names.forEach((name,i)=>{
  const x=145+i*274;
  diagram+='<ellipse rx="37" ry="11" cx="'+x+'" cy="233" fill="none" stroke="#75d1ed" stroke-opacity=".62" transform="rotate(-22 '+x+' 233)"/>'+
    cloud(x,233,57,.5,68)+star(x,233,6,i===2?'#ffbb74':'#d8ecff')+text(x-64,288,name,14,'#d9eaff');
});
diagram+=text(54,327,'PROJECT AND EDITOR IDENTITY CHECKS GUARD EDITOR MUTATIONS',14,'#a5abc6');
scene('gravity','Unreal Codex Bridge architecture','Codex client, loopback HTTP and SSE, native Unreal MCP router, and editor toolsets.',347,diagram);
scene('horizon','The Multiverse and the Event Horizon','Conceptual project worlds recede into a distant stellar horizon.',277,
  heading('06–07 / MULTIVERSE → EVENT HORIZON','STILL CREATING','Unreal SDK · local desktop tooling · interactive applications')+
  cloud(806,162,154,.32,170)+cloud(1015,104,103,.47,121)+
  '<path d="M421 220Q813 111 1117 211" fill="none" stroke="#627ca6" stroke-opacity=".55"/><path d="M421 228Q813 117 1117 219" fill="none" stroke="#6bdcff" stroke-opacity=".36"/>');
