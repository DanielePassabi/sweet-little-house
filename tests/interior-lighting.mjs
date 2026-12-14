import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createInteriorLighting,createCeiling,ceilingLayout,smartFixtures} from '../dist/interior-lighting.js';
import {rooms,HEIGHT,insidePolygon} from '../dist/model.js';
import {wallVolumes,unionSurface} from '../dist/wall-geometry.js';
import {optimizeLightingMaterials,efficientLightingChunk} from '../dist/lighting-performance.js';

const wallPaint=new THREE.MeshStandardMaterial({color:'#f6f5ef',roughness:.91});
const scene=new THREE.Scene(),system=createInteriorLighting(scene),roof=createCeiling();
assert.equal(smartFixtures.length,9);
assert.equal(new Set(smartFixtures.map(f=>f.id)).size,9);
const living=smartFixtures.filter(f=>f.room==='living');
assert.deepEqual(living.map(f=>f.id),['living-lounge','kitchen-table','kitchen-center']);
assert.ok(living.every(f=>f.smart&&f.size===.30&&f.intensity===13));
assert.equal(ceilingLayout.filter(f=>f.room==='hall').length,1);
// Measure against the actual partitions (including lintels), not the room outline.
const hallIndex=ceilingLayout.findIndex(f=>f.room==='hall');
const hall=ceilingLayout[hallIndex],wallsAtCeiling=wallVolumes().filter(v=>v.max[1]>=HEIGHT);
for(const [axis,cross,center,offset] of [[0,2,hall.x,hall.z],[2,0,hall.z,hall.x]]){
 const crossing=wallsAtCeiling.filter(v=>v.min[cross]<=offset&&offset<=v.max[cross]);
 const low=Math.max(...crossing.map(v=>v.max[axis]).filter(edge=>edge<center));
 const high=Math.min(...crossing.map(v=>v.min[axis]).filter(edge=>edge>center));
 assert.ok(Math.abs(center-(low+high)/2)<.001,'Hall lamp is centred between opposite wall faces');
}
for(const mesh of system.group.children.filter(o=>o.isInstancedMesh)){
 const matrix=new THREE.Matrix4();
 mesh.getMatrixAt(hallIndex,matrix);
 mesh.geometry.computeBoundingBox();
 const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
 for(const wall of wallsAtCeiling){
  const solid=new THREE.Box3(new THREE.Vector3(...wall.min),new THREE.Vector3(...wall.max));
  assert.ok(!bounds.intersectsBox(solid),`Hall ${mesh.name} clears all partitions`);
 }
}
assert.equal(system.lights.length,11);
const entry=system.lights.find(l=>l.name==='entry');
assert.ok(entry.position.x>8&&entry.position.z>11&&entry.position.z<12.2);
assert.equal(entry.shadow.mapSize.x,768);
assert.ok(system.lights.reduce((sum,l)=>sum+l.shadow.mapSize.x*l.shadow.mapSize.y,0)<=10*1024*1024,'Indoor shadow maps stay within the texel budget');
assert.equal(system.group.children.filter(o=>o.isInstancedMesh).length,3,'Frame, diffuser and backlight are instanced');
assert.ok(system.lights.every(l=>!l.shadow.autoUpdate&&l.shadow.needsUpdate),'Indoor shadows are rendered once');
for(const light of system.lights)light.shadow.needsUpdate=false;
system.setEnabled(false);system.setEnabled(true);
assert.ok(system.lights.every(l=>!l.shadow.needsUpdate),'Power and kelvin changes reuse cached geometry shadows');
system.invalidateShadows();assert.ok(system.lights.every(l=>l.shadow.needsUpdate),'Furniture/context changes refresh all indoor shadows');
for(const layout of ceilingLayout){
 const room=rooms.find(r=>r.id===layout.room);
 for(const dx of [-layout.size/2,layout.size/2])for(const dz of [-layout.size/2,layout.size/2])
  assert.ok(insidePolygon(layout.x+dx,layout.z+dz,room.polygon),`${layout.id} stays inside its room`);
}
scene.updateMatrixWorld(true);
for(const light of system.lights){
 assert.ok(light.position.y<HEIGHT&&light.position.y>HEIGHT-.10);
 assert.equal(light.target.position.x,light.position.x);assert.equal(light.target.position.z,light.position.z);
 assert.equal(light.target.position.y,0);assert.ok(light.angle<Math.PI/2,'No upward wall illumination');
 assert.ok(light.castShadow,'Walls must occlude every ceiling light');
 assert.ok(light.shadow.mapSize.x>=768,'Eye-level shadow detail within bounded budget');
 assert.ok(light.shadow.camera.near<light.position.y);
}
system.setLamp('all',{mode:'rgb',color:'#ea2863',brightness:40});
const ordinary=system.lights.find(l=>l.name==='utility');
assert.equal(ordinary.intensity,ordinary.userData.onIntensity);
assert.equal(entry.intensity,entry.userData.onIntensity);
for(const fixture of smartFixtures){
 const light=system.lights.find(l=>l.name===fixture.id);
 assert.equal(light.color.getHexString(),'ea2863');assert.equal(light.intensity,fixture.intensity*.4);
}
system.setLamp('hall',{on:false});
system.setLamp('bath1',{mode:'white',kelvin:2700});
const bath=system.lights.find(l=>l.name==='bath1'),red=bath.color.clone();
system.setLamp('bath1',{kelvin:6500});assert.ok(bath.color.b>red.b);
assert.equal(system.lights.find(l=>l.name==='hall').intensity,0);
const saved=system.state;
system.setEnabled(false);assert.ok(system.lights.every(l=>l.intensity===0));
system.setEnabled(true);assert.deepEqual(system.state,saved);
const restored=createInteriorLighting(new THREE.Scene());
restored.restore({lamps:{'kitchen-peninsula':{brightness:33},'kitchen-sink':{brightness:66}}});
assert.equal(restored.state.lamps['living-lounge'].brightness,33);
assert.equal(restored.state.lamps['kitchen-center'].brightness,66);
restored.restore(JSON.parse(JSON.stringify(saved)));
assert.deepEqual(restored.state,saved);
restored.restore({lamps:{hall:{brightness:1000,mode:'invalid',color:'oops'},bath1:null}});
assert.deepEqual(restored.state.lamps.hall,{...saved.lamps.hall,brightness:100});
for(const light of system.lights)light.shadow.needsUpdate=false;
const intensities=system.lights.map(l=>l.intensity),fixtureMeshes=system.group.children.filter(o=>o.isInstancedMesh);
system.setFixturesVisible(false);
assert.equal(system.state.fixturesVisible,false);assert.ok(fixtureMeshes.every(m=>!m.visible));
assert.ok(system.group.visible&&system.lights.every(l=>l.visible),'Hiding fixtures does not hide their light sources');
assert.deepEqual(system.lights.map(l=>l.intensity),intensities,'Light output is independent of fixture visibility');
system.setEnabled(false);system.setEnabled(true);
assert.ok(fixtureMeshes.every(m=>!m.visible),'Power and temperature preserve hidden fixtures');
system.setFixturesVisible(true);assert.ok(fixtureMeshes.every(m=>m.visible));
assert.ok(system.lights.every(l=>!l.shadow.needsUpdate),'Fixture visibility reuses existing shadow maps');

