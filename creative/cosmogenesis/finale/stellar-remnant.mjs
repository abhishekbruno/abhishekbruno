import React from 'react';

const h=React.createElement;
const TAU=Math.PI*2;
const seed=n=>{const v=Math.sin(n*73.619+1.3)*43758.5453;return v-Math.floor(v);};
const palette=['#b3cdfd','#778cde','#d6d6f7','#dea596','#f5be8a'];
const stars=Array.from({length:116},(_,i)=>[seed(i+1)*1120,seed(i+210)*350,.23+seed(i+92)*.99]);
const debris=Array.from({length:116},(_,i)=>{
  const theta=seed(i+70)*TAU;
  const distance=18+seed(i+712)**.61*183;
  return [Math.cos(theta)*distance,Math.sin(theta)*distance*.64,seed(i+96),i%5];
});
const extent=[1.02,.84,.69,.55];

function shockPath(radius,phase){
  const coordinates=Array.from({length:87},(_,i)=>{
    const angle=i/86*TAU, irregular=1+.095*Math.sin(angle*5+phase)+.044*Math.cos(angle*11-phase);
    return [(Math.cos(angle)*radius*irregular).toFixed(1),(Math.sin(angle)*radius*.62*irregular).toFixed(1)];
  });
  return 'M'+coordinates.map(point=>point.join(',')).join('L')+'Z';
}
function animate(name,values,duration,delay=0,keyTimes){
  return h('animate',{key:name,attributeName:name,values,dur:duration+'s',begin:delay+'s',repeatCount:'indefinite',keyTimes});
}
function gradient(id,stops,attributes={}){
  return h('radialGradient',{id,...attributes},stops.map(([offset,stopColor,stopOpacity])=>h('stop',{key:offset,offset,stopColor,stopOpacity})));
}

function ejectaCloud(id,fill){
  const clouds=Array.from({length:76},(_,i)=>{
    const angle=seed(i+907)*TAU;
    const distance=24+seed(i+123)**.61*171;
    const theta=angle+.14*Math.sin(angle*3);
    const heat=seed(i+521);
    const r=8+seed(i+414)**1.46*45;
    const x=Math.cos(theta)*distance,y=Math.sin(theta)*distance*.60;
    const color=distance>128?(heat>.46?'ash':'copper'):(heat>.41?'plasma':'copper');
    return h('ellipse',{key:i,cx:x,cy:y,rx:r*1.34,ry:r*.71,
      transform:'rotate('+(angle*180/Math.PI+16)+' '+x+' '+y+')',
      fill:fill(color),opacity:.21+heat*.48});
  });
  const rims=Array.from({length:35},(_,i)=>{
    const angle=seed(i+992)*TAU;
    const reach=56+seed(i+407)*143;
    const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach*.58;
    const curl=(seed(i+514)-.5)*39;
    const d='M'+(x*.32).toFixed(1)+' '+(y*.28).toFixed(1)+
      ' Q'+(x*.60-y*.16+curl).toFixed(1)+' '+(y*.68+x*.13).toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1);
    return h('path',{key:i,d,fill:'none',stroke:fill(i%3?'ember':'ion'),strokeWidth:1.1+seed(i+81)*3.05,opacity:.12+seed(i+19)*.35});
  });
  return h('g',{filter:'url(#'+id('ripples')+')'},...clouds,...rims);
}

function polarJet(sign,fill,animated){
  const strands=Array.from({length:13},(_,index)=>{
    const fan=index-6;
    const end=127+seed(index+209)*43;
    const width=.75+seed(index+403)*1.25;
    const line='M0 0 C'+(fan*.48).toFixed(2)+' '+(-end*.23).toFixed(2)+' '+(fan*2.65).toFixed(2)+' '+(-end*.57).toFixed(2)+' '+(fan*4.2).toFixed(2)+' '+(-end).toFixed(2);
    return h('path',{key:index,d:line,fill:'none',stroke:fill(index%4?'polar':'polar-warm'),strokeWidth:width,opacity:.30+seed(index+91)*.34},
      animated?animate('opacity','.25;.66;.38;.25',3.8,-index*.186,'0;.22;.61;1'):null);
  });
  const knots=Array.from({length:13},(_,i)=>{
    const fan=(i%7)-3, end=112+seed(i+204)*61;
    const dx=(fan*4.1).toFixed(1),duration=2.6+seed(i+432)*2.1,delay=-i*.34;
    const path='M0-6 Q'+(fan*1.4).toFixed(1)+' '+(-end*.47).toFixed(1)+' '+dx+' '+(-end).toFixed(1);
    return h('circle',{key:'knot'+i,cx:animated?0:fan*2.2,cy:animated?0:-22-i*9.1,r:.5+seed(i+70)*1.2,fill:i%4?'#d9ecff':'#ffe2b9',opacity:animated?0:.72},
      animated?h('animateMotion',{path,dur:duration+'s',begin:delay+'s',repeatCount:'indefinite'}):null,
      animated?animate('opacity','0;.95;.66;0',duration,delay,'0;.13;.64;1'):null);
  });
  return h('g',{key:sign,transform:'scale(1 '+sign+')','aria-hidden':true},
    h('path',{d:'M-4 0C-4-59-12-119-28-162Q0-173 27-162C12-119 4-59 4 0Z',fill:fill('polar'),opacity:.19}),
    h('path',{d:'M-1 0C-1-54-4-108-8-155Q0-167 8-156C5-108 2-54 1 0Z',fill:fill('polar'),opacity:.42}),
    ...strands,...knots,
    h('path',{d:'M0-3Q-1-69 0-154',fill:'none',stroke:fill('polar'),strokeWidth:2.2,opacity:.8},
      animated?animate('opacity','.61;.98;.72;.61',3.8,0,'0;.21;.63;1'):null));
}

