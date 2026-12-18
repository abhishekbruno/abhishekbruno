const box = (x,y,z,w,h,d,m=0) => ({x,y,z,w,h,d,m});
const studio = [
  {name:'THE MONOLITH',caption:'Developer tools for Unreal Editor, MCP, and the web.',boxes:[
    box(0,-.7,0,12,.45,9,2),box(1,2.5,0,3,6,2,0),box(-.64,2.6,.15,.24,5.9,2.2,1),
    box(1,-.1,0,4,.85,3,1),box(1,5.53,-.96,3.05,.12,.12,3),
    ...Array.from({length:8},(_,i)=>box(-.26+i*.38,2.5,1.015,.015,5.8,.028,1)),
    box(3.8,-.41,0,.04,.02,7,3),box(0,-.4,3.5,9,.02,.045,3)
  ]},
  {name:'THE FOUNDATION',caption:'Editor integration, local tooling, interactive web.',boxes:[
    box(0,-.5,0,10,.5,7,2),box(0,.05,0,8,.45,5.9,1),box(-.45,.55,0,6.6,.55,4.8,0),
    box(-1,1.15,0,5.6,.55,3.6,2),box(-1.5,1.75,0,4.3,.55,2.8,1),
    box(-2,2.35,0,3,.6,2.2,0),box(.9,2.05,0,.06,4,.06,3)
  ]},
  {name:'THE BLUEPRINT',caption:'Software, AI integration, MCP, Unreal Engine, automation, and interactive applications.',boxes:[
    box(0,-.5,0,10,.3,7,2),box(-2.5,1.8,0,2,4,2,1),box(0,1,0,2,2.4,2,2),
    box(2.5,2.5,0,2,5.4,2,0),box(0,-.26,0,8,.025,.04,3),box(0,-.25,2,8,.025,.04,3)
  ]},
  {name:'THE MACHINERY',caption:'Codex → loopback MCP → native editor tools. Session validation guards editor operations.',boxes:[
    box(0,-.5,0,9,.45,6,2),box(0,.2,0,4.6,.65,3.3,0),box(0,.95,0,4.1,.38,2.8,1),
    box(0,1.65,0,3.5,.52,2.3,2),box(0,2.4,0,2.9,.38,1.8,3),box(0,3.1,0,2.3,.45,1.5,0),
    ...[-1,1].map(k=>box(k*2.7,.7,0,.16,2.5,.16,1))
  ]},
  {name:'THE ARSENAL',caption:'Python, Rust, React, SQLite, Unreal Engine, and MCP.',boxes:[
    box(0,-.5,0,11,.4,6,2),...[-3,0,3].flatMap((x,i)=>[
      box(x,-.03,0,2.4,.6,2.6,1),box(x,.9,0,1.7,1.3,1.4,i%2),box(x,1.78,0,.7,.5,.7,3)])
  ]},
  {name:'THE OBSERVATORY',caption:'Contribution City. One site per day in chronological order.',boxes:[]},
  {name:'THE CONSTRUCTS',caption:'Unreal Codex Bridge, Unreal Game Development SDK, and the interactive portfolio.',boxes:[
    box(0,-.5,0,12,.4,7,2),box(-3.3,1.2,0,.5,3.3,2.3,0),box(-1.8,1.2,0,.5,3.3,2.3,0),
    box(-2.55,2.9,0,2,.5,2.3,1),box(.3,.1,0,1.7,.6,2,1),box(.3,.7,0,1.1,.65,1.6,2),
    box(.3,1.2,0,.7,.5,1.1,0),box(3.25,1.23,0,1.45,2.5,1.45,0),box(3.25,2.45,0,1.55,.12,1.5,3)
  ]},
  {name:'THE UNFINISHED',caption:'Still building.',boxes:[
    box(0,-.5,0,12,.4,8,2),...[-3,0,3].flatMap((x,i)=>[
      box(x,1.3+i*.6,-1,.55,3.2+i*1.2,.55,i===2?3:0),box(x,1.3+i*.6,1.5,.55,3.2+i*1.2,.55,i===2?3:0),
      box(x,2.9+i*1.2,.25,.5,.24,3, i===2?3:1)])
  ]}
];
const faces = [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
const normals = [[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0]];
const materials = {
  dark:[['#202329','#323840','#565e66'],['#34383c','#464b50','#777c7e'],['#232426','#313336','#44474a'],['#246477','#338da9','#64d8ff'],['#722e26','#ad4a3c','#e34234']],
  light:[['#252a2f','#41474c','#626970'],['#5f6265','#858886','#a7aaa7'],['#85817b','#a19d93','#c5c0b6'],['#164b70','#206790','#477fa1'],['#782923','#a84234','#b83228']]
};
function isometry(boxes,{width=1120,height=500,yaw=.67,progress=1,stage=0,theme='dark'}={}){
  const scale=Math.min(width*.066,height*(stage===0?.084:stage===3?.087:.105));
  const elevation=.47, cs=Math.cos(yaw), sn=Math.sin(yaw), ce=Math.cos(elevation), se=Math.sin(elevation);
  const rotate=(x,y,z)=>[x*cs-z*sn,y,x*sn+z*cs];
  const project=(x,y,z)=>{
    const [a,b,c]=rotate(x,y,z);
    const depth=b*se+c*ce;
    const perspective=17/(17-depth);
    return [width*(stage===0?.68:.54)+a*scale*perspective,height*(stage===0?.64:.62)-(b*ce-c*se)*scale*perspective,depth];
  };
  const planes=[];
  boxes.forEach((item,i)=>{
    const ratio=stage===5 ? Math.max(.015,Math.min(1,progress*1.6-i/boxes.length*.6)) : 1;
    const lift=stage===1 && i>0 ? i*.18*progress : stage===3 && i>0 && i<6 ? (i-1)*.49*progress : 0;
    const spread=stage===4 ? (1-progress)*item.x*.6 : 0;
    const {x,y,z,w,h,d,m}=item;
    const low=y-h/2+lift, high=low+h*ratio;
    const points=[[-1,low,-1],[1,low,-1],[1,high,-1],[-1,high,-1],[-1,low,1],[1,low,1],[1,high,1],[-1,high,1]]
      .map(([a,b,c])=>project(x+a*w/2+spread,b,z+c*d/2));
    faces.forEach((indices,j)=>{
      const normal=rotate(...normals[j]);
      if(normal[1]*se+normal[2]*ce<=0) return;
      const face=indices.map(k=>points[k]);
      planes.push({coords:face.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' '),
        z:face.reduce((n,p)=>n+p[2],0)/4, fill:materials[theme][m][j===5?2:j===1?1:0],
        material:m, wire:(stage===2&&(progress<.31||i===2))||(stage===7&&m===3)});
    });
  });
  return planes.sort((a,b)=>a.z-b.z).map(p=>'<polygon points="'+p.coords+'" fill="'+(p.wire?'none':p.fill)+'" stroke="'+(p.wire?(theme==='dark'?'#64d8ff':'#195c91'):(theme==='dark'?'#768590':'#414747'))+'" stroke-width="'+(p.wire?1.1:.45)+'"/>'
    +(!p.wire && stage!==5?'<polygon points="'+p.coords+'" fill="url(#surface)" opacity="'+(p.material===0?.42:.19)+'"/>':'')
  ).join('');
}
function city(days){
  return days.map(({count},i)=>{
    const h=count? .24+Math.sqrt(count)*.36 : .035;
    return box((Math.floor(i/7)-26)*.195,h/2-.39,(i%7-3)*.48,.15,h,.36,count>=10?4:count>=4?3:count?1:2);
  });
}
if(typeof module!=='undefined') module.exports={studio,isometry,city};
