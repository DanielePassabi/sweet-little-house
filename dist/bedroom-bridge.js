import * as THREE from './vendor/three.module.js';
import {bridge} from './bedroom-layout.js?v=20261220-2';

import {createCabinetDoors,ease} from './cabinet-doors.js?v=20261220-2';

const face=.019,gap=.003,swing=105*Math.PI/180;
// Numbered from the window toward the tall wardrobe, as seen from the bed's foot.
export const bridgeLeaves=bridge.doorWidths.map((width,i)=>{
 const start=bridge.minZ+bridge.doorWidths.slice(0,i).reduce((sum,w)=>sum+w,0);
 return {id:String(i+1),group:i===1||i===2?'2-3':String(i+1),direction:i<2?1:-1,
  minZ:start+gap/2,maxZ:start+width-gap/2,width:width-gap};
});
export function bridgeLeafPose(leaf,progress){
 const angle=-leaf.direction*swing*ease(progress);
 return {x:bridge.minX,z:leaf.direction===1?leaf.minZ:leaf.maxZ,angle,
  ux:leaf.direction*Math.sin(angle),uz:leaf.direction*Math.cos(angle),nx:Math.cos(angle),nz:-Math.sin(angle)};
}
export function createBridgeDoors(parent,box,{front,pull}){
 const root=new THREE.Group();root.name='bedroom-bridge-doors';parent.add(root);
 const leaves=bridgeLeaves.map(layout=>{
  const pivot=new THREE.Group();pivot.name='bridge-hinge-'+layout.id;
  const pose=bridgeLeafPose(layout,0);pivot.position.set(pose.x,0,pose.z);root.add(pivot);
  const panel=box(face,bridge.height,layout.width,front,face/2,bridge.base+bridge.height/2,layout.direction*layout.width/2);
  panel.name='bridge-door';pivot.add(panel);
  const handle=box(.003,.010,.010,pull,-.0015,bridge.base+.035,layout.direction*(layout.width-.032));
  handle.name='bridge-small-pull';pivot.add(handle);
  return {...layout,pivot,grip:.007,sweep:layout.width*swing};
 });
 return createCabinetDoors(root,leaves,{base:bridge.base,top:bridge.base+bridge.height,pose:bridgeLeafPose});
}