export function StellarRemnant({prefix='remnant',animated=true,cover=false}){
  const id=name=>prefix+'-'+name;
  const fill=name=>'url(#'+id(name)+')';
  const dust=debris.map(([x,y,opacity,color],i)=>{
    const duration=5.1+i%9*.44,delay=-(i%23)*.3;
    return h('circle',{key:i,cx:x*.78,cy:y*.78,r:.45+opacity*1.1,fill:palette[color],opacity:.16+opacity*.61},
      animated&&i%2===0?h('animateTransform',{attributeName:'transform',type:'translate',
        values:[[-x*.63,-y*.63],[x*.17,y*.17],[x*.51,y*.51]].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(';'),
        keyTimes:'0;.62;1',dur:duration+'s',begin:delay+'s',repeatCount:'indefinite'}):null,
      animated&&i%2===0?animate('opacity','0;.82;.49;0',duration,delay,'0;.18;.68;1'):null);
  });
  const filaments=Array.from({length:38},(_,i)=>{
    const theta=i*2.399963, scale=47+seed(i+581)*137;
    const x=Math.cos(theta)*scale,y=Math.sin(theta)*scale*.60;
    return h('path',{key:i,d:'M'+(x*.18).toFixed(1)+' '+(y*.17).toFixed(1)+' Q'+(x*.55-y*.22).toFixed(1)+' '+(y*.62+x*.13).toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1),fill:'none',
      stroke:fill(i%3?'ion':'ember'),strokeWidth:.6+seed(i+41)*1.2,opacity:.13+seed(i+141)*.27});
  });
  const background=h('g',{'aria-hidden':true},
    h('ellipse',{cx:321,cy:91,rx:86,ry:18,transform:'rotate(-24 321 91)',fill:fill('blue'),opacity:.64}),
    h('ellipse',{cx:1019,cy:282,rx:74,ry:15,transform:'rotate(17 1019 282)',fill:fill('blue'),opacity:.64}),
    ...stars.map(([x,y,r],i)=>h('circle',{key:i,cx:x,cy:y,r,fill:i%8?'#ccd8f9':'#f3b58d',opacity:.13+seed(i+781)*.47},
      animated&&i%8===0?animate('opacity','.12;.50;.12',5+i%6,-i*.2):null)),
    ...(!animated||!cover?[]:[0,1,2].map(i=>h('g',{key:'transient'+i,transform:'translate('+(168+i*306)+' '+(51+i*86)+')'},
      h('g',{opacity:0},h('path',{d:'M-52-20L0 0',stroke:fill('beam'),strokeWidth:1.4}),
        h('circle',{r:1.13,fill:'#d4efff'}),
        h('animateTransform',{attributeName:'transform',type:'translate',values:'0 0;95 37;95 37',keyTimes:'0;.14;1',dur:'16s',begin:(-i*5.63)+'s',repeatCount:'indefinite'}),
        animate('opacity','0;.87;0;0',16,-i*5.63,'0;.051;.14;1')),
      h('circle',{cx:55,cy:20,r:0,fill:'none',stroke:'#c9ddff',strokeWidth:.8,opacity:0},
        animate('r','0;0;10;10',16,-i*5.63,'0;.085;.19;1'),
        animate('opacity','0;0;.58;0;0',16,-i*5.63,'0;.085;.10;.19;1'))))));
  return h('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:cover?'0 0 1120 350':'366 0 754 350',role:'img',
    'aria-label':'A blue-white stellar core emits energy from both poles amid glowing ejecta and expanding shock fronts',className:'stellar-remnant'},
    h('defs',null,
      h('filter',{id:id('ripples'),filterUnits:'userSpaceOnUse',x:-275,y:-175,width:550,height:350,colorInterpolationFilters:'sRGB'},
        h('feTurbulence',{type:'fractalNoise',baseFrequency:'.039 .054',numOctaves:3,seed:17,result:'folds'}),
        h('feDisplacementMap',{in:'SourceGraphic',in2:'folds',scale:19,xChannelSelector:'R',yChannelSelector:'G'})),
      gradient(id('plasma'),[[0,'#eae2f5',.72],[.17,'#afc8ff',.52],[.50,'#6c68c5',.26],[1,'#312b69',0]]),
      gradient(id('copper'),[[0,'#ffe1bb',.57],[.22,'#e39172',.37],[.56,'#8c4866',.26],[1,'#542938',0]]),
      gradient(id('ash'),[[0,'#c1b9ec',.48],[.24,'#666da0',.31],[.59,'#43426b',.20],[1,'#252344',0]]),
      gradient(id('blue'),[[0,'#cedeef',.37],[.18,'#91a4f4',.31],[.44,'#6373ae',.15],[1,'#313b73',0]]),
      gradient(id('warm'),[[0,'#efb58d',.44],[.30,'#996079',.24],[.69,'#522d51',.09],[1,'#321f47',0]]),
      gradient(id('core'),[[0,'#ffffff',1],[.10,'#f3faff',1],[.19,'#bae0ff',.86],[.38,'#8fa8ff',.55],[.70,'#827acf',.12],[1,'#615297',0]]),
      gradient(id('ion'),[[0,'#879bd5',.12],[.63,'#cbd9fc',.82],[1,'#88a0d6',.28]],{gradientUnits:'userSpaceOnUse',r:198}),
      gradient(id('ember'),[[0,'#9980bb',.04],[.55,'#d99888',.71],[1,'#b97d80',.18]],{gradientUnits:'userSpaceOnUse',r:198}),
      ...['polar','polar-warm'].map((name,i)=>h('linearGradient',{key:name,id:id(name),gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:0,y2:-175},
        [[0,'#f6fbff',.95],[.18,i?'#ffd9ad':'#bddcff',.86],[.58,i?'#d28f8b':'#879af4',.54],[1,'#6b62c7',0]].map(([offset,stopColor,stopOpacity])=>h('stop',{key:offset,offset,stopColor,stopOpacity})))),
      h('linearGradient',{id:id('beam'),x1:0,y1:0,x2:1,y2:0},[0,.43,.5,.57,1].map((offset,i)=>h('stop',{key:offset,offset,stopColor:i===2?'#f4fcff':'#98b6f7',stopOpacity:[0,.17,.92,.17,0][i]})))),
    cover?h('rect',{width:1120,height:350,fill:'#03040a'}):null,background,
    h('g',{transform:'translate(805 175) rotate(-23)'},
      h('ellipse',{cx:-17,cy:8,rx:279,ry:102,fill:fill('warm'),opacity:.62}),
      h('ellipse',{cx:15,cy:-5,rx:247,ry:93,fill:fill('blue'),opacity:.86}),
      h('ellipse',{cx:35,cy:-27,rx:172,ry:66,fill:fill('warm'),opacity:.38,transform:'rotate(26)'}),
      h('ellipse',{cx:-43,cy:15,rx:162,ry:59,fill:fill('blue'),opacity:.55,transform:'rotate(13)'}),
      ejectaCloud(id,fill),
      ...extent.map((scale,i)=>h('path',{key:i,d:shockPath(183*scale,i*1.6),fill:'none',
        stroke:fill(i%2?'ember':'ion'),strokeWidth:1.8,pathLength:100,
        strokeDasharray:'16 3 9 19 13 6 10 24',strokeDashoffset:i*11,opacity:.38})),
      ...extent.slice(0,3).map((scale,i)=>h('path',{key:'wave'+i,d:shockPath(183*scale,i*2),fill:'none',
        stroke:fill(i%2?'ember':'ion'),strokeWidth:2.35,pathLength:100,strokeDasharray:'24 9 15 6 18 28',strokeDashoffset:i*18,opacity:0},
        animated?h('animateTransform',{attributeName:'transform',type:'scale',values:'.29;.91;1.29',
          keyTimes:'0;.50;1',dur:'7.8s',begin:(-i*2.6)+'s',repeatCount:'indefinite'}):null,
        animated?animate('opacity','0;.74;.37;0',7.8,-i*2.6,'0;.19;.67;1'):null)),
      ...filaments,...dust,
      h('path',{d:'M-245 27C-140 19 -55 4 0 0S120-15 251-30L138-14 0 2-145 22Z',fill:fill('beam'),opacity:.62}),
      polarJet(1,fill,animated),polarJet(-1,fill,animated),
      h('circle',{r:51,fill:fill('core')},animated?animate('r','45;60;51;45',3.8,0,'0;.20;.60;1'):null),
      h('ellipse',{rx:10,ry:15,fill:fill('core'),opacity:.97}),
      h('circle',{r:6.1,fill:'#d0e8ff',opacity:.52},animated?animate('r','5;9;6;5',3.8,0,'0;.20;.60;1'):null),
      h('path',{d:'M-21 0Q-6-1 0-2Q6-1 21 0Q6 1 0 2Q-6 1-21 0Z',fill:'#fff5ed',opacity:.55}),
      h('circle',{r:4.3,fill:'#fffdf6'},animated?animate('r','3.7;5.5;4.3;3.7',3.8,0,'0;.20;.60;1'):null)),
    cover?h('g',{fontFamily:'system-ui,sans-serif'},
      h('text',{x:55,y:162,fill:'#f4f1fb',fontSize:44,fontWeight:550},'STILL CREATING'),
      h('text',{x:57,y:200,fill:'#c4c7dc',fontSize:18},'Developer tools and interactive applications')):null);
}
