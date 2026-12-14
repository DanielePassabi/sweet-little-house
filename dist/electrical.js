import * as THREE from './vendor/three.module.js';
import {electricalGroups} from './electrical-layout.js?v=20261214-2';

// One bevelled profile for the moulded plastic, one disc for sockets and LEDs.
// Both are drawn in batches, with colours per instance.
function roundedProfile(){
 const path=new THREE.Shape();
 path.moveTo(-.42,-.5);
 path.lineTo(.42,-.5);path.quadraticCurveTo(.5,-.5,.5,-.42);
 path.lineTo(.5,.42);path.quadraticCurveTo(.5,.5,.42,.5);
 path.lineTo(-.42,.5);path.quadraticCurveTo(-.5,.5,-.5,.42);
 path.lineTo(-.5,-.42);path.quadraticCurveTo(-.5,-.5,-.42,-.5);
 const g=new THREE.ExtrudeGeometry(path,{depth:.7,curveSegments:2,bevelSegments:1,bevelSize:.02,bevelThickness:.15});
 g.center();return g;
}

export function createElectricalFixtures(parent){
 const root=new THREE.Group();root.name='electrical-fixtures';parent.add(root);
 const plastic=new THREE.MeshStandardMaterial({roughness:.48});
 const bodies=[],discs=[];
 const ivory='#f8f6f0',edge='#414545',seam='#858682',dark='#202427';
 for(const group of electricalGroups){
  const angle=Math.atan2(group.nx,group.nz);
  for(const p of group.plates){
   const pose=new THREE.Matrix4().makeRotationY(angle).setPosition(p.x,p.y,p.z);
   // Component dimensions and offsets in millimetres, local +Z faces the room.
   function block(w,h,d,x,y,z,color,tilt=0){
    const m=new THREE.Matrix4().makeRotationX(tilt).scale(new THREE.Vector3(w/1000,h/1000,d/1000));
    m.setPosition(x/1000,y/1000,z/1000);
    bodies.push({matrix:m.premultiply(pose),color});
   }
   function dot(r,x,y,z,color){
    const m=new THREE.Matrix4().makeScale(r/1000,r/1000,1).setPosition(x/1000,y/1000,z/1000);
    discs.push({matrix:m.premultiply(pose),color});
   }
   if(p.type==='intercom'){
    block(122,170,16,0,0,8,seam);
    block(128,176,17,0,0,20,ivory);
    block(87,65,2,0,32,29,edge);
    block(78,56,1,0,32,30,'#202d35');
    for(let i=-2;i<=2;i++){
     block(14,9,2,19*i,-26,29,'#deddd8');
     dot(1.6,19*i,-26,30.5,i===2?'#379b96':seam);
    }
    for(let i=-4;i<=4;i++)block(2,12,1,5*i,-56,28.5,seam);
    continue;
   }
   const upright=p.type==='vertical',w=upright?77:116,h=upright?180:78;
   block(w,h,5,0,0,2.5,edge);
   block(w-2,h-2,6,0,0,7,'#e3e1da');
   if(p.type==='blank'){
    for(const x of [-43,43])dot(1.6,x,0,10.5,seam);
    continue;
   }
   block(upright?53:76,upright?154:48,2,0,0,10,edge);
   if(p.type==='switch'){
    for(const x of [-24,0,24])block(22.8,44,5,x,0,13,ivory,-.07);
   }else if(p.type==='round'||upright){
    if(!upright)block(23,44,3,-24.5,0,12,ivory);
    for(const y of upright?[-50,0,50]:[0]){
     const x=upright?0:12;
     block(47,45,4,x,y,13,ivory);
     dot(19,x,y,15.2,seam);dot(17,x,y,15.5,'#d7d4cb');
     for(const dx of [-9.5,9.5])dot(2.6,x+dx,y,16,dark);
    }
   }else{
    block(72,44,3,0,0,12,ivory);
    if(p.type==='port'){
     dot(8,0,0,14,seam);dot(5,0,0,14.5,dark);
    }else{
     for(const x of [-12,12])block(1,43,.5,x,0,13.6,'#cac9c1');
     for(const y of [-10,0,10])dot(2.7,0,y,14,dark);
    }
   }
  }
 }
 for(const [items,geometry,name] of [[bodies,roundedProfile(),'plates'],[discs,new THREE.CircleGeometry(1,16),'contacts']]){
  const mesh=new THREE.InstancedMesh(geometry,plastic,items.length);
  items.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(color));});
  mesh.name=name;mesh.receiveShadow=true;root.add(mesh);
 }
 return root;
}
