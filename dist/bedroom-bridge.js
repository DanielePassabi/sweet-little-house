import * as THREE from './vendor/three.module.js';
import {bridge} from './bedroom-layout.js?v=20261213-2';

const face=.019,gap=.003,ease=p=>p*p*(3-2*p);
const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
// Numbered from the window toward the tall wardrobe, as seen from the bed's foot.
export const bridgeLeaves=bridge.doorWidths.map((width,i)=>{
 const start=bridge.minZ+bridge.doorWidths.slice(0,i).reduce((sum,w)=>sum+w,0);
 return {id:String(i+1),group:i===1||i===2?'2-3':String(i+1),direction:i<2?1:-1,
  minZ:start+gap/2,maxZ:start+width-gap/2,width:width-gap};
});
export function bridgeLeafPose(leaf,progress){
 const angle=-leaf.direction*Math.PI/2*ease(progress);
 return {x:bridge.minX,z:leaf.direction===1?leaf.minZ:leaf.maxZ,angle,
  ux:leaf.direction*Math.sin(angle),uz:leaf.direction*Math.cos(angle),nx:Math.cos(angle),nz:-Math.sin(angle)};
}
function touches(leaf,progress,{x,z,r=.20,top=Infinity,bottom=0}){
 if(top<=bridge.base||bottom>=bridge.base+bridge.height)return false;
 const p=bridgeLeafPose(leaf,progress),dx=x-p.x,dz=z-p.z,u=dx*p.ux+dz*p.uz,v=dx*p.nx+dz*p.nz;
 const du=u-THREE.MathUtils.clamp(u,0,leaf.width),dv=v-THREE.MathUtils.clamp(v,-.008,face);
 return du*du+dv*dv<r*r;
}
export function createBridgeDoors(parent,box,{front,pull}){
 const root=new THREE.Group();root.name='bedroom-bridge-doors';parent.add(root);
 const leaves=bridgeLeaves.map(layout=>{
  const pivot=new THREE.Group();pivot.name='bridge-hinge-'+layout.id;
  const pose=bridgeLeafPose(layout,0);pivot.position.set(pose.x,0,pose.z);root.add(pivot);
  const panel=box(face,bridge.height,layout.width,front,face/2,bridge.base+bridge.height/2,layout.direction*layout.width/2);
  panel.name='bridge-door';pivot.add(panel);
  const handle=box(.007,.014,.014,pull,-.0035,bridge.base+.035,layout.direction*(layout.width-.055));
  handle.name='bridge-small-pull';pivot.add(handle);
  pivot.traverse(o=>{o.userData.dynamicFurniture=true;});
  return {...layout,pivot};
 });
 const groups=['1','2-3','4'].map(id=>({id,leaves:leaves.filter(l=>l.group===id),progress:0,target:0,obstructed:false}));
 const find=id=>{const group=groups.find(g=>g.id===id||g.leaves.some(l=>l.id===id));if(!group)throw new RangeError('Unknown bridge door: '+id);return group;};
 const snapshot=g=>({id:g.id,progress:g.progress,open:g.progress===1,targetOpen:g.target===1,moving:g.progress!==g.target,obstructed:g.obstructed});
 const controller={
  onStateChange:()=>{},
  canOpen:()=>true,
  get state(){return groups.map(snapshot);},
  setOpen(id,open){const g=find(id),target=open?1:0;if(g.target===target||open&&!controller.canOpen())return;g.target=target;g.obstructed=false;controller.onStateChange();},
  toggle(id){const g=find(id);controller.setOpen(id,g.target===0);},
  blocksPoint(x,z,r,top=Infinity){return visible(root)&&groups.some(g=>g.leaves.some(l=>touches(l,g.progress,{x,z,r,top})));},
  update(dt,occupants=[]){
   if(!visible(root)||!Number.isFinite(dt)||dt<=0)return false;
   let changed=false;
   for(const g of groups){
    if(g.progress===g.target)continue;
    const next=THREE.MathUtils.clamp(g.progress+(g.target?1:-1)*Math.min(dt,.1)/.9,0,1);
    const steps=Math.max(1,Math.ceil(Math.abs(ease(next)-ease(g.progress))*Math.PI/2*.60/.008));
    let blocked=false;
    for(let i=1;i<=steps&&!blocked;i++)blocked=g.leaves.some(l=>occupants.some(p=>touches(l,g.progress+(next-g.progress)*i/steps,p)));
    if(blocked!==g.obstructed){g.obstructed=blocked;controller.onStateChange();}
    if(blocked)continue;
    g.progress=next;
    for(const l of g.leaves){l.pivot.rotation.y=bridgeLeafPose(l,next).angle;l.pivot.updateMatrix();}
    root.updateMatrixWorld(true);changed=true;
    if(g.progress===g.target)controller.onStateChange();
   }
   return changed;
  },
  pick(raycaster,occluders=[]){
   if(!visible(root))return null;
   const hit=raycaster.intersectObject(root,true)[0];if(!hit)return null;
   const far=raycaster.far;
   try{raycaster.far=Math.min(far,hit.distance-.003);if(raycaster.intersectObjects(occluders.filter(visible),false).length)return null;}
   finally{raycaster.far=far;}
   return {...hit,id:leaves.find(l=>hit.object.parent===l.pivot).group};
  }
 };
 root.updateMatrixWorld(true);return controller;
}
