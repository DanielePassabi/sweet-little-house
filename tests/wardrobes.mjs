import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createHallWardrobe,wardrobeFront,slate} from '../dist/wardrobes.js';
import {createBedroomCabinets} from '../dist/bedroom-cabinets.js';
import {wardrobe as w,hallNiche as niche,bedFootprint} from '../dist/bedroom-layout.js';
import {canStand} from '../dist/model.js';
import {freezeStaticTransforms} from '../dist/render-state.js';

const scene=new THREE.Scene(),room=new THREE.Group(),cube=new THREE.BoxGeometry(1,1,1);
scene.add(room);
function box(width,height,depth,m,x,y,z,parent=room){
 const panel=new THREE.Mesh(cube,m);parent.add(panel);
 panel.scale.set(width,height,depth);panel.position.set(x,y,z);return panel;
}
const front=wardrobeFront('#d2c1b0'),body=new THREE.MeshStandardMaterial();
const wood=new THREE.MeshStandardMaterial();
const bridge=createBedroomCabinets(box,{body,front,wood,pull:slate}),wardrobe=bridge.wardrobe;
const hall=createHallWardrobe(scene,box),doors=hall.userData.controller;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const bounds=o=>new THREE.Box3().setFromObject(o,true),at=id=>scene.getObjectByName(id+'-door');
const center=o=>bounds(o).getCenter(new THREE.Vector3());
const settle=(motion,occupants=[])=>{for(let i=0;i<50;i++)motion.update(.05,occupants);};
const blockers=[];scene.traverse(o=>{if(o.isMesh)blockers.push(o);});
freezeStaticTransforms(scene);
close(w.side.maxX-w.return.minX,1.093);close(w.corner.maxZ-w.side.minZ,1.093);
close(w.projecting.maxZ-w.projecting.minZ,.606);
close(w.inner.maxX-w.projecting.minX,1.2);
assert.equal(room.children.filter(o=>o.name==='inner-drawer').length,4);
for(const panel of room.children.filter(o=>o.name.startsWith('bookcase-'))){
 assert.equal(panel.material,room.getObjectByName('left-bridge-shelf').material);
 assert.notEqual(panel.material,room.getObjectByName('moka-bed-surround').material);
}
const sides=hall.children.filter(o=>o.name==='side-filler').map(bounds);
assert.equal(sides.length,2);
close(sides[0].min.z,niche.minZ);close(sides[1].max.z,niche.maxZ);
close(sides[1].min.z-sides[0].max.z,1.025);
const filler=bounds(hall.getObjectByName('top-filler'));
close(filler.max.y,2.60);close(filler.min.y,2.579);
close(filler.min.z,niche.minZ);close(filler.max.z,niche.maxZ);
assert.equal(at('left').material.color.getHexString(),'f5f2eb');
assert.equal(at('outer').material,front);
for(const id of ['left','right','outer','inner','corner-side','corner-return']){
 const leaf=at(id),bedroom=!['left','right'].includes(id);
 const dir=id==='corner-side'||!bedroom?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1);
 const ray=new THREE.Raycaster(center(leaf).addScaledVector(dir,-.38),dir);
 const system=bedroom?wardrobe:doors;
 assert.equal(system.pick(ray,blockers)?.id,id.startsWith('corner')?'corner':id);
 leaf.parent.traverse(o=>assert.ok(o.userData.dynamicFurniture));
 close(bounds(leaf).max.y,2.579);
}
for(const id of ['inner','corner']){
 wardrobe.toggle(id);bridge.toggle('4');
 assert.ok(!bridge.active('4'),'Overlapping arcs cannot open together');
 wardrobe.toggle(id);
}
bridge.toggle('4');wardrobe.toggle('corner');wardrobe.toggle('inner');
assert.ok(!wardrobe.active('corner')&&!wardrobe.active('inner'));
bridge.toggle('4');
const first=at('corner-return'),second=at('corner-side'),saved=second.matrixWorld.clone();
const hinge1=first.parent.position.clone(),hinge2=second.parent.position.clone(),stop=135*Math.PI/180;
wardrobe.toggle('corner');wardrobe.toggle('inner');assert.ok(!wardrobe.active('inner'));
wardrobe.toggle('outer');
for(let i=0;i<110;i++){
 wardrobe.update(.02);
 assert.ok(first.parent.position.equals(hinge1)&&second.parent.position.equals(hinge2),'Both corner hinges stay on their respective jambs');
 assert.ok(!bounds(first).intersectsBox(bounds(second)),'Corner doors clear each other throughout travel');
 if(first.parent.rotation.y<stop)assert.ok(saved.equals(second.matrixWorld),'The second leaf waits for the first');
 if(i===20)assert.ok(center(first).z<w.return.minZ,'First door swings outward');
 if(i===75)assert.ok(center(second).x<w.side.minX,'Second door swings outward');
 for(const id of ['corner-side','corner-return','outer']){
  const panel=at(id);
  for(const u of [-.5,0,.5])for(const v of [-.5,.5]){
   const p=new THREE.Vector3(u,0,v).applyMatrix4(panel.matrixWorld);
   assert.ok(canStand(p.x,p.z,0)&&p.z>bedFootprint.maxZ,'Tall fronts clear the bed and walls');
   assert.ok(wardrobe.blocksPoint(p.x,p.z,.001,.15),'Collision follows the actual moving leaf');
  }
 }
}
close(first.parent.rotation.y,stop);
close(second.parent.rotation.y,-Math.PI/2-stop);
close(at('outer').parent.rotation.y,105*Math.PI/180);
assert.ok(center(at('outer')).x<w.projecting.minX);
wardrobe.toggle('corner');wardrobe.update(.1);
close(first.parent.rotation.y,stop);
assert.ok(second.parent.rotation.y>-Math.PI/2-stop,'Second panel closes first');
settle(wardrobe);assert.ok(saved.equals(second.matrixWorld));close(first.parent.rotation.y,0);
wardrobe.toggle('corner');
for(let i=0;i<11;i++)wardrobe.update(.1);
settle(wardrobe,[{x:hinge2.x-.23,z:hinge2.z+.23,r:.045}]);
assert.ok(wardrobe.state[0].obstructed,'Second hinge stops at the occupant');
close(first.parent.rotation.y,stop);
wardrobe.toggle('corner');settle(wardrobe);assert.ok(saved.equals(second.matrixWorld));
wardrobe.toggle('inner');settle(wardrobe);assert.ok(center(at('inner')).x>w.inner.maxX);
room.visible=false;
const p=center(at('inner'));
assert.equal(wardrobe.blocksPoint(p.x,p.z,.02),false,'Hidden Type 2 doors do not block Type 1');
const visitor={x:niche.minX-.32,z:niche.minZ+.35,r:.105,top:1.75};
doors.toggle('left');settle(doors,[visitor]);
assert.ok(doors.state[0].obstructed&&!doors.state[0].open);
doors.toggle('right');
for(let i=0;i<60;i++){
 doors.update(.02);
 for(const id of ['left','right']){
  const b=bounds(at(id));
  assert.ok(b.min.z>niche.minZ&&b.max.z<niche.maxZ,'The niche limits travel before the side wall');
 }
}
assert.ok(doors.state.every(d=>d.open));
assert.ok(center(at('left')).z<sides[0].max.z&&center(at('right')).z>sides[1].min.z);
doors.toggle('left');settle(doors,[{...visitor,top:.15}]);
assert.ok(doors.state[0].obstructed,'Closing pauses for the robot');
settle(doors);assert.equal(doors.state[0].progress,0);
console.log('PASS: Bergamin sequential fixed hinges, opposite swing, interlocks, niche fillers, picking, animation and occupant clearance.');
