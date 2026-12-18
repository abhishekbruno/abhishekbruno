const fs=require('node:fs');
const path=require('node:path');
const {studio}=require('../creative/monolith/geometry.js');
const root=path.join(__dirname,'..','assets','models');
const vertices=Buffer.alloc(8*12);
const corners=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
corners.flat().forEach((value,i)=>vertices.writeFloatLE(value,i*4));
const winding=[0,2,1,0,3,2,4,5,6,4,6,7,0,4,7,0,7,3,1,2,6,1,6,5,0,1,5,0,5,4,3,7,6,3,6,2];
const indices=Buffer.alloc(winding.length*2);
winding.forEach((value,i)=>indices.writeUInt16LE(value,i*2));
const binary=Buffer.concat([vertices,indices]);
const finishes=[
  ['Blackened titanium',[.09,.105,.12,1],.85,.43],
  ['Brushed metal',[.24,.26,.28,1],.83,.58],
  ['Cast concrete',[.32,.31,.29,1],.08,.92],
  ['Survey blue',[.05,.38,.55,1],.5,.54],
  ['Vermilion',[.62,.09,.06,1],.41,.67]
];
function glb(stage){
  const materials=finishes.map(([name,baseColorFactor,metallicFactor,roughnessFactor])=>
    ({name,pbrMetallicRoughness:{baseColorFactor,metallicFactor,roughnessFactor}}));
  const document={
    asset:{version:'2.0',generator:'Architect Monolith geometry'},
    scene:0, scenes:[{name:stage.name,nodes:stage.boxes.map((_,i)=>i)}],
    nodes:stage.boxes.map(({x,y,z,w,h,d,m},i)=>({name:'Component '+(i+1),mesh:m,translation:[x,y,z],scale:[w,h,d]})),
    meshes:materials.map((material,i)=>({name:material.name,primitives:[{attributes:{POSITION:0},indices:1,material:i}]})),
    materials,
    buffers:[{byteLength:binary.length}],
    bufferViews:[{buffer:0,byteOffset:0,byteLength:vertices.length,target:34962},
      {buffer:0,byteOffset:vertices.length,byteLength:indices.length,target:34963}],
    accessors:[{bufferView:0,componentType:5126,count:8,type:'VEC3',min:[-.5,-.5,-.5],max:[.5,.5,.5]},
      {bufferView:1,componentType:5123,count:winding.length,type:'SCALAR',min:[0],max:[7]}]
  };
  const text=Buffer.from(JSON.stringify(document));
  const json=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
  const header=Buffer.alloc(12);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+binary.length,8);
  const section=(type,data)=>{const h=Buffer.alloc(8);h.writeUInt32LE(data.length);h.writeUInt32LE(type,4);return Buffer.concat([h,data]);};
  return Buffer.concat([header,section(0x4e4f534a,json),section(0x004e4942,binary)]);
}
fs.mkdirSync(root,{recursive:true});
for(const [name,index] of [['monolith',0],['machinery',3]]) fs.writeFileSync(path.join(root,name+'.glb'),glb(studio[index]));
