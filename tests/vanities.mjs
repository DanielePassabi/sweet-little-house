import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {vanities,vanityColliders} from '../dist/vanity-layout.js';
import {createVanities} from '../dist/vanities.js';
import {createSanitarySteel} from '../dist/sanitary.js';
import {freezeStaticTransforms} from '../dist/render-state.js';
import {bath1Shower} from '../dist/bath1-shower-layout.js';
import {canWalk,intersects} from '../dist/furniture-collisions.js';
import {canStand} from '../dist/model.js';

const scene=new THREE.Scene(),cube=new THREE.BoxGeometry(1,1,1),material=new THREE.MeshStandardMaterial();
const box=(w,h,d,m,x,y,z,parent)=>{
 const part=new THREE.Mesh(cube,m);parent.add(part);part.position.set(x,y,z);part.scale.set(w,h,d);return part;
};
const metal=createSanitarySteel();
const {lights,fabricMaterials,setBath1Type,wallDoor}=createVanities(scene,box,{ceramic:material,metal});
scene.updateMatrixWorld(true);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const bounds=o=>new THREE.Box3().setFromObject(o,true),size=o=>bounds(o).getSize(new THREE.Vector3());
const [first,second]=scene.children;
assert.equal(first.name,'bath1-vanity');assert.equal(second.name,'bath2-vanity');
assert.ok(bounds(first).min.x>bath1Shower.tray.front);
assert.deepEqual(lights.map(o=>o.name),['clara-diffuser','mirror-led','mirror-halo']);
assert.ok(lights.every(o=>o.geometry!==cube||o.userData.dynamicFurniture),'Light switch still controls the diffusers after batching');
for(const [i,v] of vanities.entries()){
 const root=scene.children[i],m=root.getObjectByName(i?'round-mirror':'rectangular-mirror');
 const normal=new THREE.Vector3(0,0,1).transformDirection(m.matrixWorld);
 close(normal.z,v.side);
 close(size(m).x,i?.846:.85);close(size(m).y,i?.846:.72);
 close(bounds(m).getCenter(new THREE.Vector3()).x,v.x);
 close(root.getObjectByName('tap-column').position.x,0);
 const parts=name=>root.children.filter(o=>o.name===name);
 assert.equal(parts('vanity-front').length,i?2:3);
 for(const drawer of parts('vanity-body')){
  const p=bounds(drawer).getCenter(new THREE.Vector3());
  assert.ok(!canWalk(p.x,p.z,.01));
  assert.ok(bounds(drawer).min.y>.14);
 }
 assert.equal(parts('cubby-back').length,i?2:1);
 for(const name of ['tap-foot','tap-column','tap-spout','tap-outlet','tap-lever','basin-drain']){
  assert.equal(root.getObjectByName(name).material,metal,'Both basins use the same stainless steel hardware');
 }
 assert.equal(parts('towel-rail').length,1);
 assert.equal(parts('towel-post').length,2);
 const bar=root.getObjectByName('towel-rail'),cloth=root.getObjectByName('vanity-hand-towel');
 const mount=i?root.getObjectByName('floating-counter'):parts('vanity-body').at(-1);
 assert.ok(bar.position.x>v.sinkWidth/2&&size(bar).z>size(bar).x,'Rail runs down the right side');
 assert.ok(bounds(bar).max.y<bounds(root.getObjectByName(i?'speen-basin':'basin-apron')).min.y);
 for(const post of parts('towel-post')){
  close(post.position.x-post.scale.x/2,v.sinkWidth/2);
  close(post.position.x+post.scale.x/2,bar.position.x-bar.scale.x/2);
  assert.ok(bounds(post).min.y>bounds(mount).min.y&&bounds(post).max.y<bounds(mount).max.y);
 }
 assert.equal(cloth.material,fabricMaterials[i]);
 const fabric=bounds(cloth),rail=bounds(bar);
 assert.ok(fabric.max.y>rail.max.y&&fabric.min.y<rail.min.y-.30);
 assert.ok(fabric.min.z>rail.min.z&&fabric.max.z<rail.max.z);
 assert.ok(fabric.min.x<rail.min.x&&fabric.max.x>rail.max.x,'Fabric drapes over both sides of the bar');
 assert.ok(!fabric.intersectsBox(bounds(mount)),'Towel clears the side panel');
 assert.ok(parts('cubby-side').every(o=>Math.abs(bounds(o).max.z-bounds(o).min.z-.205)<.00001));
 root.traverse(o=>{
  if(!o.isMesh)return;
  const b=bounds(o);
  for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z]){
   assert.ok(canStand(x,z,0)&&v.side*(z-v.z)>-.00001,o.name+' stays clear of the walls');
   if(b.max.y<1)assert.ok(vanityColliders.some(c=>intersects(c,x,z,.0001)),o.name+' is covered by the walking footprint');
  }
 });
}
for(const name of ['nickel-pull','pull-end'])assert.equal(first.getObjectByName(name),undefined,'No applied vanity or wall cabinet pulls');
for(const front of first.children.filter(o=>o.name==='vanity-front')){
 const probe=dy=>{
  const from=front.position.clone();from.y=bounds(front).max.y-dy;from.z+=.12;
  const ray=new THREE.Raycaster(first.localToWorld(from),new THREE.Vector3(0,0,1));
  return ray.intersectObject(front)[0].distance;
 };
 assert.ok(probe(.014)>probe(.080)+.03,'Upper channel is recessed into the front');
}
const cubby=first.children.filter(o=>o.name.startsWith('cubby-'));
assert.equal(cubby.length,5);
assert.ok(cubby.every(p=>p.material.color.getHexString()==='1c1c1d'),'The definitive black variant is the default');
const otherFinishes=new Map();
scene.traverse(o=>{if(o.isMesh&&!cubby.includes(o))otherFinishes.set(o,o.material.color.getHex());});
for(const [type,hex] of [['1','374d43'],['2','1c1c1d'],['1','374d43']]){
 setBath1Type(type);
 for(const panel of cubby){
  assert.equal(panel.material.color.getHexString(),hex);
  assert.equal(panel.material.map,null,'The cubby stays solid even when black');
 }
 for(const [mesh,color] of otherFinishes)assert.equal(mesh.material.color.getHex(),color,mesh.name+' keeps its finish');
}
assert.throws(()=>setBath1Type('3'),RangeError);
const pixels=first.getObjectByName('vanity-front').material.map.image.data;
let dark=0,pale=0;
for(let i=0;i<pixels.length;i+=4){if(pixels[i]<55)dark++;if(pixels[i]>165)pale++;}
assert.ok(dark>pixels.length/4*.95&&pale>0,'Black dominates the fine white veining');
const counter=second.getObjectByName('floating-counter').material;
assert.equal(counter.map.name,'walnut-grain');assert.equal(counter.map,counter.bumpMap);
const mocha=second.getObjectByName('vanity-front').material;
const door=scene.getObjectByName('tall-mocha-door');
assert.equal(door.material,mocha);
assert.equal(mocha.color.getHexString(),'6f4e34');
for(const part of second.children){
 if(['vanity-body','vanity-front','mocha-top'].includes(part.name)||
  (part.name.startsWith('cubby-')&&part.position.y>1.53&&part.position.x<0)){
  assert.equal(part.material,mocha,part.name+' uses the specified chocolate brown');
 }
}
const rim=first.getObjectByName('integrated-basin-rim'),vessel=second.getObjectByName('speen-basin');
close(size(rim).x,.85);close(size(rim).z,.455);
close(size(first.getObjectByName('shallow-top')).z,.363);
close(size(second.getObjectByName('floating-counter')).x,1.20);
close(bounds(vessel).min.y,bounds(second.getObjectByName('floating-counter')).max.y);
const back=second.getObjectByName('tall-back'),shelves=second.children.filter(o=>o.name==='tall-shelf');
close(size(back).y,1.20);close(size(back).x,.35);assert.equal(shelves.length,5);
assert.equal(second.getObjectByName('tall-cabinet'),undefined);
const {x,z}=vanities[1];
const closed=bounds(door);
close(closed.max.z-z,.22);
const surfaces=[];scene.traverse(o=>{if(o.isMesh)surfaces.push(o);});
for(let i=0;i<4;i++){
 const y=(shelves[i].position.y+shelves[i+1].position.y)/2;
 const across=new THREE.Raycaster(new THREE.Vector3(x+.44,y,z+.12),new THREE.Vector3(1,0,0));
 assert.equal(across.intersectObjects(surfaces,false)[0]?.object.name,'tall-right-side','All four shelves are open to the mirror and run behind the door');
 const front=new THREE.Raycaster(new THREE.Vector3(x+.52,y,z+.45),new THREE.Vector3(0,0,-1));
 assert.equal(front.intersectObjects(surfaces,false)[0]?.object.name,back.name);
}
freezeStaticTransforms(scene);
const ray=new THREE.Raycaster(new THREE.Vector3(x+.695,1.55,z+.8),new THREE.Vector3(0,0,-1));
assert.equal(wallDoor.pick(ray,surfaces)?.id,'bath2');
wallDoor.toggle('bath2');
const visitor={x:x+.68,z:z+.36,r:.04,top:1.75};
for(let i=0;i<15;i++)wallDoor.update(.1,[visitor]);
assert.ok(wallDoor.state[0].obstructed,'Door pauses before the visitor');
for(let i=0;i<15;i++)wallDoor.update(.1,[{...visitor,top:.15}]);
assert.ok(wallDoor.state[0].open);
assert.equal(ray.intersectObjects(surfaces,false)[0].object.name,back.name);
const open=bounds(door),mid=open.getCenter(new THREE.Vector3());
assert.ok(open.max.z>closed.max.z+.22&&open.max.x<=closed.max.x+.00001);
assert.ok(wallDoor.blocksPoint(mid.x,mid.z,.01,1.7)&&!wallDoor.blocksPoint(mid.x,mid.z,.01,.15));
wallDoor.toggle('bath2');
for(let i=0;i<15;i++)wallDoor.update(.1);
close(bounds(door).min.x,closed.min.x);close(bounds(door).max.z,closed.max.z);
for(const [i,v] of vanities.entries()){
 const ray=new THREE.Raycaster(new THREE.Vector3(v.x+.095,1.05,v.z+v.side*.265),new THREE.Vector3(0,-1,0));
 const hit=ray.intersectObject(scene.children[i],true)[0];
 assert.equal(hit?.object.name,i?'speen-basin':'integrated-basin');
 assert.ok(hit.point.y<bounds(i?vessel:rim).max.y-.04,'Open basin below the rim');
}
console.log('PASS: green/black cubby variants, chocolate brown units, two distinct Cerasa vanities, mirrors and lights, hollow basins, shelving, tiled wall and shower clearance.');
