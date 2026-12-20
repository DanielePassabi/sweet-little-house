import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createTVConsole} from '../dist/tv-console.js';
import {createMediaStation} from '../dist/media-station.js';
import {mediaConsole,mediaCollider,television,mediaBase,mediaShelves,mediaWallX,livingView} from '../dist/media-layout.js';
import {canStand,walls,point} from '../dist/model.js';
import {canWalk,setKitchenCollisionVariant,intersects} from '../dist/furniture-collisions.js';
import {freezeStaticTransforms} from '../dist/render-state.js';
const scene=new THREE.Scene(),unit=new THREE.BoxGeometry(1,1,1);
const box=(w,h,d,m,x,y,z,parent)=>{const mesh=new THREE.Mesh(unit,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;};
const cabinet=createTVConsole(scene,box),station=createMediaStation(scene,box,{black:new THREE.MeshStandardMaterial(),screen:new THREE.MeshStandardMaterial(),wall:new THREE.MeshStandardMaterial()});
scene.updateMatrixWorld(true);
const boundsOf=o=>new THREE.Box3().setFromObject(o,true),sizeOf=o=>boundsOf(o).getSize(new THREE.Vector3());
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, `${a} != ${b}`);
const slab=cabinet.getObjectByName('oak-base'),top=cabinet.getObjectByName('creta-top');
close(sizeOf(slab).x,.60);close(sizeOf(slab).y,.051);close(boundsOf(slab).min.y,mediaBase.footHeight);
const feet=cabinet.getObjectByName('oak-base-rubber-feet');
assert.ok(feet.count>=8&&mediaBase.footHeight>0&&mediaBase.footHeight<=.02);
close(boundsOf(feet).min.y,0);close(boundsOf(feet).max.y,boundsOf(slab).min.y);
close(sizeOf(top).x,.45);close(sizeOf(top).z,2.25);close(sizeOf(top).y,.02);
close(boundsOf(top).max.z,boundsOf(slab).max.z);
close(boundsOf(slab).max.x-boundsOf(top).max.x,.15);
close(boundsOf(top).max.y,mediaConsole.top);close(boundsOf(top).min.y-boundsOf(slab).max.y,.36);
assert.ok(boundsOf(top).min.z>boundsOf(slab).min.z+.70,'Oak extends on the right, seen from the sofa');
assert.equal(cabinet.children.filter(o=>o.name==='slate-upstand').length,2);
const shelves=cabinet.children.filter(o=>o.name==='slate-shelf');
assert.equal(shelves.length,2);
const sideWall=walls.find(w=>w.a[1]===742&&w.b[1]===742);
for(const part of cabinet.children.filter(o=>o.name.startsWith('slate-'))){
 close(boundsOf(part).min.x,mediaWallX);
 close(boundsOf(part).min.z,point(sideWall.a)[1]+sideWall.t/2);
}
for(const [i,shelf] of shelves.entries()){
 close(boundsOf(shelf).getCenter(new THREE.Vector3()).y,mediaShelves.levels[i]);
 assert.ok(boundsOf(shelf).max.z<television.centerZ-television.width/2,'Both shelves stay to the right of the TV');
}
const drawers=cabinet.children.filter(o=>o.name.startsWith('tv-drawer-'));
assert.equal(drawers.length,2,'A drawer on either side of the open bay');
for(const drawer of drawers){
 const front=drawer.getObjectByName('drawer-front');
 close(boundsOf(front).min.y,mediaBase.top);close(sizeOf(front).z,.896);
}
const manga=cabinet.getObjectByName('berserk-collection-1-43');
assert.equal(manga.parent,drawers[0],'Entire Berserk collection belongs to a single drawer');
assert.equal(manga.userData.volumes.length,43);
const books=new THREE.Box3().setFromObject(manga);
const floor=new THREE.Box3().setFromObject(drawers[0].getObjectByName('drawer-bottom'));
assert.ok(Math.abs(books.min.y-floor.max.y)<1e-6,'Books rest on the drawer floor');
assert.ok(books.max.x<floor.max.x&&books.min.x>floor.min.x&&books.min.z>floor.min.z&&books.max.z<floor.max.z,'Both rows fit inside the drawer');
const ray=new THREE.Raycaster();
const look=(x,y)=>{ray.set(cabinet.localToWorld(new THREE.Vector3(x,y,.8)),new THREE.Vector3(-1,0,0));return ray.intersectObject(cabinet,true);};
assert.equal(look(drawers[0].position.x,.18)[0].object.name,'drawer-front','Closed drawer conceals all books');
assert.equal(look(0,.18)[0].object.name,'oak-bay-back','Oak bay is clear of consoles and cables');
assert.equal(look(0,.32)[0].object.name,'oak-bay-back','Open equipment bay has a real oak back');
const tv=new THREE.Box3().setFromObject(station.getObjectByName('lg-c5-83'));
close(tv.getCenter(new THREE.Vector3()).z,boundsOf(top).getCenter(new THREE.Vector3()).z);
close(tv.getCenter(new THREE.Vector3()).y,1.18);
close(tv.min.y-boundsOf(top).max.y,.2095);
const [[eyeX,eyeZ],aim]=livingView;
const screen=boundsOf(station.getObjectByName('oled-screen'));
close(screen.getCenter(new THREE.Vector3()).y,1.18);
close(screen.min.z-boundsOf(top).min.z,boundsOf(top).max.z-screen.max.z);
for(const aspect of [16/9,1,9/16]){
 const camera=new THREE.PerspectiveCamera(65,aspect,.05,150);
 camera.position.set(eyeX,1.75,eyeZ);camera.lookAt(...aim);camera.updateMatrixWorld();
 for(const object of [screen,tv,boundsOf(top),boundsOf(cabinet.getObjectByName('oak-bay-back'))]){
  const mid=object.getCenter(new THREE.Vector3());
  close(mid.project(camera).x,0);
 }
}
assert.ok(Math.abs(tv.getCenter(new THREE.Vector3()).z-9.72)>.2,'TV is off the previous wall centre');
let triangles=0;
cabinet.traverse(o=>{
 assert.ok(!o.isLight);if(!o.isMesh)return;
 const b=new THREE.Box3().setFromObject(o),p=o.geometry.attributes.position;
 assert.ok(!b.intersectsBox(tv),'Cabinet clears the television');
 triangles+=(o.geometry.index?.count??p.count)/3*(o.count??1);
 for(let instance=0;instance<(o.count??1);instance++)for(let i=0;i<p.count;i++){
  const matrix=new THREE.Matrix4();if(o.isInstancedMesh)o.getMatrixAt(instance,matrix);
  const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix).applyMatrix4(o.matrixWorld);
  assert.ok(Number.isFinite(v.x+v.y+v.z)&&canStand(v.x,v.z,0),'Finite geometry clear of architecture');
  if(!o.name.startsWith('slate-'))assert.ok(intersects(mediaCollider,v.x,v.z,.00001),'Closed cabinet fits the shared collision bounds');
 }
 for(const name of ['desktop-pc','ps4-pro','steam-deck-docked','white-controller','grey-controller']){
  const device=new THREE.Box3().setFromObject(station.getObjectByName(name)).expandByScalar(-.0001);
  assert.ok(!b.intersectsBox(device),`${o.name} clears ${name}`);
 }
});
assert.ok(triangles<14000);
for(const id of ['1','2','3','4']){setKitchenCollisionVariant(id);assert.ok(canWalk(eyeX,eyeZ,.2));assert.equal(canWalk(mediaConsole.x,mediaConsole.z),false);assert.ok(canWalk(3.92,mediaConsole.z),'Closed front circulation stays open');}
const motion=cabinet.userData.controller;
const occluders=[];cabinet.traverse(o=>{if(o.isMesh)occluders.push(o);});
look(drawers[0].position.x,.18);
assert.equal(motion.pick(ray,occluders)?.id,'1','Drawer fronts can be clicked through the normal occlusion check');
const blocker=new THREE.Mesh(new THREE.BoxGeometry(4,1,.05),new THREE.MeshBasicMaterial());
blocker.position.set(3.8,.5,9.72);blocker.rotation.y=Math.PI/2;scene.add(blocker);scene.updateMatrixWorld(true);
assert.equal(motion.pick(ray,[...occluders,blocker]),null,'A wall in front prevents opening through it');
scene.remove(blocker);
freezeStaticTransforms(scene);
const initialBooks=books.clone(),initialPose=drawers[0].matrixWorld.clone();
motion.toggle('1');
for(let i=0;i<30;i++)motion.update(.05);
assert.ok(motion.state[0].open);
assert.ok(Math.abs(new THREE.Box3().setFromObject(manga).min.x-initialBooks.min.x-mediaConsole.drawerTravel)<1e-7,'Books travel with the drawer after transforms are frozen');
const drawerZ=mediaConsole.z-drawers[0].position.x;
assert.ok(motion.blocksPoint(3.8,drawerZ,.1,.20),'Open drawer blocks visitors and the robot');
assert.ok(!motion.blocksPoint(3.8,drawerZ,.1,.04),'The recessed base stays above the floor');
assert.ok(motion.blocksWhenOpen(3.8,drawerZ,.1,.20),'Robot planning reserves the opening area');
motion.toggle('1');
for(let i=0;i<30;i++)motion.update(.05);
assert.ok(drawers[0].matrixWorld.equals(initialPose),'Drawer returns to its exact closed pose');
assert.ok(!motion.blocksPoint(3.8,drawerZ,.1));
motion.toggle('1');
for(let i=0;i<30;i++)motion.update(.05,[{x:3.85,z:drawerZ,r:.20}]);
assert.ok(motion.state[0].obstructed&&!motion.state[0].open,'Drawer pauses before reaching an occupant');
for(let i=0;i<30;i++)motion.update(.05);
assert.ok(motion.state[0].open,'Drawer resumes once the obstacle leaves');
motion.toggle('2');
for(let i=0;i<30;i++)motion.update(.05);
assert.ok(motion.state.every(d=>d.open),'Both drawers operate independently');
console.log(`PASS: 225 cm console on a 60 cm deep oak base, centred TV, two metal shelves, two working drawers, concealed Berserk collection, raised oak and rubber pads, device support, collision and animation safety; ${triangles} triangles.`);
