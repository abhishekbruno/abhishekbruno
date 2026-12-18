const fs=require('node:fs');
const spaceLayer=require('./render-space-layer.cjs');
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
function scene(id,label,description,height,content,top=0){
  fs.writeFileSync(path.join(output,id+'.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 '+top+' 1120 '+(height-top)+'" role="img" aria-labelledby="title desc">'+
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
  let chart=spaceLayer(1120,334,{animated,quiet:true})+'<defs><linearGradient id="rise" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#9de8fb" stop-opacity=".43"/><stop offset="1" stop-color="#475c98" stop-opacity=".03"/></linearGradient></defs>';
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
    const intensity=count>=10?3:count>=4?2:1;
    const glow='<circle cx="'+x+'" cy="'+y+'" r="'+(5+intensity*2.7)+'" fill="url(#ion)"/>';
    let emissions='';
    if(animated){
      for(let i=0;i<intensity;i++){
        const duration=(2.8+i*.66).toFixed(2), delay=((index%19)*.17+i*.83).toFixed(2);
        emissions+='<circle cx="'+(x+(i-1)*1.6)+'" cy="'+y+'" r="'+(1+i*.20)+'" fill="'+color+'" opacity="0">'+
          '<animate attributeName="cy" values="'+y+';'+(y-18-intensity*6-i*5)+'" dur="'+duration+'s" begin="-'+delay+'s" repeatCount="indefinite"/>'+
          '<animate attributeName="opacity" values="0;.88;.52;0" keyTimes="0;.15;.65;1" dur="'+duration+'s" begin="-'+delay+'s" repeatCount="indefinite"/></circle>';
      }
      const duration=(3.9+(index%5)*.18).toFixed(2), delay=(index%13*.33).toFixed(2);
      emissions+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="none" stroke="'+color+'" stroke-width=".7">'+
        '<animate attributeName="r" values="3;'+(7+intensity*3)+';'+(7+intensity*3)+'" dur="'+duration+'s" begin="-'+delay+'s" repeatCount="indefinite"/>'+
        '<animate attributeName="opacity" values=".52;0;0" dur="'+duration+'s" begin="-'+delay+'s" repeatCount="indefinite"/></circle>';
    }
    chart+='<g><title>'+escape(date)+' · '+count+' contributions</title><path d="M'+x.toFixed(1)+' '+base+'V'+y.toFixed(1)+'" stroke="'+color+'" opacity=".61" stroke-width="'+(count>=10?1.7:1)+'"/>'+
      glow+star(x,y,count>=10?2.75:1.5,color)+emissions+'</g>';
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
scene('activity-radiance-encounters','Public contribution activity',data.total+' contributions over 365 days, '+range,334,activity(true));
scene('activity-radiance-still-encounters','Public contribution activity',data.total+' contributions over 365 days, '+range,334,activity(false));

const bytes=Object.values(langs.bytes).reduce((a,b)=>a+b,0);
const named=Object.entries(langs.bytes).filter(([,size])=>size>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
const languageColors=['#ffbf82','#e9ab91','#e5c1bc','#aecfeb','#86c6ed','#91a4c7'];
const remainder=bytes-named.reduce((sum,[,size])=>sum+size,0);
const spectrum=remainder>0?[...named,['Other',remainder]]:named;
const filamentX=u=>50+1020*u;
const filamentY=u=>228-63*u+23*Math.sin(u*11)-13*Math.sin(u*21);
function filamentPath(strand,phase=null){
  const steps=phase===null?56:36;
  const samples=Array.from({length:steps+1},(_,i)=>{
    const u=i/steps, spread=(strand-17.5)/17.5;
    const drift=Math.sin(u*17+spread*5)*spread*14;
    const knot=(u-.10)*Math.max(1,spectrum.length-1)/.80;
    const anchored=Math.min(1,Math.abs(knot-Math.round(knot))*5);
    const fold=phase===null?0:Math.sin(u*23-phase+spread*.8)*7*anchored*(.35+Math.abs(spread));
    return filamentX(u).toFixed(1)+','+(filamentY(u)+spread*(10+14*Math.sin(Math.PI*u))+drift+fold).toFixed(1);
  });
  return 'M'+samples.join('L');
}
function languageFilament(animated,artOnly){
  let art=spaceLayer(1120,328,{animated,quiet:true})+'<defs><linearGradient id="silk"><stop stop-color="#71412c" stop-opacity=".15"/><stop offset=".23" stop-color="#efa76b"/><stop offset=".53" stop-color="#f3c9ad"/><stop offset=".76" stop-color="#9bd5fa"/><stop offset="1" stop-color="#476a9d" stop-opacity=".24"/></linearGradient></defs>';
  art+='<ellipse cx="516" cy="211" rx="491" ry="104" fill="url(#dust)" opacity=".67"/>';
  art+='<defs><radialGradient id="galactic-band"><stop stop-color="#b4abc8" stop-opacity=".23"/><stop offset=".28" stop-color="#676cac" stop-opacity=".21"/><stop offset=".63" stop-color="#38385a" stop-opacity=".13"/><stop offset="1" stop-color="#160e20" stop-opacity="0"/></radialGradient></defs>';
  art+='<ellipse cx="580" cy="202" rx="565" ry="78" transform="rotate(-12 580 202)" fill="url(#galactic-band)"/>';
  art+='<ellipse cx="642" cy="183" rx="338" ry="38" transform="rotate(-12 642 183)" fill="url(#galactic-band)"/>';
  for(let i=0;i<310;i++){
    const x=(i*97.371)%1120;
    const entry=(Math.sin(i*41.23)*43758.5)%1, placement=(Math.sin(i*87.2)*18739.8)%1;
    const y=294-x*.175+Math.sin(x*.012)*9+Math.sign(entry)*Math.abs(entry)**2*(20+Math.abs(placement)*62);
    art+=star(x,y,.24+Math.abs(entry)*.52,i%5?'#a8bee9':'#e7bca8',.12+Math.abs(placement)*.34);
  }
  for(let i=0;i<145;i++){
    const x=(i*271.7)%1120,y=112+(i*47.23)%199;
    art+=star(x,y,.38+(i%8)*.08,i%7?'#a7c8e5':'#f7b68d',.12+(i%9)*.031);
  }
  for(let i=0;i<36;i++){
    const d=filamentPath(i), core=1-Math.abs(i-17.5)/18;
    art+='<path d="'+d+'" fill="none" stroke="url(#silk)" opacity="'+(.06+core*.21).toFixed(2)+'" stroke-width="'+(.45+core*.95).toFixed(2)+'"/>';
    if(animated&&i%5===0){
      art+='<path d="'+d+'" fill="none" stroke="url(#silk)" stroke-width="1.8" stroke-linecap="round" pathLength="100" stroke-dasharray="8 92" opacity=".55"><animate attributeName="stroke-dashoffset" from="8" to="-92" begin="-'+(i*.39).toFixed(2)+'s" dur="8s" repeatCount="indefinite"/></path>';
    }
  }
  for(let i=0;i<7;i++){
    const strand=3+i*5;
    const frames=Array.from({length:8},(_,frame)=>filamentPath(strand,frame*Math.PI/4));
    const motion=animated?'<animate attributeName="d" values="'+frames.concat(frames[0]).join(';')+'" dur="8.4s" begin="-'+(i*.32).toFixed(2)+'s" repeatCount="indefinite"/>':'';
    art+='<path d="'+frames[0]+'" fill="none" stroke="url(#silk)" stroke-width="1.13" opacity=".60">'+motion+'</path>';
  }
  spectrum.forEach(([name,size],i)=>{
    const u=.10+i*(.80/Math.max(1,spectrum.length-1)), x=filamentX(u), y=filamentY(u);
    const share=size/bytes, shade=languageColors[i], radius=2.7+7*Math.sqrt(share);
    const labelY=y+(i%2?-44:53);
    art+='<path d="M'+x+' '+y+'V'+(labelY+(i%2?9:-16))+'" stroke="'+shade+'" opacity=".38"/>'+
      star(x,y,radius*3.3,'url(#ion)')+star(x,y,radius,shade)+star(x,y,radius*.33,'#fff4df');
    if(animated)art+='<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="none" stroke="'+shade+'" stroke-width=".8"><animate attributeName="r" values="'+radius+';'+radius*2.6+';'+radius*2.6+'" dur="5.6s" begin="-'+(i*.79).toFixed(2)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".54;0;0" dur="5.6s" begin="-'+(i*.79).toFixed(2)+'s" repeatCount="indefinite"/></circle>';
    if(!artOnly){
      art+='<g text-anchor="middle">'+text(x,labelY,name,18,'#eff1fb','system-ui,sans-serif')+
        text(x,labelY+20,(share*100).toFixed(1)+'%',15,shade,'system-ui,sans-serif')+'</g>';
    }
  });
  if(!artOnly)art+=text(53,64,'Languages I use',41,'#f4f0f1','system-ui,sans-serif')+
    text(54,92,'Share of code bytes across owned public repositories',16,'#aeb8ce','system-ui,sans-serif');
  return art;
}
const languageDescription=spectrum.map(([name,size])=>name+' '+(100*size/bytes).toFixed(1)+'%').join(', ');
scene('language-filament-milky-way','Most-used languages',languageDescription,328,languageFilament(true,false));
scene('language-filament-still-milky-way','Most-used languages',languageDescription,328,languageFilament(false,false));
scene('language-current-milky-way','Language filament',languageDescription,322,languageFilament(true,true),93);
scene('language-current-still-milky-way','Language filament',languageDescription,322,languageFilament(false,true),93);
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
