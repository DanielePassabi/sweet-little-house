import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createBedroomCabinets} from '../dist/bedroom-cabinets.js';
import {bridge,bridgeShelves,wardrobe,bedroomBookcase} from '../dist/bedroom-layout.js';
import {bridgeLeaves,bridgeLeafPose} from '../dist/bedroom-bridge.js';
import {freezeStaticTransforms} from '../dist/render-state.js';
import {canStand} from '../dist/model.js';
import {createBedLift} from '../dist/bed-lift.js';

const scene=new THREE.Scene(),room=new THREE.Group();scene.add(room);
const material=new THREE.MeshStandardMaterial(),geometry=new THREE.BoxGeometry(1,1,1);
const box=(w,h,d,m,x,y,z)=>{const mesh=new THREE.Mesh(geometry,m);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);room.add(mesh);return mesh;};
const motion=createBedroomCabinets(box,{body:material,front:material,wood:material,pull:material});
const root=room.getObjectByName('bedroom-bridge-doors');
const hinges=bridgeLeaves.map(l=>root.getObjectByName('bridge-hinge-'+l.id));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const settle=occupants=>{for(let i=0;i<30;i++)motion.update(.05,occupants);};
const ray=new THREE.Raycaster(),occluders=[];room.traverse(o=>{if(o.isMesh)occluders.push(o);});
room.updateMatrixWorld(true);
assert.deepEqual(bridge.doorWidths,[.60,.50,.50,.60]);
close(bridge.maxZ-bridge.minZ,2.2);
for(const [i,l] of bridgeLeaves.entries()){
 close(hinges[i].position.z,l.direction===1?l.minZ:l.maxZ);
 hinges[i].traverse(o=>assert.ok(o.userData.dynamicFurniture,'Every moving descendant stays out of static batching'));
 ray.set(new THREE.Vector3(bridge.minX-.8,bridge.base+.25,(l.minZ+l.maxZ)/2),new THREE.Vector3(1,0,0));
 assert.equal(motion.pick(ray,occluders)?.id,l.group,'Either central front selects the paired opening');
}
const blocker=box(.05,.9,2.2,material,bridge.minX-.4,bridge.base+.45,(bridge.minZ+bridge.maxZ)/2);
room.updateMatrixWorld(true);
assert.equal(motion.pick(ray,[...occluders,blocker]),null,'Walls occlude a click');
room.remove(blocker);
freezeStaticTransforms(scene);
const closed=hinges.map(h=>h.matrixWorld.clone());
motion.toggle('1');motion.update(.1);
const partial=hinges[0].rotation.y;
assert.ok(partial<0,'First leaf hinges on the left and opens toward the room');
assert.ok(hinges.slice(1).every(h=>h.rotation.y===0),'First leaf opens independently');
motion.toggle('1');close(hinges[0].rotation.y,partial);settle();
assert.ok(hinges[0].matrixWorld.equals(closed[0]),'Reversal closes exactly after matrix freezing');
motion.toggle('2');
for(let i=0;i<20;i++){
 motion.update(.05);
 close(hinges[1].rotation.y,-hinges[2].rotation.y);
 assert.ok(hinges[1].rotation.y<=0&&hinges[2].rotation.y>=0,'Central fronts open from the centre toward opposite sides');
}
close(hinges[1].rotation.y,-105*Math.PI/180);close(hinges[2].rotation.y,105*Math.PI/180);
motion.toggle('3');settle();
assert.ok(hinges[1].matrixWorld.equals(closed[1])&&hinges[2].matrixWorld.equals(closed[2]),'Either central door closes the pair');
const lift=createBedLift(new THREE.Group(),()=>{});
motion.bedClosed=()=>lift.closed;
lift.toggle();motion.toggle('1');assert.equal(motion.state[0].targetOpen,false,'A raised or rising bed prevents opening the bridge');
lift.update(.1);lift.toggle();motion.toggle('1');assert.equal(motion.state[0].targetOpen,false,'Wait until lowering has completely finished');
for(let i=0;i<30;i++)lift.update(.05);
assert.ok(lift.closed);
const pose=bridgeLeafPose(bridgeLeaves[0],.5);
const person={x:pose.x+pose.ux*.30,z:pose.z+pose.uz*.30,r:.09,top:2,bottom:0};
motion.setOpen('1',true);settle([person]);
assert.ok(motion.state[0].obstructed&&!motion.state[0].open,'Opening pauses before sweeping through a visitor');
settle();assert.ok(motion.state[0].open,'Opening resumes when the visitor moves away');
const openPose=bridgeLeafPose(bridgeLeaves[0],1);
assert.ok(motion.blocksPoint(openPose.x+.3*openPose.ux,openPose.z+.3*openPose.uz,.03,1.9));
assert.ok(!motion.blocksPoint(openPose.x+.3*openPose.ux,openPose.z+.3*openPose.uz,.03,1.5),'A low visitor or robot passes underneath');
motion.setOpen('1',false);settle([person]);
assert.ok(motion.state[0].obstructed&&motion.state[0].progress>0,'Closing also respects the swept volume');
settle([{...person,top:.2}]);assert.equal(motion.state[0].progress,0);
for(const id of ['1','2-3','4'])motion.setOpen(id,true);
for(let step=0;step<20;step++){
 motion.update(.05);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const attr=o.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
   const v=new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
   assert.ok(Number.isFinite(v.x+v.y+v.z)&&canStand(v.x,v.z,0),'Moving fronts clear architecture');
   assert.ok(v.y>=bridge.base&&v.y<=bridge.base+bridge.height+1e-6,'Fronts remain above the bed');
  }
 });
}
assert.ok(motion.state.every(s=>s.open));
for(const l of bridgeLeaves){
 ray.set(new THREE.Vector3(bridge.minX-.8,bridge.base+.25,(l.minZ+l.maxZ)/2),new THREE.Vector3(1,0,0));
 assert.equal(ray.intersectObject(room,true)[0]?.object.name,'bridge-back','Opened fronts reveal hollow compartments');
}
const terminal=room.getObjectByName('projecting-module');
const bounds=new THREE.Box3().setFromObject(terminal);
close(bounds.max.z,wardrobe.corner.maxZ);
close(wardrobe.projecting.minZ,wardrobe.return.minZ);
close(bedroomBookcase.minZ,bounds.max.z);
for(const z of [wardrobe.projecting.minZ+.03,wardrobe.projecting.maxZ-.03]){
 ray.set(new THREE.Vector3((wardrobe.projecting.minX+wardrobe.projecting.maxX)/2,3,z),new THREE.Vector3(0,-1,0));
 assert.equal(ray.intersectObject(room,true)[0]?.object.name,'projecting-module','End module has one complete rectangular top');
}
ray.set(new THREE.Vector3((bedroomBookcase.minX+bedroomBookcase.maxX)/2,3,(bedroomBookcase.minZ+bedroomBookcase.maxZ)/2),new THREE.Vector3(0,-1,0));
assert.equal(ray.intersectObject(room,true)[0]?.object.name,'bookcase-shelf','Only the bookcase extends behind the overhanging module');
assert.ok(bridgeShelves.minZ>1.2,'Shelves are away from the window wall');
room.visible=false;
assert.equal(motion.pick(ray,occluders),null);
assert.equal(motion.blocksPoint(openPose.x+.3*openPose.ux,openPose.z+.3*openPose.uz,.03,1.9),false,'Hidden Type 2 fronts do not obstruct Type 1');
motion.setOpen('1',false);assert.equal(motion.update(.1),false);
console.log('PASS: 60/50/50/60 cm bridge, independent outer doors, linked central pair, hollow interiors, picking, reversible animation, swept head clearance and aligned wardrobe with bookcase behind its overhang.');
