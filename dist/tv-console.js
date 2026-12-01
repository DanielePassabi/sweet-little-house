import * as THREE from './vendor/three.module.js';
import {createBerserkCollection} from './berserk-books.js?v=20261130-2';
import {mediaConsole as layout,television as tv,dockCableHole} from './media-layout.js?v=20261130-2';

// Local X runs left to right from the sofa; +Z is the direction drawers open.
export function createTVConsole(parent,box){
 const root=new THREE.Group();root.name='taupe-tv-console';root.position.set(layout.x,0,layout.z);root.rotation.y=Math.PI/2;parent.add(root);
 const lacquer=new THREE.MeshStandardMaterial({color:'#8d857a',roughness:.72});
 const interior=new THREE.MeshStandardMaterial({color:'#b2aaa0',roughness:.88});
 const trim=new THREE.MeshStandardMaterial({color:'#bdb9b0',roughness:.38,metalness:.65});
 const dark=new THREE.MeshStandardMaterial({color:'#343330',roughness:.9});
 const block=(parent,name,w,h,d,m,x,y,z)=>{
  const mesh=box(w,h,d,m,x,y,z,parent);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;return mesh;
 };
 const part=(name,geometry,material,x,y,z)=>{
  const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
 };
 const half=layout.width/2,rear=-layout.depth/2,moduleWidth=layout.width/2;
 const bottom=.03,topBottom=layout.top-.024,bodyHeight=topBottom-bottom;
 const holeX=dockCableHole.x-(tv.centerZ-layout.z),holeZ=dockCableHole.z-(layout.x-tv.frontX);
 for(const side of [-1,1]){
  const center=side*(moduleWidth/2+.00075),w=moduleWidth-.0015;
  const outline=new THREE.Shape();
  outline.moveTo(-w/2,rear);outline.lineTo(w/2,rear);outline.lineTo(w/2,-rear);outline.lineTo(-w/2,-rear);outline.closePath();
  if(Math.abs(holeX-center)<w/2){
   const opening=new THREE.Path();opening.absarc(holeX-center,holeZ,dockCableHole.radius,0,Math.PI*2,true);outline.holes.push(opening);
  }
  const top=new THREE.ExtrudeGeometry(outline,{depth:.024,bevelEnabled:false,steps:1,curveSegments:16});
  top.rotateX(Math.PI/2);part('lacquered-module-top',top,lacquer,center,layout.top,0);
  block(root,'recessed-plinth',w-.10,bottom,layout.depth-.08,dark,center,bottom/2,-.01);
  block(root,'module-base',w,.018,layout.depth-.024,lacquer,center,bottom+.009,-.012);
  for(const end of [-1,1])block(root,'module-side',.018,bodyHeight,layout.depth-.020,lacquer,center+end*(w/2-.009),(bottom+topBottom)/2,-.010);
  block(root,'drawer-divider',.018,bodyHeight,layout.depth-.045,interior,center,(bottom+topBottom)/2,-.0225);
 }
 const back=new THREE.Shape();
 back.moveTo(-half+.018,bottom);back.lineTo(half-.018,bottom);back.lineTo(half-.018,topBottom);back.lineTo(-half+.018,topBottom);back.closePath();
 for(const [x,y,r] of [[tv.centerZ-layout.z,.34,.025],[holeX,dockCableHole.rearY,dockCableHole.radius]]){
  const hole=new THREE.Path();hole.absarc(x,y,r,0,Math.PI*2,true);back.holes.push(hole);
 }
 part('rear-panel-with-cable-holes',new THREE.ExtrudeGeometry(back,{depth:.012,bevelEnabled:false,curveSegments:16}),interior,0,0,rear);
 const drawerWidth=layout.width/4,frontTop=topBottom-.014,drawers=[];
 for(let index=0;index<4;index++){
  const drawer=new THREE.Group();drawer.name='tv-drawer-'+(index+1);drawer.position.x=-half+(index+.5)*drawerWidth;root.add(drawer);
  const front=block(drawer,'drawer-front',drawerWidth-.006,frontTop-.05,.020,lacquer,0,(frontTop+.05)/2,.230);
  block(drawer,'drawer-grip-shadow',drawerWidth-.016,.008,.006,dark,0,topBottom-.004,.224);
  block(drawer,'drawer-handle',drawerWidth-.016,.004,.003,trim,0,topBottom-.009,.238);
  block(drawer,'drawer-bottom',.615,.014,.385,interior,0,.059,-.0075);
  for(const side of [-1,1])block(drawer,'drawer-side',.012,.23,.385,interior,side*(.615/2-.006),.181,-.0075);
  block(drawer,'drawer-back',.591,.23,.012,interior,0,.181,-.194);
  if(index===0)createBerserkCollection(drawer);
  drawer.traverse(object=>{object.userData.dynamicFurniture=true;});
  drawers.push({id:String(index+1),object:drawer,front,progress:0,target:0,obstructed:false});
 }
 const ease=p=>p*p*(3-2*p);
 const visible=object=>{for(;object;object=object.parent)if(!object.visible)return false;return true;};
 function touches(drawer,progress,{x,z,r=.20,top=Infinity,bottom=0}){
  if(top<.05||bottom>topBottom)return false;
  const front=layout.x+layout.depth/2+layout.drawerTravel*ease(progress);
  const centerZ=layout.z-drawer.object.position.x;
  const dx=x-THREE.MathUtils.clamp(x,layout.x-layout.depth/2,front);
  const dz=z-THREE.MathUtils.clamp(z,centerZ-drawerWidth/2,centerZ+drawerWidth/2);
  return dx*dx+dz*dz<r*r;
 }
 const snapshot=d=>({id:d.id,open:d.progress===1,targetOpen:d.target===1,moving:d.progress!==d.target,obstructed:d.obstructed});
 const controller={
  onStateChange:()=>{},
  get state(){return drawers.map(snapshot);},
  toggle(id){
   const drawer=drawers.find(d=>d.id===id);if(!drawer)return;
   drawer.target=1-drawer.target;drawer.obstructed=false;controller.onStateChange();
  },
  blocksPoint(x,z,r,top=Infinity){return drawers.some(d=>d.progress>0&&touches(d,d.progress,{x,z,r,top}));},
  blocksWhenOpen(x,z,r,top=Infinity){return drawers.some(d=>touches(d,1,{x,z,r,top}));},
  update(dt,occupants=[]){
   if(!Number.isFinite(dt)||dt<=0)return false;
   let changed=false;
   for(const drawer of drawers){
    if(drawer.progress===drawer.target)continue;
    const next=THREE.MathUtils.clamp(drawer.progress+(drawer.target?1:-1)*Math.min(dt,.1)/.8,0,1);
    const blocked=next>drawer.progress&&occupants.some(p=>touches(drawer,next,p));
    const wasBlocked=drawer.obstructed;drawer.obstructed=blocked;
    if(!blocked){
     drawer.progress=next;drawer.object.position.z=layout.drawerTravel*ease(next);
     drawer.object.updateMatrix();drawer.object.updateMatrixWorld(true);changed=true;
    }
    if(wasBlocked!==blocked||drawer.progress===drawer.target)controller.onStateChange();
   }
   return changed;
  },
  pick(raycaster,occluders=[]){
   if(!visible(root))return null;
   const hit=raycaster.intersectObjects(drawers.map(d=>d.front),false)[0];if(!hit)return null;
   const far=raycaster.far;
   try{
    raycaster.far=Math.min(far,hit.distance-.003);
    if(raycaster.intersectObjects(occluders.filter(visible),false).length)return null;
   }finally{raycaster.far=far;}
   return {...hit,id:drawers.find(d=>d.front===hit.object).id};
  }
 };
 root.userData.controller=controller;
 root.updateMatrixWorld(true);return root;
}
