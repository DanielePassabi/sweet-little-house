import * as THREE from './vendor/three.module.js';
import {createBerserkCollection} from './berserk-books.js?v=20261220-6';
import {mediaConsole as layout,mediaBase,mediaShelves,mediaWallX} from './media-layout.js?v=20261220-6';

// Local X runs left to right from the sofa; +Z is the direction drawers open.
export function createTVConsole(parent,box){
 const root=new THREE.Group();root.name='taupe-tv-console';root.position.set(layout.x,0,layout.z);root.rotation.y=Math.PI/2;parent.add(root);
 const lacquer=new THREE.MeshStandardMaterial({color:'#a59d93',roughness:.72});
 const interior=new THREE.MeshStandardMaterial({color:'#b2aaa0',roughness:.88});
 const oak=new THREE.MeshStandardMaterial({color:'#cfab7c',roughness:.72});
 root.userData.oak=oak;
 const dark=new THREE.MeshStandardMaterial({color:'#373738',roughness:.6,metalness:.20});
 root.userData.finishes=[lacquer,oak,dark,interior];
 const block=(parent,name,w,h,d,m,x,y,z)=>{
  const mesh=box(w,h,d,m,x,y,z,parent);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;return mesh;
 };
 const {width,depth,drawerWidth,bayWidth}=layout;
 const rear=-depth/2,bottom=mediaBase.top,topBottom=layout.top-.020,h=topBottom-bottom;
 const fixed=(...args)=>block(root,...args);
 const {footHeight,thickness}=mediaBase;
 fixed('oak-base',mediaBase.width,thickness,mediaBase.depth,oak,(mediaBase.width-width)/2,footHeight+thickness/2,rear+mediaBase.depth/2);
 // Two rows of inset rubber pads support the slab and its PC extension.
 const rubber=new THREE.MeshStandardMaterial({color:'#282626',roughness:1});
 const pad=new THREE.CylinderGeometry(.019,.017,footHeight,20);
 const feet=new THREE.InstancedMesh(pad,rubber,10);
 feet.name='oak-base-rubber-feet';feet.castShadow=feet.receiveShadow=true;
 for(let i=0;i<5;i++){
  const x=-width/2+.065+i*(mediaBase.width-.13)/4;
  for(let j=0;j<2;j++)feet.setMatrixAt(2*i+j,new THREE.Matrix4().makeTranslation(x,footHeight/2,rear+.055+j*(mediaBase.depth-.11)));
 }
 root.add(feet);
 fixed('creta-top',width,.020,depth,lacquer,0,layout.top-.010,0);

 // The central oak bay stays open between the two drawer modules.
 const inner=bayWidth-.038;
 fixed('oak-bay-bottom',bayWidth,.019,depth,oak,0,bottom+.0095,0);
 for(const side of [-1,1])fixed('oak-bay-side',.019,h-.019,depth,oak,side*(bayWidth/2-.0095),bottom+(h+.019)/2,0);
 fixed('oak-bay-back',inner,h-.019,.012,oak,0,bottom+(h+.019)/2,rear+.006);
 for(const offset of [.106,.181])fixed('equipment-shelf',inner,.010,depth-.044,dark,0,bottom+offset-.005,.005);

 const shelf=mediaShelves,sx=layout.z-shelf.rightZ-shelf.width/2,wall=mediaWallX-layout.x;
 for(const y of shelf.levels){
  fixed('slate-shelf',shelf.width,.009,shelf.depth,dark,sx,y,wall+shelf.depth/2);
  fixed('slate-upstand',shelf.width,.165,.009,dark,sx,y+.087,wall+.0045);
 }
 const drawers=[];
 for(const side of [-1,1]){
  const index=drawers.length,center=side*(bayWidth+drawerWidth)/2;
  fixed('module-base',drawerWidth,.018,depth-.024,dark,center,bottom+.009,-.012);
  fixed('module-back',drawerWidth,h-.018,.012,dark,center,bottom+.018+(h-.018)/2,rear+.006);
  for(const end of [-1,1])fixed('module-side',.018,h-.018,depth-.034,end===side?lacquer:dark,center+end*(drawerWidth/2-.009),bottom+.018+(h-.018)/2,-.005);
  const drawer=new THREE.Group();drawer.name='tv-drawer-'+(index+1);drawer.position.x=center;root.add(drawer);
  const front=block(drawer,'drawer-front',drawerWidth-.004,h-.006,.020,lacquer,0,bottom+(h-.006)/2,depth/2-.01);
  block(drawer,'drawer-bottom',.84,.014,.385,interior,0,bottom+.026,.0025);
  for(const sign of [-1,1])block(drawer,'drawer-side',.012,.23,.385,interior,sign*.414,bottom+.148,.0025);
  block(drawer,'drawer-back',.816,.23,.012,interior,0,bottom+.148,-.184);
  if(index===0)createBerserkCollection(drawer);
  drawer.traverse(object=>{object.userData.dynamicFurniture=true;});
  drawers.push({id:String(index+1),object:drawer,front,progress:0,target:0,obstructed:false});
 }
 const ease=p=>p*p*(3-2*p);
 const visible=object=>{for(;object;object=object.parent)if(!object.visible)return false;return true;};
 function touches(drawer,progress,{x,z,r=.20,top=Infinity,bottom=0}){
  if(top<mediaBase.top||bottom>topBottom)return false;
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