roof.geometry.computeBoundingBox();
assert.ok(roof.material.color.equals(wallPaint.color));
assert.equal(roof.material.roughness,wallPaint.roughness);
assert.equal(roof.material.emissive.getHex(),0,'Plaster does not emit light');
const sky=new THREE.HemisphereLight('#e4f1ff','#b9ad94',0);
const bounce=()=>{roof.userData.updateBounce(sky,system.lights);return roof.material.lightMap.image.data.slice();};
system.setEnabled(false);
const dark=bounce();
assert.ok(dark.every((v,i)=>i%4===3||v===0),'No bounce without a source');
system.setEnabled(true);system.setLamp('all',{mode:'white',kelvin:3000});const warmMap=bounce();
system.setLamp('all',{kelvin:4000});const coolMap=bounce();
assert.ok(warmMap.some((v,i)=>i%4===0&&v>0&&warmMap[i+2]<coolMap[i+2]),'Reflected fixture light follows its temperature');
system.setEnabled(false);sky.intensity=.8;
assert.ok(bounce().some((v,i)=>i%4===2&&v>0),'Daylight reaches the plaster with the lamps off');
assert.ok(Math.abs(roof.geometry.boundingBox.min.y-HEIGHT)<1e-6,'Interior height remains exactly 2.60 m');
assert.ok(roof.castShadow&&roof.receiveShadow);
roof.updateMatrixWorld();
const ray=new THREE.Raycaster(new THREE.Vector3(5.6,1.75,10),new THREE.Vector3(0,1,0));
const underside=ray.intersectObject(roof)[0];assert.ok(underside,'Closed ceiling visible from below');
assert.ok(Math.abs(underside.point.y-HEIGHT)<1e-6);assert.ok(underside.face.normal.y<-.99,'Underside normal faces into the room');

