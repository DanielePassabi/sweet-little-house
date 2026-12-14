import * as THREE from './vendor/three.module.js';
import {HEIGHT,footprint,insidePolygon,point,rooms} from './model.js';

// Positions in metres. The hall fitting is halfway along the corridor,
// midway between the finished faces of its side walls at that point.
export const smartFixtures=[
 {id:'living-lounge',label:'Salotto · divano e TV',room:'living',x:5.45,z:9.9,intensity:13},
 {id:'kitchen-table',label:'Cucina · tavolo',room:'living',x:4.35,z:13.10,intensity:13},
 {id:'kitchen-center',label:'Cucina · zona lavoro',room:'living',x:8.10,z:13.65,intensity:13},
 {id:'hall',label:'Disimpegno',room:'hall',x:3.623,z:5.860,intensity:13},
 {id:'bedroom',label:'Camera matrimoniale',room:'bedroom',x:6.0,z:3.0,intensity:13},
 {id:'room2',label:'Camera 2',room:'room2',x:2.0,z:1.6,intensity:13},
 {id:'room3',label:'Camera 3',room:'room3',x:1.48,z:6.72,intensity:12},
 {id:'bath1',label:'Bagno 1',room:'bath1',x:1.28,z:4.14,intensity:10},
 {id:'bath2',label:'Bagno 2',room:'bath2',x:6.66,z:6.55,intensity:10}
].map(fixture=>({...fixture,size:.30,smart:true}));
export const ceilingLayout=[...smartFixtures,
 {id:'utility',room:'utility',x:1.28,z:9.50,size:.32,intensity:9},
 // Approximate ceiling cable visible in Soggiorno (2). Ordinary master switch.
 {id:'entry',room:'living',x:8.60,z:11.62,size:.22,intensity:6}
];
const defaults={on:true,brightness:100,mode:'white',kelvin:3000,color:'#ff9966'};

function updateSettings(state,patch){
 if(!patch||typeof patch!=='object')return;
 if(typeof patch.on==='boolean')state.on=patch.on;
 if(Number.isFinite(patch.brightness))state.brightness=THREE.MathUtils.clamp(Math.round(patch.brightness),1,100);
 if(Number.isFinite(patch.kelvin))state.kelvin=THREE.MathUtils.clamp(Math.round(patch.kelvin),2700,6500);
 if(typeof patch.color==='string'&&/^#[a-f0-9]{6}$/i.test(patch.color))state.color=patch.color.toLowerCase();
 if(['rgb','white'].includes(patch.mode))state.mode=patch.mode;
}

// Display white points at the endpoints and former warm/neutral presets.
function lampColor(state){
 if(state.mode==='rgb')return new THREE.Color(state.color);
 const stops=[[2700,'#ffc18c'],[3000,'#ffd1a0'],[4000,'#fff1df'],[6500,'#f5f8ff']];
 for(let i=1;i<stops.length;i++){
  const [k,c]=stops[i],[prev,pc]=stops[i-1];
  if(state.kelvin<=k)return new THREE.Color(pc).lerp(new THREE.Color(c),(state.kelvin-prev)/(k-prev));
 }
}

export function createWallPaint(){
 return new THREE.MeshStandardMaterial({color:'#f6f5ef',roughness:.91});
}

export function createCeiling(){
 const shape=new THREE.Shape();
 footprint.map(point).forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 // A closed shadow occluder above the unchanged 2.60 m underside. Unlike the
 // old coplanar, upward-facing sheet, its bottom has a true downward normal.
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:false,steps:1});
 geometry.rotateX(-Math.PI/2);geometry.translate(0,HEIGHT,0);
 const material=createWallPaint();material.shadowSide=THREE.FrontSide;
 // Map diffuse light reflected from the walls and floor back onto the plaster.
 // The small linear RGB map changes only when the lighting settings change.
 geometry.computeBoundingBox();
 const bounds=geometry.boundingBox,span=bounds.getSize(new THREE.Vector3());
 const width=Math.ceil(span.x*4),height=Math.ceil(span.z*4),data=new Uint8Array(width*height*4);
 const map=new THREE.DataTexture(data,width,height);
 map.minFilter=map.magFilter=THREE.LinearFilter;
 material.lightMap=map;
 const {position,uv}=geometry.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)-bounds.min.x)/span.x,(position.getZ(i)-bounds.min.z)/span.z);
 const samples=Array.from({length:width*height},(_,i)=>{
  const x=bounds.min.x+(i%width+.5)*span.x/width,z=bounds.min.z+(Math.floor(i/width)+.5)*span.z/height;
  const room=rooms.find(r=>insidePolygon(x,z,r.polygon));
  const fixtures=ceilingLayout.flatMap((f,index)=>f.room===room?.id?[index]:[]);
  // The Bergamin pendant is an additional source in the living area.
  if(room?.id==='living')fixtures.push(ceilingLayout.length);
  return {x,z,fixtures};
 });
 const roof=new THREE.Mesh(geometry,material);roof.name='closed-ceiling';
 roof.castShadow=true;roof.receiveShadow=true;
 roof.userData.updateBounce=(sky,lights)=>{
  // The hemisphere already supplies the ground component to a downward face.
  // Nearby walls return a mixture of that light and the cooler sky component.
  const daylight=sky.color.clone().lerp(sky.groundColor,.5).multiplyScalar(.86)
   .sub(sky.groundColor).multiplyScalar(sky.intensity);
  const tint=new THREE.Color();
  samples.forEach(({x,z,fixtures},i)=>{
   tint.copy(daylight);
   for(const index of fixtures){
    const light=lights[index];
    if(!light)continue;
    const dx=x-light.position.x,dz=z-light.position.z;
    const strength=light.intensity*.002/(1+(dx*dx+dz*dz)*.35);
    tint.r+=light.color.r*strength;tint.g+=light.color.g*strength;tint.b+=light.color.b*strength;
   }
   data[i*4]=Math.round(255*THREE.MathUtils.clamp(tint.r,0,1));
   data[i*4+1]=Math.round(255*THREE.MathUtils.clamp(tint.g,0,1));
   data[i*4+2]=Math.round(255*THREE.MathUtils.clamp(tint.b,0,1));
   data[i*4+3]=255;
  });
  map.needsUpdate=true;
 };
 return roof;
}

