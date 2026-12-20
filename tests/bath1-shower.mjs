import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createBath1Shower} from '../dist/bath1-shower.js';
import {bath1Shower as layout,bath1ShowerCollider} from '../dist/bath1-shower-layout.js';
import {createWindows,windowLeafPose,windowTouches} from '../dist/windows.js';
import {canWalk,intersects} from '../dist/furniture-collisions.js';
import {canStand,HEIGHT} from '../dist/model.js';

const scene=new THREE.Scene(),material=new THREE.MeshStandardMaterial(),glass=new THREE.MeshPhysicalMaterial({transparent:true}),cube=new THREE.BoxGeometry(1,1,1);
const box=(w,h,d,m,x,y,z,parent)=>{const mesh=new THREE.Mesh(cube,m);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
const shower=createBath1Shower(scene,box,{ceramic:material,metal:material,dark:material,glass});
const system=createWindows(scene),window=system.windows.find(w=>w.layout.roomId==='bath1'),d=window.layout;
assert.equal(window.leaves.length,1,'Bath 1 has one full-width sash');
assert.ok(system.windows.filter(w=>!['bath1','living'].includes(w.layout.roomId)).every(w=>w.leaves.length===2),'Other bedroom windows keep two leaves');
const closed=windowLeafPose(d,0,0),open=windowLeafPose(d,0,1);
assert.ok(closed.dz>.999&&closed.z<d.z+d.width/2,'Hinge is on the right when facing the window from inside');
assert.ok(open.dx>.999&&Math.abs(open.dz)<1e-8,'Open sash is perpendicular to the window wall, parallel to the right wall');
assert.ok(open.width>.68,'Single sash spans the full clear opening');
const handle=window.leaves[0].getObjectByName('white-window-handle'),handlePosition=new THREE.Vector3();handle.getWorldPosition(handlePosition);
assert.ok(handlePosition.z>d.z+d.width/2,'Handle is on the left when closed');
const panes=[];shower.traverse(o=>{if(o.isMesh&&o.material===glass)panes.push(o);});
assert.equal(panes.length,1,'Walk-in has exactly one fixed glass pane');
const panelBounds=new THREE.Box3().setFromObject(panes[0]);
assert.ok(panelBounds.min.z>4.09&&panelBounds.max.z<5.10,'Glass protects the left end, leaving the right entrance open');
assert.ok(layout.glass.start-layout.tray.start>.90,'Right entrance is over 90 cm wide');
assert.ok(intersects(bath1ShowerCollider,layout.glass.x,4.6,.01),'Walking collision follows the glass');
const head=shower.getObjectByName('left-wall-rain-head'),mixer=shower.getObjectByName('left-wall-mixer'),drain=shower.getObjectByName('left-offset-linear-drain');
assert.ok(mixer.position.z>5.04&&head.position.z>4.6,'Shower comes from the left side wall');
assert.ok(drain.position.z>4.9,'Drain is offset to the left wet end');
assert.ok(Math.abs(drain.position.x-(layout.tray.back+layout.tray.front)/2)<1e-8,'Drain runs across the tray near the left wall');
const boundsFor=name=>shower.children.filter(o=>o.name===name).map(o=>new THREE.Box3().setFromObject(o)).sort((a,b)=>b.max.y-a.max.y);
const rods=boundsFor('glass-brace'),[plate]=boundsFor('brace-ceiling-plate'),clamps=boundsFor('brace-glass-clamp'),jaws=boundsFor('brace-clamp-jaw');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
assert.equal(shower.getObjectByName('brace-wall-plate'),undefined);
assert.equal(rods.length,2);assert.equal(clamps.length,2);assert.equal(jaws.length,4);
close(plate.max.y,HEIGHT);
const axis=plate.getCenter(new THREE.Vector3());
close(axis.x,layout.glass.x);
for(const [i,rod] of rods.entries()){
 const clamp=clamps[i],center=rod.getCenter(new THREE.Vector3());
 close(center.x,axis.x);close(center.z,axis.z);
 close(rod.max.y,i===0?plate.min.y:clamps[i-1].min.y);
 close(rod.min.y,clamp.max.y);
 assert.ok(rod.max.z<panelBounds.min.z&&rod.min.z>=clamp.min.z,'Stay follows the free right edge outside the pane');
 close(clamp.max.z,panelBounds.min.z);
 assert.ok(clamp.max.y<panelBounds.max.y,'Side clamps leave the top edge free');
 const pair=jaws.filter(j=>Math.abs(j.max.y-clamp.max.y)<1e-6).sort((a,b)=>a.min.x-b.min.x);
 assert.equal(pair.length,2);
 close(pair[0].max.x,panelBounds.min.x);close(pair[1].min.x,panelBounds.max.x);
 for(const jaw of pair){
  close(jaw.min.z,clamp.max.z);close(jaw.min.y,clamp.min.y);
  assert.ok(jaw.max.z>panelBounds.min.z&&jaw.max.z<panelBounds.max.z);
 }
}
const probeZ=clamps[1].min.z+.002;
assert.ok(!canWalk(axis.x,probeZ,.001),'The lower clamp blocks head contact');
assert.ok(canWalk(axis.x,probeZ,.001,1.6),'The floor beneath the clamps stays clear');
shower.traverse(o=>{if(!o.isMesh)return;
 const bounds=new THREE.Box3().setFromObject(o);
 assert.ok(bounds.min.y>=0&&bounds.max.y<=(['glass-brace','brace-ceiling-plate'].includes(o.name)?HEIGHT+1e-6:2.2));
 for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z])assert.ok(canStand(x,z,0),`${o.name} clears masonry`);
});
// Test every sash component, including the projecting handle, throughout its swing.
const obstacles=shower.children.map(o=>new THREE.Box3().setFromObject(o));
const boxDistance=(a,b)=>Math.hypot(...['x','y','z'].map(axis=>Math.max(0,a.min[axis]-b.max[axis],b.min[axis]-a.max[axis])));
let clearance=Infinity;
for(let step=0;step<=180;step++){
 window.leaves[0].rotation.y=windowLeafPose(d,0,step/180).angle;window.leaves[0].updateMatrix();window.root.updateMatrixWorld(true);
 window.leaves[0].traverse(o=>{if(!o.isMesh)return;const bounds=new THREE.Box3().setFromObject(o);
  for(const obstacle of obstacles){assert.ok(!bounds.intersectsBox(obstacle),'Full window sweep clears glass, brace, showerhead and fittings');clearance=Math.min(clearance,boxDistance(bounds,obstacle));}
 });
}
assert.ok(clearance>.05,`Window retains a margin to shower fittings: ${clearance}`);
for(let x=1.05;x>=.4;x-=.025){assert.ok(canWalk(x,3.8),'Open side admits the visitor');assert.ok(!windowTouches(d,1,x,3.8,.18),'Fully open window leaves the entrance route clear');}
for(let z=3.8;z<=4.75;z+=.025){assert.ok(canWalk(.4,z),'Visitor can reach the showerhead');assert.ok(!windowTouches(d,1,.4,z,.18),'Open sash clears the wet-area route');}
console.log(`PASS: single right-hinged sash, one ceiling-braced walk-in screen, left-wall shower and drain, open entrance and full swing clearance of at least ${(clearance*100).toFixed(1)} cm in this indicative model.`);
