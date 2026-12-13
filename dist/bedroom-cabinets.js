import {bridge,bridgeShelves,wardrobe,bedside,rightBedside,shoeUnit,bedroomBookcase,bedSurround} from './bedroom-layout.js?v=20261213-2';
import {createBridgeDoors} from './bedroom-bridge.js?v=20261213-2';

// The front of each unit faces into the room. Box dimensions below include
// the fronts, so the model and the footprints use the same outside edges.
export function createBedroomCabinets(box,{body,front,wood,pull,bedsideFront=body}){
 const height=bridge.base+bridge.height,plinth=.065,face=.019,gap=.003;
 function panel(name,x1,x2,y1,y2,z1,z2,material){
  const mesh=box(x2-x1,y2-y1,z2-z1,material,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  mesh.name=name;
  return mesh;
 }
 function rightRun(area,name,base,count){
  const {minX,maxX,minZ,maxZ}=area;
  panel(name,minX+face,maxX,base,height,minZ,maxZ,body);
  const span=(maxZ-minZ)/count;
  for(let i=0;i<count;i++){
   const start=minZ+span*i;
   panel(name+'-door',minX,minX+face,base,height,start+gap/2,start+span-gap/2,front);
   const z=start+span*(i%2?.22:.78);
   if(base===plinth)panel('wardrobe-long-pull',minX-.022,minX, .64,1.34,z-.009,z+.009,pull);
   else panel('bridge-small-pull',minX-.007,minX,base+.028,base+.042,z-.007,z+.007,pull);
  }
 }
 // A hollow carcass exposes usable compartments when the hinged fronts open.
 const t=.018,b=bridge;
 const rear=panel('bridge-back',b.maxX-t,b.maxX,b.base,height,b.minZ,b.maxZ,body);
 for(const y of [b.base,height-t])panel('bridge-horizontal',b.minX+face,b.maxX-t,y,y+t,b.minZ,b.maxZ,body);
 for(const z of [b.minZ,b.minZ+.60-t/2,b.maxZ-.60-t/2,b.maxZ-t])panel('bridge-side',b.minX+face,b.maxX-t,b.base+t,height-t,z,z+t,body);
 for(const [z1,z2] of [[b.minZ+t,b.minZ+.60-t/2],[b.minZ+.60+t/2,b.maxZ-.60-t/2],[b.maxZ-.60+t/2,b.maxZ-t]])panel('bridge-interior-shelf',b.minX+face,b.maxX-t,b.base+.45,b.base+.45+t,z1,z2,body);
 const bridgeDoors=createBridgeDoors(rear.parent,box,{front,pull});
 rightRun(wardrobe.side,'wardrobe',plinth,1);
 const c=wardrobe.corner,r=wardrobe.return;
 panel('blind-corner',c.minX,c.maxX,plinth,height,c.minZ+face,c.maxZ,body);
 panel('wardrobe-return',r.minX,r.maxX,plinth,height,r.minZ+face,r.maxZ,body);
 const leaf=(c.maxX-r.minX)/3;
 for(let i=0;i<3;i++){
  const x=r.minX+i*leaf;
  panel('return-door',x+gap/2,x+leaf-gap/2,plinth,height,r.minZ,r.minZ+face,front);
  const grip=x+leaf*(i?.22:.78);
  panel('return-long-pull',grip-.009,grip+.009,.64,1.34,r.minZ-.022,r.minZ,pull);
 }
 panel('wardrobe-plinth',c.minX+.035,c.maxX,0,plinth,wardrobe.side.minZ+.025,c.maxZ,body);
 panel('return-plinth',r.minX+.025,c.minX+.035,0,plinth,r.minZ+.035,r.maxZ,body);

 const terminal=wardrobe.projecting;
 // One rectangular module, aligned front and back with the rest of the run.
 panel('projecting-module',terminal.minX,terminal.maxX,plinth,height,terminal.minZ+face,terminal.maxZ,body);
 panel('projecting-module-door',terminal.minX+gap/2,terminal.maxX-gap/2,plinth,height,terminal.minZ,terminal.minZ+face,front);
 panel('projecting-module-pull',terminal.maxX-.12,terminal.maxX-.102,.64,1.34,terminal.minZ-.022,terminal.minZ,pull);
 panel('projecting-module-plinth',terminal.minX+.025,terminal.maxX,0,plinth,terminal.minZ+.035,terminal.maxZ,body);

 for(const n of [bedside,rightBedside]){
  panel('floating-bedside-case',n.minX+face,n.maxX,.16,.46,n.minZ,n.maxZ,bedsideFront);
  panel('floating-bedside-drawer',n.minX,n.minX+face,.17,.45,n.minZ+.002,n.maxZ-.002,bedsideFront);
  panel('bedside-oak-top',n.minX,n.maxX,.46,.482,n.minZ,n.maxZ,wood);
  const z=(n.minZ+n.maxZ)/2;
  panel('bedside-pull',n.minX-.008,n.minX,.29,.31,z-.012,z+.012,pull);
 }
 const p=bedSurround;
 panel('light-oak-bed-surround',p.minX,p.maxX,0,p.height,p.minZ,p.maxZ,wood);
 const shelves=bridgeShelves;
 for(const y of shelves.levels)panel('left-bridge-shelf',shelves.minX,shelves.maxX,y,y+shelves.thickness,shelves.minZ,shelves.maxZ,wood);

 const bookcase=bedroomBookcase,board=.022;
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
