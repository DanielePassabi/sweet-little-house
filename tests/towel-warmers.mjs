import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createTowelWarmers,warmerSize,towelWarmers} from '../dist/towel-warmers.js';
import {sanitaryFixtures,sanitarySize} from '../dist/sanitary-layout.js';
import {createSanitaryFixtures} from '../dist/sanitary.js';
import {bathroomTileFinish} from '../dist/bathroom-tiles.js';
import {bath1Shower} from '../dist/bath1-shower-layout.js';
import {electricalGroups} from '../dist/electrical-layout.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
const bounds=object=>new THREE.Box3().setFromObject(object);
const root=new THREE.Group(),racks=createTowelWarmers(root);
const material=new THREE.MeshStandardMaterial();
const ceramics=createSanitaryFixtures(root,{ceramic:material,seat:material,metal:material});
root.updateMatrixWorld(true);
assert.equal(racks.children.length,2);
assert.deepEqual(towelWarmers.map(w=>w.room).sort(),['bath1','bath2']);
for(const {room} of towelWarmers){
 const bidet=sanitaryFixtures.find(f=>f.id===room+'-bidet');
 const rack=racks.getObjectByName(room+'-towel-warmer');
 const metal=rack.getObjectByName('ladder-and-brackets'),towel=rack.getObjectByName('hand-towel');
 const box=bounds(rack),center=box.getCenter(new THREE.Vector3());
 assert.ok(metal.isInstancedMesh&&metal.count===32);
 assert.equal(towel.geometry.attributes.uv.count,towel.geometry.attributes.position.count);
 close(box.min.y,warmerSize.bottom);
 close(box.max.y,warmerSize.bottom+warmerSize.height);
 assert.ok(bounds(towel).min.y>box.min.y);
 const offset=sanitarySize.depth/2-bathroomTileFinish.thickness;
 if(room==='bath1'){
  close(center.x,bidet.x);
  close(box.min.z,bidet.z-offset);
  close(bounds(metal).max.z,box.min.z+warmerSize.depth);
  assert.ok(box.min.x>bath1Shower.tray.front);
 }else{
  close(center.z,bidet.z);
  close(box.max.x,bidet.x+offset);
  close(bounds(metal).min.x,box.max.x-warmerSize.depth);
  assert.ok(box.max.z<6.57); // Clear of the corner shower and WC.
 }
 assert.ok(box.min.y>bounds(ceramics.getObjectByName(bidet.id)).max.y);
 for(const fixture of ceramics.children)assert.ok(!box.intersectsBox(bounds(fixture)),fixture.name);
 for(const group of electricalGroups.filter(g=>g.room===room))for(const p of group.plates){
  const clearance=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(p.x,p.y,p.z),new THREE.Vector3(.16,.18,.16));
  assert.ok(!box.intersectsBox(clearance),room+' '+group.title);
 }
}
console.log('PASS: both towel warmers centred on bidets, tile contact, clear of fixtures and electrical plates.');