// Aim at solid partitions. The centred hall target aligns with the living-room
// doorway, so test its lintel above the 2.10 m opening.
const surface=unionSurface(wallVolumes()),geometry=new THREE.BufferGeometry();
geometry.setAttribute('position',new THREE.Float32BufferAttribute(surface.faces.flat(),3));
const partitions=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));partitions.updateMatrixWorld();
for(const [source,destination] of [['room3','bath1'],['bath1','room2'],['bath2','bedroom'],['living-lounge','hall']]){
 const from=system.lights.find(l=>l.name===source).position;
 const to=system.lights.find(l=>l.name===destination).position.clone();to.y=destination==='hall'?2.30:1;
 const direction=to.clone().sub(from);ray.set(from,direction.clone().normalize());ray.far=direction.length();
 assert.ok(ray.intersectObject(partitions).length>0,`${source} cannot shine through the partition into ${destination}`);
}
// Exercise the extension against the actual bundled Three.js chunks, preserving
// existing material hooks and the directional sun's original filtering.
const material=new THREE.MeshStandardMaterial();let originalHookCalled=false;
material.onBeforeCompile=shader=>{originalHookCalled=true;shader.uniforms.custom={value:1};};
const testScene=new THREE.Scene();testScene.add(new THREE.Mesh(new THREE.BoxGeometry(),material));
testScene.add(new THREE.Mesh(new THREE.BoxGeometry(),material));
assert.equal(optimizeLightingMaterials(testScene),1,'Shared material is patched once');
const key=material.customProgramCacheKey();assert.equal(optimizeLightingMaterials(testScene),0);assert.equal(material.customProgramCacheKey(),key);
const shader={uniforms:{},fragmentShader:'#include <shadowmap_pars_fragment>\n#include <lights_fragment_begin>'};
material.onBeforeCompile(shader,null);assert.ok(originalHookCalled);assert.equal(shader.uniforms.custom.value,1);
assert.equal((shader.fragmentShader.match(/texture2DCompare\(map,/g)||[]).length,9,'Smooth indoor filter stays below the standard 16 depth reads');
assert.ok(shader.fragmentShader.includes('getIndoorShadow( spotShadowMap'));
assert.ok(shader.fragmentShader.includes('if(directLight.visible && litFace)'));
// Match the renderer's unrolling, which removes each loop's enclosing scope.
const expanded=efficientLightingChunk().replaceAll('NUM_SPOT_LIGHTS','12').replace(
 /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g,
 (_,start,end,body)=>Array.from({length:Number(end)-Number(start)},()=>body).join('\n'));
assert.equal((expanded.match(/bool litFace/g)||[]).length,1,'Unrolled lights share one declaration');
assert.equal((expanded.match(/if\(directLight.visible && litFace\)/g)||[]).length,12,'Every light retains its guard');
const originalChunk=THREE.ShaderChunk.lights_fragment_begin,dirStart='#if ( NUM_DIR_LIGHTS > 0 )';
assert.equal(efficientLightingChunk().split(dirStart)[1],originalChunk.split(dirStart)[1],'Sun/indirect lighting remains identical');
console.log('PASS: room-contained square fixtures, cached shadows and invalidation, shared shader extension, unchanged sun filter, switching/kelvin and closed ceiling at 2.60 m.');
