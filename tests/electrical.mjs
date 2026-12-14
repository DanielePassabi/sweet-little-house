import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {HEIGHT,rooms,insidePolygon} from '../dist/model.js';
import {wallVolumes} from '../dist/wall-geometry.js';
import {electricalGroups} from '../dist/electrical-layout.js';
import {createElectricalFixtures} from '../dist/electrical.js';
import {electricalViewpoint,badgePosition,markerRing} from '../dist/electrical-menu.js';
import {canWalk,setBedroomCollisionVariant,setKitchenCollisionVariant} from '../dist/furniture-collisions.js';
import {bathroomTileFinish} from '../dist/bathroom-tiles.js';
import {createOakTexture} from '../dist/floor-finishes.js';

const walls=wallVolumes().filter(w=>w.kind==='wall');
const insideWall=(x,y,z)=>walls.some(w=>x>w.min[0]&&x<w.max[0]&&y>w.min[1]&&y<w.max[1]&&z>w.min[2]&&z<w.max[2]);
assert.equal(new Set(electricalGroups.map(g=>g.id)).size,28);
const plates=electricalGroups.flatMap(g=>g.plates);
assert.equal(plates.length,55);
assert.equal(plates.filter(p=>p.category==='power').length,24);
assert.equal(plates.filter(p=>p.category==='control').length,14);
assert.equal(plates.filter(p=>p.category==='blank').length,9);
assert.equal(plates.filter(p=>p.category==='other').length,8);
assert.equal(plates.filter(p=>p.type==='intercom').length,1);
assert.ok(electricalGroups.find(g=>g.source==='Video 0:00').plates.every(p=>p.category==='blank'));
const entrance=electricalGroups.find(g=>g.source==='Ingresso');
assert.equal(markerRing(entrance.plates),'conic-gradient(var(--point-power) 0% 25%,var(--point-control) 25% 50%,var(--point-other) 50% 75%,var(--point-blank) 75% 100%)');
assert.equal(markerRing(entrance.plates.filter(p=>p.category==='control')),'var(--point-control)');
for(const group of electricalGroups){
 const {nx,nz,title,room,source}=group;
 assert.ok(source&&rooms.some(r=>r.id===room));
 const tile=room.startsWith('bath')?bathroomTileFinish.thickness:0;
 for(const p of group.plates){
  assert.ok(p.y>.1&&p.y<HEIGHT-.1);
  // Four corners must have a wall behind them and free space in front.
  // This also catches swapped wall faces, doors and jambs.
  for(const u of [-.066,.066])for(const v of [-.09,.09]){
   const x=p.x+u*nz,z=p.z-u*nx;
   assert.ok(insideWall(x-nx*(tile+.001),p.y+v,z-nz*(tile+.001)),title+' missing support');
   assert.ok(!insideWall(x+nx*.001,p.y+v,z+nz*.001),title+' embedded in plaster');
  }
  for(const other of plates)if(other!==p){
   assert.ok(Math.hypot(p.x-other.x,p.z-other.z)>.1||Math.abs(p.y-other.y)>.1,title+' overlapping plate');
  }
 }
}
for(const kitchen of ['1','2','3','4'])for(const bedroom of ['1','2']){
 setKitchenCollisionVariant(kitchen);setBedroomCollisionVariant(bedroom);
 for(const group of electricalGroups){
  const pos=electricalViewpoint(group,(x,z)=>canWalk(x,z,.20));
  assert.ok(pos,group.title+' has a clear viewpoint');
  const [x,z]=pos;
  assert.ok((x-group.x)*group.nx+(z-group.z)*group.nz>0);
  assert.ok(canWalk(x,z,.20));
  if(group.room!=='bedroom')assert.ok(insidePolygon(x,z,rooms.find(r=>r.id===group.room).polygon));
 }
}
const root=createElectricalFixtures(new THREE.Group());
assert.equal(root.children.length,2);
assert.ok(root.children.every(m=>m.isInstancedMesh&&m.count>=plates.length));
root.updateMatrixWorld(true);
const ray=new THREE.Raycaster();
for(const g of electricalGroups)for(const p of g.plates){
 ray.set(new THREE.Vector3(p.x+.1*g.nx,p.y,p.z+.1*g.nz),new THREE.Vector3(-g.nx,0,-g.nz));
 const hit=ray.intersectObject(root)[0];
 assert.ok(hit&&hit.distance<.10&&hit.distance>.065,g.title+' visible plate on correct face');
}
const placed=[];
for(let i=0;i<8;i++){
 const a=badgePosition(120,130,placed,300,300,32);
 assert.ok(placed.every(b=>Math.hypot(b.x-a.x,b.y-a.y)>=35));
 placed.push(a);
}
const oak=createOakTexture(4);
assert.equal(oak.anisotropy,4);
assert.equal(oak.image.data.length,1024*1024*4);
assert.deepEqual(oak.image.data,createOakTexture(1).image.data);
console.log('PASS: 55 wall plates in 28 groups, sources, mounting faces, openings, two draw calls, 8 furnishing variants, marker spacing and repeatable oak.');
