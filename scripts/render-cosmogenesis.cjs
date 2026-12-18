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
const base=268, startX=52, plotWidth=1016;
const maxCount=Math.max(1,...days.map(day=>day.count));
const xAt=index=>startX+index*plotWidth/364;
const heightAt=count=>Math.log1p(count)/Math.log1p(maxCount)*135;

function activity(animated){
  let chart='<defs><linearGradient id="rise" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#9de8fb" stop-opacity=".43"/><stop offset="1" stop-color="#475c98" stop-opacity=".03"/></linearGradient></defs>';
  chart+='<ellipse cx="839" cy="193" rx="298" ry="128" fill="url(#dust)" opacity=".66"/>';
  const weeks=Array.from({length:53},(_,week)=>{
    const start=week*7, slice=days.slice(start,start+7);
    return [xAt(start),base-heightAt(slice.reduce((sum,day)=>sum+day.count,0)/slice.length)*.83];
  });
  const line='M'+weeks.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join('L');
  chart+='<path d="'+line+'L1068,268H52Z" fill="url(#rise)"/>';
  chart+='<path d="'+line+'" fill="none" stroke="#779ed3" opacity=".54" stroke-width="1.25"/>';
  chart+='<path d="M52 268H1068" stroke="#39445c" stroke-width="1"/>';
  days.forEach(({date,count},index)=>{
    if(!count)return;
    const x=xAt(index), y=base-heightAt(count);
    const color=count>=10?'#ffd19e':count>=4?'#a6e5f4':'#7bafd9';
    chart+='<g><title>'+escape(date)+' · '+count+' contributions</title><path d="M'+x.toFixed(1)+' '+base+'V'+y.toFixed(1)+'" stroke="'+color+'" opacity=".61" stroke-width="'+(count>=10?1.7:1)+'"/>'+
      star(x,y,count>=10?2.75:1.5,color)+
      (animated&&count>=10?'<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="none" stroke="'+color+'" stroke-width=".8"><animate attributeName="r" values="3.5;10;10" dur="5.2s" begin="-'+(index%13*.37).toFixed(2)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0;0" dur="5.2s" begin="-'+(index%13*.37).toFixed(2)+'s" repeatCount="indefinite"/></circle>':'')+'</g>';
  });
  days.forEach(({date},index)=>{
    if(!date.endsWith('-01')||![1,4,7,10].includes(Number(date.slice(5,7)))||index<8||index>344)return;
    const label=new Intl.DateTimeFormat('en',{month:'short',timeZone:'UTC'}).format(new Date(date));
    const x=xAt(index);
    chart+='<path d="M'+x+' 269v7" stroke="#576580"/>'+text(x-11,302,label,15,'#a9b1c5','system-ui,sans-serif');
  });
  return chart+text(52,83,data.total,64,'#f1f5ff','system-ui,sans-serif')+
    text(53,111,'Public contributions',18,'#c3ccdf','system-ui,sans-serif')+
    text(1068-range.length*8.05,73,range,16,'#a4adbf','system-ui,sans-serif');
}
scene('activity-skyline','Public contribution activity',data.total+' contributions over 365 days, '+range,334,activity(true));
scene('activity-skyline-still','Public contribution activity',data.total+' contributions over 365 days, '+range,334,activity(false));

const bytes=Object.values(langs.bytes).reduce((a,b)=>a+b,0);
const named=Object.entries(langs.bytes).filter(([,size])=>size>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
const languageColors=['#8be0f0','#ffc491','#c8aff0','#9aced0','#91aaff'];
const remainder=bytes-named.reduce((sum,[,size])=>sum+size,0);
const spectrum=remainder>0?[...named,['Other',remainder]]:named;
let languageChart='<ellipse cx="756" cy="133" rx="408" ry="126" fill="url(#dust)" opacity=".73"/>';
languageChart+=text(52,73,'Languages I use',43,'#f2f4ff','system-ui,sans-serif')+
  text(54,104,'Share of code bytes in owned public repositories',17,'#aeb8ce','system-ui,sans-serif');
let cursor=52;
spectrum.forEach(([name,size],i)=>{
  const span=1016*size/bytes;
  const shade=languageColors[i]||'#53607c';
  languageChart+='<rect x="'+cursor.toFixed(2)+'" y="143" width="'+span.toFixed(2)+'" height="52" fill="'+shade+'"><title>'+escape(name)+' · '+(100*size/bytes).toFixed(1)+'%</title></rect>';
  cursor+=span;
});
if(bytes)languageChart+='<path d="M52 144H1068" stroke="#fff" stroke-opacity=".45"/><path d="M52 188H1068" stroke="#0a0d1b" stroke-opacity=".16" stroke-width="12"/>';
spectrum.forEach(([name,size],i)=>{
  const x=54+i%3*340, y=245+Math.floor(i/3)*62;
  const shade=languageColors[i]||'#8792aa';
  languageChart+=star(x+5,y-5,4,shade)+text(x+23,y,name,18,'#eef3ff','system-ui,sans-serif')+
    text(x+174,y,(100*size/bytes).toFixed(1)+'%',24,shade,'system-ui,sans-serif');
});
if(!spectrum.length)languageChart+=text(52,164,'No public language bytes available',19,'#a4adbf','system-ui,sans-serif');
scene('language-spectrum','Most-used languages',spectrum.map(([name,size])=>name+' '+(100*size/bytes).toFixed(1)+'%').join(', '),350,languageChart);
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
