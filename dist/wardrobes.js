import * as THREE from './vendor/three.module.js';
import {createCabinetDoors,ease} from './cabinet-doors.js?v=20261220-2';
import {wardrobe,wardrobeHeight as height,hallNiche} from './bedroom-layout.js?v=20261220-2';

const rad=Math.PI/180,base=.022,face=.019,gap=.002,board=.018;
const finish=(color,roughness=.76)=>new THREE.MeshStandardMaterial({color,roughness});
export const slate=finish('#373638',.48);
const cloud=finish('#dedbd4'),rail=finish('#88837a',.36);

// Small edge shadows keep the gaps between pale doors legible in diffuse light.
export function wardrobeFront(color){
 const material=finish(color),pixels=new Uint8Array(256*4).fill(255);
 for(const i of [0,255])pixels.fill(65,i*4,i*4+3);
 const map=new THREE.DataTexture(pixels,256,1);
 map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;
 map.minFilter=THREE.LinearMipmapLinearFilter;map.needsUpdate=true;
 material.map=map;return material;
}

// Each panel turns about its own fixed outer jamb.
function pose(leaf,progress){
 const {x,z,yaw,swing}=leaf,angle=yaw+ease(progress)*swing,sign=Math.sign(swing);
 const ux=Math.cos(angle),uz=-Math.sin(angle);
 return {x,z,angle,ux,uz,nx:-sign*uz,nz:sign*ux};
}

function doors(parent,box,layouts,front,pull){
 const root=new THREE.Group();root.name='wardrobe-doors';parent.add(root);
 const leaves=layouts.map(l=>{
  const pivot=new THREE.Group();pivot.name='wardrobe-hinge-'+l.id;root.add(pivot);
  const sign=Math.sign(l.swing);
  function part(name,w,h,d,m,x,y,z){
   const mesh=box(w,h,d,m,x,y,sign*z);mesh.name=name;pivot.add(mesh);
  }
  part(l.id+'-door',l.width,height-base,face,front,l.width/2,(height+base)/2,face/2);
  if(l.handle==='edge'){
   part('slate-edge-profile',.023,1.10,.002,pull,l.width-.012,base+.55,-.001);
  }else if(l.handle==='bar'){
   const x=l.width-.029;
   part('wardrobe-long-pull',.018,1.10,.016,pull,x,base+.57,-.024);
   for(const y of [base+.05,base+1.09])part('pull-support',.015,.022,.016,pull,x,y,-.008);
  }
  return {...l,pivot,group:l.group??l.id,grip:l.handle==='bar'?.032:.002,
   sweep:l.width*Math.abs(l.swing)};
 });
 return createCabinetDoors(root,leaves,{base,top:height,pose,duration:1.05});
}