export function createInteriorLighting(scene){
 const group=new THREE.Group();group.name='ceiling-luminaires';scene.add(group);
 const frameMaterial=new THREE.MeshStandardMaterial({color:'#e5e5e1',roughness:.7,metalness:.08});
 // Rounded square moulding, with the rear luminous band just below the ceiling.
 const outline=new THREE.Shape(),r=.055,h=.5;
 outline.moveTo(-h+r,-h);outline.lineTo(h-r,-h);outline.quadraticCurveTo(h,-h,h,-h+r);
 outline.lineTo(h,h-r);outline.quadraticCurveTo(h,h,h-r,h);
 outline.lineTo(-h+r,h);outline.quadraticCurveTo(-h,h,-h,h-r);
 outline.lineTo(-h,-h+r);outline.quadraticCurveTo(-h,-h,-h+r,-h);
 const unit=new THREE.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:4});
 unit.translate(0,0,-.5);unit.rotateX(Math.PI/2);
 const count=ceilingLayout.length;
 const luminous=new THREE.MeshBasicMaterial({color:0xffffff});
 const bodies=new THREE.InstancedMesh(unit,frameMaterial,count);
 const diffusers=new THREE.InstancedMesh(new THREE.ShapeGeometry(outline,4),luminous,count);
 const rims=new THREE.InstancedMesh(unit,luminous,smartFixtures.length);
 bodies.name='square-ceiling-frames';diffusers.name='square-ceiling-diffusers';rims.name='rgbic-perimeters';
 bodies.receiveShadow=true;group.add(bodies,diffusers,rims);
 const dummy=new THREE.Object3D(),lights=[];
 const settings=Object.fromEntries(smartFixtures.map(f=>[f.id,{...defaults}]));
 let enabled=true,fixturesVisible=true;
 ceilingLayout.forEach((layout,i)=>{
  const depth=layout.smart ? .05 : .06;
  dummy.rotation.set(0,0,0);dummy.position.set(layout.x,HEIGHT-depth/2,layout.z);dummy.scale.set(layout.size,depth,layout.size);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);
  if(layout.smart){
   dummy.position.y=HEIGHT-.012;dummy.scale.set(.302,.009,.302);dummy.updateMatrix();rims.setMatrixAt(i,dummy.matrix);
  }
  dummy.rotation.x=Math.PI/2;dummy.position.y=HEIGHT-depth-.001;dummy.scale.set(layout.size-.018,layout.size-.018,1);dummy.updateMatrix();diffusers.setMatrixAt(i,dummy.matrix);
  const light=new THREE.SpotLight(0xffffff,layout.intensity,7,Math.PI*.38,.62,2);
  light.name=layout.id;light.position.set(layout.x,HEIGHT-.075,layout.z);light.target.position.set(layout.x,0,layout.z);
  // Use smaller shadow maps for the nearby kitchen and dining fixtures.
  const resolution=layout.id.startsWith('kitchen-')||layout.id==='entry'?768:1024;
  light.castShadow=true;light.shadow.mapSize.set(resolution,resolution);
  // Sun/view changes must not rebuild unchanged indoor shadow maps.
  light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
  light.shadow.camera.near=.05;light.shadow.camera.far=7;
  light.shadow.bias=-.00004;light.shadow.normalBias=.003;
  light.userData.onIntensity=layout.intensity;group.add(light,light.target);lights.push(light);
 });
 for(const mesh of [bodies,diffusers,rims]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();}
 // The Bergamin pendant has its own warm source, switched by the master control.
 const pendantLight=new THREE.SpotLight(lampColor(defaults),3.6,7,Math.PI*.38,.62,2);
 pendantLight.name='bergamin-pendant';pendantLight.castShadow=true;
 pendantLight.shadow.mapSize.set(768,768);pendantLight.shadow.autoUpdate=false;
 pendantLight.shadow.camera.near=.05;pendantLight.shadow.camera.far=7;
 pendantLight.shadow.bias=-.00004;pendantLight.shadow.normalBias=.003;
 const pendantMaterial=new THREE.MeshStandardMaterial({color:'#fffaf1',roughness:1,emissive:pendantLight.color});
 let kitchenPendant=null;
 function refresh(){
  ceilingLayout.forEach((layout,i)=>{
   const state=settings[layout.id]??defaults,light=lights[i];
   const level=enabled&&state.on?state.brightness/100:0;
   light.color.copy(lampColor(state));light.intensity=layout.intensity*level;
   const glow=light.color.clone().multiplyScalar(1.65*level).addScalar(.08);
   diffusers.setColorAt(i,glow);
   if(layout.smart)rims.setColorAt(i,glow);
  });
  pendantLight.intensity=enabled?3.6:0;
  pendantMaterial.emissiveIntensity=enabled?1.4:0;
  diffusers.instanceColor.needsUpdate=rims.instanceColor.needsUpdate=true;
 }
 refresh();
 return {group,lights,
  setKitchenPendant(pendant){
   if(kitchenPendant===pendant)return;
   if(kitchenPendant){
    group.remove(pendantLight,pendantLight.target);lights.pop();
   }
   kitchenPendant=pendant??null;
   if(!kitchenPendant)return;
   kitchenPendant.visible=fixturesVisible;
   kitchenPendant.getObjectByName('pendant-diffuser').material=pendantMaterial;
   pendantLight.position.copy(kitchenPendant.position);pendantLight.position.y-=.012;
   pendantLight.target.position.set(pendantLight.position.x,0,pendantLight.position.z);
   group.add(pendantLight,pendantLight.target);lights.push(pendantLight);
   for(const object of [pendantLight,pendantLight.target]){object.updateMatrix();object.updateMatrixWorld(true);}
   pendantLight.shadow.needsUpdate=true;
  },
  setFixturesVisible(visible){
   fixturesVisible=!!visible;bodies.visible=diffusers.visible=rims.visible=fixturesVisible;
   if(kitchenPendant)kitchenPendant.visible=fixturesVisible;
  },
  invalidateShadows(){for(const light of lights)light.shadow.needsUpdate=true;},
  setEnabled(on){enabled=!!on;refresh();},
  setLamp(id,patch){
   const targets=id==='all'?Object.values(settings):[settings[id]];
   for(const state of targets)if(state)updateSettings(state,patch);
   refresh();
  },
  restore(saved){
   if(typeof saved?.enabled==='boolean')enabled=saved.enabled;
   const lamps=saved?.lamps;
   // Carry settings from the two kitchen points in the previous preview.
   updateSettings(settings['living-lounge'],lamps?.['kitchen-peninsula']);
   updateSettings(settings['kitchen-center'],lamps?.['kitchen-sink']);
   for(const {id} of smartFixtures)updateSettings(settings[id],lamps?.[id]);
   refresh();
  },
  get state(){return {enabled,fixturesVisible,fixtureCount:lights.length,lamps:structuredClone(settings)};}
 };
}
