import * as THREE from './vendor/three.module.js';

export const ease=p=>p*p*(3-2*p);
const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};

// A pose gives the hinge and two perpendicular axes in plan. Use the same
// transform to draw the panel and to test the full sweep between frames.
export function createCabinetDoors(root,leaves,{base,top,pose,duration=.9}){
 const groups=[...new Set(leaves.map(l=>l.group))].map(id=>{
  const panels=leaves.filter(l=>l.group===id);
  const stages=1+Math.max(...panels.map(l=>l.stage??0));
  return {id,leaves:panels,stages,progress:0,target:0,obstructed:false};
 });
 // A single reversible timeline drives simultaneous or sequential hinges.
 const phase=(g,l,t)=>THREE.MathUtils.clamp(t*g.stages-(l.stage??0),0,1);
 function place(leaf,progress){
  const p=pose(leaf,progress);
  leaf.pivot.position.set(p.x,0,p.z);leaf.pivot.rotation.y=p.angle;leaf.pivot.updateMatrix();
 }
 for(const leaf of leaves){
  leaf.pivot.traverse(o=>{o.userData.dynamicFurniture=true;});
  place(leaf,0);
 }
 function touches(leaf,progress,{x,z,r=.20,top:head=Infinity,bottom=0}){
  if(head<=base||bottom>=top)return false;
  const p=pose(leaf,progress),dx=x-p.x,dz=z-p.z,u=dx*p.ux+dz*p.uz,v=dx*p.nx+dz*p.nz;
  const du=u-THREE.MathUtils.clamp(u,0,leaf.width),dv=v-THREE.MathUtils.clamp(v,-leaf.grip,.019);
  return du*du+dv*dv<r*r;
 }
 const find=id=>{const group=groups.find(g=>g.id===id||g.leaves.some(l=>l.id===id));if(!group)throw new RangeError('Unknown cabinet door: '+id);return group;};
 const snapshot=g=>({id:g.id,progress:g.progress,open:g.progress===1,targetOpen:g.target===1,moving:g.progress!==g.target,obstructed:g.obstructed});
 const controller={
  onStateChange:()=>{},
  canOpen:()=>true,
  active(id){const g=find(id);return g.target===1||g.progress>0;},
  get state(){return groups.map(snapshot);},
  setOpen(id,open){const g=find(id),target=open?1:0;if(g.target===target||open&&!controller.canOpen(g.id))return;g.target=target;g.obstructed=false;controller.onStateChange();},
  toggle(id){const g=find(id);controller.setOpen(id,g.target===0);},
  blocksPoint(x,z,r,top=Infinity){return visible(root)&&groups.some(g=>g.leaves.some(l=>touches(l,phase(g,l,g.progress),{x,z,r,top})));},
  update(dt,occupants=[]){
   if(!visible(root)||!Number.isFinite(dt)||dt<=0)return false;
   let changed=false;
   for(const g of groups){
    if(g.progress===g.target)continue;
    const next=THREE.MathUtils.clamp(g.progress+(g.target?1:-1)*Math.min(dt,.1)/(duration*g.stages),0,1);
    const blocked=occupants.length>0&&g.leaves.some(l=>{
     const from=phase(g,l,g.progress),to=phase(g,l,next);
     const steps=Math.ceil(Math.abs(ease(to)-ease(from))*l.sweep/.008);
     for(let i=1;i<=steps;i++)if(occupants.some(p=>touches(l,from+(to-from)*i/steps,p)))return true;
     return false;
    });
    if(blocked!==g.obstructed){g.obstructed=blocked;controller.onStateChange();}
    if(blocked)continue;
    g.progress=next;
    for(const l of g.leaves)place(l,phase(g,l,next));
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
