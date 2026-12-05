import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createUtilityRoom} from '../dist/utility.js';
import {utilityLayout as layout,utilityPoint,utilityColliders} from '../dist/utility-layout.js';
import {canStand,point,HEIGHT} from '../dist/model.js';
import {canWalk,intersects,furnitureColliders} from '../dist/furniture-collisions.js';

const scene=new THREE.Scene(),material=new THREE.MeshStandardMaterial(),cube=new THREE.BoxGeometry(1,1,1);
const box=(w,h,d,m,x,y,z,parent)=>{const mesh=new THREE.Mesh(cube,m);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
const root=createUtilityRoom(scene,box,{white:material,metal:material,dark:material,ceramic:material});
const bounds=name=>new THREE.Box3().setFromObject(root.getObjectByName(name));
const cabinet=bounds('heat-pump-cabinet'),washer=bounds('washer-body'),dryer=bounds('dryer-body'),sink=bounds('sink-cabinet');
assert.ok(cabinet.max.x<.70,'Heating plant is on the left when entering from the terrace');
assert.ok(washer.min.x>1.95&&sink.min.x>1.95,'Both laundry fixtures are on the right wall');
assert.ok(washer.max.z<sink.min.z,'Facing the laundry wall, the stack is left of the sink');
assert.equal(washer.min.x,dryer.min.x);assert.equal(washer.min.z,dryer.min.z);
assert.ok(dryer.min.y>washer.max.y,'Dryer is stacked above the washing machine');
for(const name of ['washer-glass','dryer-glass','sink-handle']){
 const fixture=root.getObjectByName(name),direction=new THREE.Vector3(0,0,1).transformDirection(fixture.parent.matrixWorld);
 assert.ok(direction.x<-.99,'Laundry fronts face into the central aisle');
}
const backWall=point([30,775])[1]+.17,frontWall=point([30,958])[1]-.075;
const leftWall=point([30,958])[0]+.15,rightWall=point([290,958])[0]-.17;
let meshes=0,triangles=0;
root.traverse(o=>{
 assert.ok(!o.isLight,'No extra lights needed');if(!o.isMesh)return;meshes++;
 const b=new THREE.Box3().setFromObject(o);
 assert.ok(b.min.x>leftWall&&b.max.x<rightWall,`${o.name} clears side walls`);
 assert.ok(b.min.z>backWall+.12&&b.max.z<frontWall-.08,`${o.name} leaves front and back walls free`);
 assert.ok(b.min.y>=0&&b.max.y<HEIGHT,`${o.name} stays between floor and ceiling`);
 const p=o.geometry.attributes.position,v=new THREE.Vector3();
 triangles+=(o.geometry.index?.count??p.count)/3;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
  assert.ok([v.x,v.y,v.z].every(Number.isFinite));
  assert.ok(canStand(v.x,v.z,0),`${o.name} does not cross a wall`);
  assert.ok(utilityColliders.some(c=>intersects(c,v.x,v.z,.006)),`${o.name} is covered by a collision footprint`);
 }
});
for(const c of utilityColliders){
 assert.ok(furnitureColliders.some(other=>other.id===c.id),'Collision index includes every utility fixture');
 assert.equal(canWalk((c.minX+c.maxX)/2,(c.minZ+c.maxZ)/2),false,'Fixtures remain solid');
}
for(let z=8.80;z<=10.70;z+=.05)assert.ok(canWalk(1.30,z),'Continuous path from terrace through entrance to the back wall');
for(const [side,x] of [['left',layout.cabinet.x],['left',layout.buffer.x],['right',layout.laundry.x],['right',layout.sink.x]]){
 assert.ok(canWalk(...utilityPoint(side,x,.95)),`Access to ${side} fixture at ${x}`);
}
assert.ok(meshes<90&&triangles<25000,`Detail stays lightweight: ${meshes} meshes, ${triangles} triangles`);
console.log(`PASS: utility side-wall layout, stacked laundry order, free back wall and entrance, wall clearance and matching collisions; ${meshes} meshes, ${triangles} triangles.`);