export function createBedroomWardrobe(parent,box,{body,front,pull=slate}){
 const {side:s,corner:c,return:r,inner,projecting:end}=wardrobe;
 const t=board,z=c.minZ,back=c.maxZ;
 function panel(name,x1,x2,y1,y2,z1,z2,m=body){
  const mesh=box(x2-x1,y2-y1,z2-z1,m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  mesh.name=name;
 }
 // The two arms share an open L-shaped interior and continuous shelves.
 for(const y of [base,height-t]){
  panel('corner-deck',r.minX,c.maxX,y,y+t,z+face,back);
  panel('corner-wing',s.minX+face,s.maxX,y,y+t,s.minZ,z+face);
 }
 panel('corner-back',c.maxX-t,c.maxX,base+t,height-t,s.minZ,back,cloud);
 panel('corner-back',r.minX,c.maxX-t,base+t,height-t,back-t,back,cloud);
 panel('corner-jamb',s.minX,s.maxX,base,height,s.minZ,s.minZ+.054);
 panel('corner-jamb',r.minX,r.minX+t,base+t,height-t,z+face,back-t);
 for(const y of [.39,2.035]){
  panel('corner-shelf',r.minX+t,c.maxX-t,y,y+.03,z+.054,back-t,cloud);
  panel('corner-shelf',s.minX+.054,s.maxX-t,y,y+.03,s.minZ+.054,z+.054,cloud);
 }
 panel('corner-rail',r.minX+t,c.maxX-t,1.89,1.915,z+.30,z+.32,rail);
 panel('wardrobe-plinth',s.minX+.03,s.maxX,0,base,s.minZ,back);
 panel('return-plinth',end.minX,s.minX+.03,0,base,z+.03,back);

 for(const module of [inner,end]){
  const {minX:a,maxX:b}=module;
  for(const y of [base,height-t])panel(module===end?'projecting-module':'inner-module',a,b,y,y+t,z+face,back);
  for(const x of [a,b-t])panel('module-side',x,x+t,base+t,height-t,z+face,back);
  panel('module-back',a+t,b-t,base+t,height-t,back-t,back,cloud);
  const shelves=module===inner?[.51,1.02,1.53,2.04]:[.86,2.04];
  for(const y of shelves)panel('module-shelf',a+t,b-t,y,y+.03,z+.07,z+.556,cloud);
  if(module===end){
   panel('wardrobe-rail',a+t,b-t,1.90,1.925,z+.30,z+.32,rail);
   panel('drawer-unit',a+t,b-t,base+t,.86,z+.11,back-t,cloud);
   for(let i=0;i<4;i++){
    const y=.046+.203*i;
    panel('inner-drawer',a+t+.004,b-t-.004,y,y+.199,z+.088,z+.11,cloud);
    panel('inner-drawer-pull',a+.285,a+.315,y+.144,y+.163,z+.064,z+.088,pull);
   }
  }
 }
 // The longer door clears the inside corner before the bedside door moves.
 const sideHinge=s.minZ+.054+gap;
 return doors(parent,box,[
  {id:'corner-return',group:'corner',stage:0,x:r.minX+gap,z,yaw:0,swing:135*rad,width:r.maxX-r.minX-2*gap,handle:'edge'},
  {id:'corner-side',group:'corner',stage:1,x:s.minX,z:sideHinge,yaw:-Math.PI/2,swing:-135*rad,width:z-sideHinge-gap},
  {id:'inner',x:inner.maxX-gap,z,yaw:Math.PI,swing:-105*rad,width:.60-2*gap,handle:'bar'},
  {id:'outer',x:end.minX+gap,z,yaw:0,swing:105*rad,width:.60-2*gap,handle:'bar'}
 ],front,pull);
}

export function createHallWardrobe(parent,box){
 const root=new THREE.Group();root.name='hall-wardrobe';parent.add(root);
 const {minX:x,maxX:back,minZ,maxZ}=hallNiche;
 const mid=(minZ+maxZ)/2,width=1.025,left=mid-width/2,right=mid+width/2;
 const front=wardrobeFront('#f5f2eb'),jute=finish('#c1b196');
 root.userData.finishes=[front,cloud,jute,rail,slate];
 const make=(...args)=>box(...args,root);
 function panel(name,x1,x2,y1,y2,z1,z2,m){
  const mesh=make(x2-x1,y2-y1,z2-z1,m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  mesh.name=name;
 }
 for(const [a,b] of [[minZ,left],[right,maxZ]])panel('side-filler',x-.004,x+.024,0,height,a,b,cloud);
 panel('top-filler',x-.004,x+.025,height,2.6,minZ,maxZ,cloud);
 panel('top-return',x+.025,x+.10,height,height+.012,minZ,maxZ,cloud);
 panel('hall-back',back-.012,back,0,height,left,right,jute);
 for(const z of [left,right-.025])panel('hall-side',x+face,back-.012,0,height,z,z+.025,cloud);
 for(const y of [0,height-.022])panel('hall-deck',x+face,back-.012,y,y+.022,left+.025,right-.025,jute);
 for(const y of [.38,2.04])panel('hall-shelf',back-.498,back-.012,y,y+.03,left+.025,right-.025,jute);
 panel('hall-rail',x+.29,x+.31,1.89,1.914,left+.025,right-.025,rail);
 // The side returns of this niche limit travel before the nominal 105° stop.
 const swing=Math.min(105*rad,Math.PI/2+Math.asin((left-minZ-.01)/(width/2)));
 const common={x,width:width/2-2*gap};
 root.userData.controller=doors(root,make,[
  {...common,id:'left',z:left+gap,yaw:-Math.PI/2,swing:-swing,handle:'edge'},
  {...common,id:'right',z:right-gap,yaw:Math.PI/2,swing,handle:'edge'}
 ],front,slate);
 return root;
}
