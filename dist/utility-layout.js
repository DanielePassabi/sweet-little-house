import {point} from './model.js';

// Entering from the terrace means looking toward -Z. Dimensions are indicative.
// Each wall uses local X from left to right when facing it, and +Z into the room.
export const utilityLayout={
 left:{x:point([30,958])[0]+.15+.02,z:9.48,rotation:Math.PI/2},
 right:{x:point([290,958])[0]-.17-.02,z:9.48,rotation:-Math.PI/2},
 cabinet:{x:.30,y:.86,z:.33,w:.64,h:1.68,d:.62},
 buffer:{x:-.48,y:1.91,z:.29,r:.24,h:.94},
 laundry:{x:-.45,z:.34,w:.60,d:.64,h:.82,levels:[.44,1.30]},
 sink:{x:.39,z:.29,w:.66,d:.54,h:.88},
};
export function utilityPoint(side,x,z){
 const wall=utilityLayout[side],c=Math.cos(wall.rotation),s=Math.sin(wall.rotation);
 return [wall.x+x*c+z*s,wall.z-x*s+z*c];
}
function collider(id,side,minX,maxX,minZ,maxZ){
 const corners=[[minX,minZ],[minX,maxZ],[maxX,minZ],[maxX,maxZ]].map(([x,z])=>utilityPoint(side,x,z));
 return {id,minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1]))};
}
const {cabinet,laundry,sink}=utilityLayout;
export const utilityColliders=[
 collider('utility-heat-pump','left',cabinet.x-cabinet.w/2,cabinet.x+cabinet.w/2,.02,.66),
 // Include the low valves and the suspended tank in the same service footprint.
 collider('utility-buffer-pipes','left',-.85,cabinet.x-cabinet.w/2,.02,.56),
 collider('utility-laundry','right',laundry.x-laundry.w/2,laundry.x+laundry.w/2,.02,.70),
 collider('utility-sink','right',sink.x-sink.w/2,sink.x+sink.w/2,.02,.57),
];
