const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
function file(...parts){return path.join(root,...parts);}
const {studio,isometry,city}=require('../creative/monolith/geometry.js');
const snapshot=JSON.parse(fs.readFileSync(file('data','contributions.json'),'utf8'));
studio[5].boxes=city(snapshot.days);
const width=1120,height=470;
if(!Array.isArray(snapshot.days)||snapshot.days.length!==365||
   !snapshot.days.every(day=>/^\d{4}-\d{2}-\d{2}$/.test(day.date)&&Number.isSafeInteger(day.count)&&day.count>=0)){
  throw new Error('Incomplete or invalid public contribution snapshot');
}
const cityOnly=process.argv.includes('--city-only');
const profile=JSON.parse(fs.readFileSync(file('data','profile.json'),'utf8'));
const languages=JSON.parse(fs.readFileSync(file('data','languages.json'),'utf8'));
const dest=file('assets','generated','monolith');
fs.mkdirSync(dest,{recursive:true});
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const backgrounds={dark:'#202124',light:'#d0cdc6'};
const descriptions=[
 'I build developer tools for Unreal Editor, MCP workflows, Python automation, and interactive web applications.',
 'Three documented engineering tracks: native editor integration, local session tooling, and interactive web. Career dates await verification.',
 'Six disciplines connected through documented software projects and tooling.',
 'The experimental Unreal Codex Bridge sends requests to the native Unreal MCP plugin over loopback HTTP/SSE. Its scripting layer checks editor and project identity before guarded operations.',
 'An equipment catalogue drawn from technologies used in the public repositories.',
 snapshot.days.reduce((total,day)=>total+day.count,0)+' public contributions · '+snapshot.days[0].date+' through '+snapshot.days.at(-1).date+' UTC · saved repository snapshot.',
 'Three conceptual installations represent a tool bridge, an engineering SDK, and a kinetic web portfolio.',
 'Current focus: developer tools and interactive applications.'
];
const names=['Monolith','Foundation','Blueprint','Machinery','Arsenal','Observatory','Constructs','Unfinished'];
const links={
 1:[['Unreal integration','unreal-codex-bridge'],['Desktop tooling','triad-desktop'],['Interactive web','portfolio']],
 2:[['Unreal SDK','unreal-game-dev-sdk'],['Unreal Codex Bridge','unreal-codex-bridge'],['Portfolio','portfolio']],
 3:[['Bridge architecture','unreal-codex-bridge/blob/main/docs/architecture.md'],['Cross-platform specification','unreal-codex-bridge/blob/main/docs/integration/CROSS_PLATFORM_ARCHITECTURE.md']],
 6:[['Unreal Codex Bridge','unreal-codex-bridge'],['Unreal Game Development SDK','unreal-game-dev-sdk'],['Portfolio','portfolio']],
 7:[['Contact via portfolio','portfolio']]
};
function lines(id='surface'){
  const texture='<defs><pattern id="'+id+'" width="17" height="11" patternUnits="userSpaceOnUse">'
    +'<path d="M0 2H17M2 6H13M5 9H17" stroke="#b6b4aa" stroke-opacity=".24" stroke-width=".35"/>'
    +'<path d="M2 1h2m6 6h1m-7 3h2m10-6h1" stroke="#0a0a0a" stroke-opacity=".45" stroke-width=".75"/></pattern></defs>';
  const horizontal=Array.from({length:15},(_,i)=>'<path d="M0 '+i*35+'H1120"/>').join('');
  const vertical=Array.from({length:23},(_,i)=>'<path d="M'+i*52+' 0V470"/>').join('');
  return texture+'<g stroke="#647179" stroke-opacity=".21" stroke-width=".65">'+horizontal+vertical+'</g>';
}
function stageArt(index,theme,frame=false){
  const stage=studio[index];
  const bg=backgrounds[theme];
  const accent=theme==='dark'?'#64d8ff':'#195c91';
  const ink=theme==='dark'?'#f2efe8':'#131313';
  return '<rect width="1120" height="470" fill="'+bg+'"/>'+lines('surface-'+index)
    +'<g>'+isometry(stage.boxes,{width,height,stage:index,theme}).replaceAll('#surface','#surface-'+index)+'</g>'
    +(frame?'<path d="M26 26H1094V444H26Z" fill="none" stroke="'+accent+'" opacity=".38"/>'
    +'<text x="43" y="76" fill="'+accent+'" font-family="monospace" font-size="19">STAGE '+String(index).padStart(2,'0')+'</text>'
    +'<text x="43" y="124" fill="'+ink+'" font-family="system-ui,sans-serif" font-weight="700" font-size="38">'+(index===0?'ABHISHEK BRUNO':stage.name)+'</text>'
    +'<text x="43" y="421" fill="'+ink+'" font-family="monospace" font-size="14">'+esc(stage.caption)+'</text>':'');
}
function wrap(contents,h=height){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+h+'" role="img" aria-label="Architect × Monolith structural study">'+contents+'</svg>\n';
}
function metricBand(theme){
  const total=snapshot.days.reduce((n,day)=>n+day.count,0);
  const ink=theme==='dark'?'#f2efe8':'#131313';
  const bands=Object.entries(languages.bytes).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const bytes=Object.values(languages.bytes).reduce((n,value)=>n+value,0);
  const bars=bands.map(([name,value],i)=>{
    const y=23+i*24;
    const share=bytes?value/bytes:0;
    return '<text x="525" y="'+y+'">'+esc(name)+'</text><rect x="660" y="'+(y-12)+'" width="'+
      (315*share).toFixed(1)+'" height="8" fill="'+(theme==='dark'?'#64d8ff':'#195c91')+
      '"/><text x="991" y="'+y+'">'+(100*share).toFixed(1)+'%</text>';
  }).join('');
  return '<g transform="translate(0 472)" font-family="monospace" font-size="18" fill="'+ink+
    '"><rect width="1120" height="117" fill="'+backgrounds[theme]+'"/>'+
    '<text x="43" y="29">'+total+' CONTRIBUTIONS</text><text x="43" y="55">'+
    profile.repositories+' PUBLIC REPOSITORIES  /  '+profile.stars+' STARS</text><text x="43" y="81">SNAPSHOT '+esc(profile.refreshed.slice(0,10))+' UTC</text>'+
    bars+'</g>';
}
for(const theme of ['dark','light']){
 studio.forEach((_,index)=>{
   if(cityOnly&&index!==5) return;
   const content=stageArt(index,theme,true)+(index===5?metricBand(theme):'');
   fs.writeFileSync(path.join(dest,'stage-'+index+'-'+theme+'.svg'),wrap(content,index===5?589:height));
 });
}
if(cityOnly) process.exit(0);
let template=fs.readFileSync(file('creative','monolith','exhibition-template.html'),'utf8');
const sections=studio.map((stage,i)=>{
 const linkList=(links[i]||[]).map(([label,path])=>'<li><a href="https://github.com/abhishekbruno/'+path+'">'+label+'</a></li>').join('');
 return '<section id="stage-'+i+'" class="chapter"><p class="kicker">'+String(i).padStart(2,'0')+' / '+stage.name+'</p>'
  +(i===0?'<h1>Abhishek Bruno</h1>':'<h2>'+names[i]+'</h2>')
  +'<p'+(i===5?' id="calendar-period"':'')+'>'+esc(descriptions[i])+'</p>'
  +((i===0||i===3)?'<div class="cinema"><picture><source media="(prefers-reduced-motion: reduce)" srcset="cinematic/'+(i===0?'opening-dark':'machinery')+'.webp"><img src="cinematic/'+(i===0?'opening-dark-motion':'machinery-motion')+'.webp" '+(i===0?'data-dark="cinematic/opening-dark-motion.webp" data-light="cinematic/opening-light-motion.webp" ':'loading="lazy" ')+'width="840" height="390" alt="'+(i===0?'Architectural light sweeps across the monolith':'Machinery cutaway marked with five assembly components')+'"></picture></div>':'')
  +'<svg class="drawing" viewBox="0 0 1120 '+height+'" tabindex="0" role="img" aria-label="3D massing study for '+names[i]+'">'+lines('surface-'+i)+'<g>'+isometry(stage.boxes,{width,height,stage:i}).replaceAll('#surface','#surface-'+i)+'</g></svg>'
  +(i===3?'<p class="scene-diagram">Codex client → Loopback HTTP/SSE → Unreal MCP plugin → Editor tools<br>Python lifecycle and identity checks guard editor operations.</p>':'')
  +(i===5?'<p class="scene-diagram">Empty plot · 0 contributions. Concrete · 1–3. Blueprint · 4–9. Vermilion · 10 or more. Focus the calendar and use left or right arrows to inspect dates.</p><label for="plot-day">Calendar day</label> <input type="range" id="plot-day" min="0" max="364" value="364"> <output id="plot-value" for="plot-day"></output>':'')
  +(i===6?'<p class="scene-diagram">Experimental Codex Bridge: native editor MCP and identity checks; Windows UE 5.8.4 verification is documented. Unreal SDK: Rust tooling, skills, and guarded Unreal adapters. Portfolio: React with interactive Three.js scenes.</p>':'')
  +(linkList?'<ul class="links">'+linkList+'</ul>':'')+'</section>';
}).join('\n');
const nav=names.map((name,i)=>'<a href="#stage-'+i+'">'+name+'</a>').join(' ');
template=template.replace('@@NAV@@',nav).replace('@@CHAPTERS@@',sections)
 .replace('@@GEOMETRY@@',fs.readFileSync(file('creative','monolith','geometry.js'),'utf8'))
 .replace('@@DAYS@@',JSON.stringify(snapshot.days)).replace('@@DRAWHEIGHT@@',String(height));
fs.mkdirSync(file('docs'),{recursive:true});
fs.writeFileSync(file('docs','index.html'),template.replaceAll('\r\n','\n'));
fs.writeFileSync(file('docs','.nojekyll'),'');
fs.mkdirSync(file('docs','cinematic'),{recursive:true});
for(const item of fs.readdirSync(file('assets','monolith-motion'))){
  if(item.endsWith('.webp')) fs.copyFileSync(file('assets','monolith-motion',item),file('docs','cinematic',item));
}
