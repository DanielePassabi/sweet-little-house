import {bridge,bridgeShelves,bedside,rightBedside,shoeUnit,bedroomBookcase,bedSurround} from './bedroom-layout.js?v=20261220-2';
import {createBedroomWardrobe} from './wardrobes.js?v=20261220-2';
import {createBridgeDoors} from './bedroom-bridge.js?v=20261220-2';

// The front of each unit faces into the room. Box dimensions below include
// the fronts, so the model and the footprints use the same outside edges.
export function createBedroomCabinets(box,{body,front,wood,pull,bedsideFront=body}){
 const height=bridge.base+bridge.height,plinth=.065,face=.019,gap=.003;
 function panel(name,x1,x2,y1,y2,z1,z2,material){
  const mesh=box(x2-x1,y2-y1,z2-z1,material,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  mesh.name=name;
  return mesh;
 }
 // A hollow carcass exposes usable compartments when the hinged fronts open.
 const t=.018,b=bridge;
 const rear=panel('bridge-back',b.maxX-t,b.maxX,b.base,height,b.minZ,b.maxZ,body);
 for(const y of [b.base,height-t])panel('bridge-horizontal',b.minX+face,b.maxX-t,y,y+t,b.minZ,b.maxZ,body);
 for(const z of [b.minZ,b.minZ+.60-t/2,b.maxZ-.60-t/2,b.maxZ-t])panel('bridge-side',b.minX+face,b.maxX-t,b.base+t,height-t,z,z+t,body);
 for(const [z1,z2] of [[b.minZ+t,b.minZ+.60-t/2],[b.minZ+.60+t/2,b.maxZ-.60-t/2],[b.maxZ-.60+t/2,b.maxZ-t]])panel('bridge-interior-shelf',b.minX+face,b.maxX-t,b.base+.45,b.base+.45+t,z1,z2,body);
 const bridgeDoors=createBridgeDoors(rear.parent,box,{front,pull});
 const tall=createBedroomWardrobe(rear.parent,box,{body,front,pull});
 bridgeDoors.wardrobe=tall;
 // These three sweeps share the space directly in front of the corner.
 bridgeDoors.bedClosed=()=>true;
 bridgeDoors.canOpen=id=>bridgeDoors.bedClosed()&&(id!=='4'||!tall.active('corner')&&!tall.active('inner'));
 tall.canOpen=id=>id==='outer'||!bridgeDoors.active('4')&&!tall.active(id==='inner'?'corner':'inner');

 for(const n of [bedside,rightBedside]){
  panel('floating-bedside-case',n.minX+face,n.maxX,n.base,.397,n.minZ,n.maxZ,bedsideFront);
  panel('floating-bedside-drawer',n.minX,n.minX+face,n.base+.003,.394,n.minZ+gap,n.maxZ-gap,bedsideFront);
  panel('bedside-moka-top',n.minX,n.maxX,.397,.409,n.minZ,n.maxZ,bedsideFront);
  const z=(n.minZ+n.maxZ)/2;
  panel('bedside-pull',n.minX-.026,n.minX-.012,.355,.37,z-.15,z+.15,pull);
  for(const dz of [-.135,.135])panel('bedside-pull-support',n.minX-.012,n.minX,.355,.37,z+dz-.006,z+dz+.006,pull);
 }
 const p=bedSurround;
 panel('moka-bed-surround',p.minX,p.maxX,p.base,p.height,p.minZ,p.maxZ,bedsideFront);
 const shelves=bridgeShelves;
 for(const y of shelves.levels)panel('left-bridge-shelf',shelves.minX,shelves.maxX,y,y+shelves.thickness,shelves.minZ,shelves.maxZ,wood);

 const bookcase=bedroomBookcase,board=.026;
 panel('bookcase-back',bookcase.maxX-board,bookcase.maxX,plinth,bookcase.height,bookcase.minZ,bookcase.maxZ,wood);
 for(const z of [bookcase.minZ,bookcase.maxZ-board])panel('bookcase-side',bookcase.minX,bookcase.maxX,plinth,bookcase.height,z,z+board,wood);
 for(let i=0;i<=bookcase.bays;i++){
  const y=plinth+i*(bookcase.height-plinth-board)/bookcase.bays;
  panel('bookcase-shelf',bookcase.minX,bookcase.maxX-board,y,y+board,bookcase.minZ+board,bookcase.maxZ-board,wood);
 }

 const s=shoeUnit,mid=(s.minZ+s.maxZ)/2;
 panel('shoe-cabinet-plinth',s.minX,s.maxX-.025,0,plinth,s.minZ+.02,s.maxZ-.02,body);
 panel('shoe-cabinet-case',s.minX,s.maxX-face,plinth,1.06,s.minZ,s.maxZ,body);
 for(const [z1,z2] of [[s.minZ,mid],[mid,s.maxZ]]){
  for(const y of [plinth,.56]){
   panel('shoe-cabinet-tilt-front',s.maxX-face,s.maxX,y,y+.492,z1+.002,z2-.002,front);
   panel('shoe-cabinet-pull',s.maxX,s.maxX+.001,y+.437,y+.448,(z1+z2)/2-.064,(z1+z2)/2+.064,pull);
  }
 }
 return bridgeDoors;
}
