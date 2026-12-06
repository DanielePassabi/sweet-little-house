import * as THREE from './vendor/three.module.js';
import {bath1Shower as layout} from './bath1-shower-layout.js?v=20261205-1';

export function createBath1Shower(parent,box,{ceramic,metal,dark,glass}){
 const root=new THREE.Group();root.name='bath1-walk-in-shower';parent.add(root);
 const block=(name,w,h,d,m,x,y,z)=>{const mesh=box(w,h,d,m,x,y,z,root);mesh.name=name;return mesh;};
 const cylinder=new THREE.CylinderGeometry(1,1,1,24);
 function round(name,r,h,m,x,y,z){
  const mesh=new THREE.Mesh(cylinder,m);mesh.name=name;mesh.scale.set(r,h,r);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
 }
 const {tray,glass:panel,brace,shower,drain}=layout;
 block('shower-tray',tray.front-tray.back,.045,tray.end-tray.start,ceramic,(tray.back+tray.front)/2,.0285,(tray.start+tray.end)/2);
 // Low threshold with an open entry on the window-hinge side, no sliding track.
 block('tray-edge',.016,.008,tray.end-tray.start,ceramic,tray.front-.008,.055,(tray.start+tray.end)/2);
 block('left-offset-linear-drain',drain.width,.003,drain.depth,metal,drain.x,tray.top+.001,drain.z);
 for(let i=0;i<9;i++)block('drain-slot',.006,.0015,.048,dark,drain.x-.23+i*.0575,tray.top+.003,drain.z);
 // One fixed screen protects the wet left end; the right end remains open.
 block('single-walk-in-glass',panel.thickness,panel.height,panel.end-panel.start,glass,panel.x,panel.bottom+panel.height/2,(panel.start+panel.end)/2);
 block('glass-wall-channel',.026,panel.height+.01,.018,metal,panel.x,panel.bottom+panel.height/2,panel.end-.009);
 for(const z of [panel.start+.08,panel.end-.08])block('glass-floor-clamp',.030,.045,.045,metal,panel.x,.0785,z);
 // Brace anchored on a solid part of the window wall, beyond the window reveal.
 block('glass-brace',brace.endX-brace.startX,.018,.018,metal,(brace.startX+brace.endX)/2,brace.y,brace.z);
 block('brace-wall-plate',.012,.045,.045,metal,brace.startX,brace.y,brace.z);
 block('brace-glass-clamp',.032,.035,.035,metal,brace.endX,brace.y,brace.z);
 // Shower hardware is attached to the left side wall, not the window wall.
 block('left-wall-mixer',.18,.065,.044,metal,shower.x,1.10,shower.wallZ-.022);
 for(const x of [shower.x-.065,shower.x+.065]){
  const knob=round('mixer-knob',.023,.025,metal,x,1.10,shower.wallZ-.052);knob.rotation.x=Math.PI/2;
 }
 round('left-wall-shower-riser',.014,1.01,metal,shower.x,1.595,shower.wallZ-.048);
 block('shower-wall-mount',.045,.045,.05,metal,shower.x,1.85,shower.wallZ-.025);
 block('shower-arm',.022,.022,shower.wallZ-.048-shower.headZ,metal,shower.x,shower.height,(shower.wallZ-.048+shower.headZ)/2);
 round('left-wall-rain-head',.115,.022,metal,shower.x,shower.height-.025,shower.headZ);
 round('rain-head-nozzles',.106,.003,dark,shower.x,shower.height-.038,shower.headZ);
 root.updateMatrixWorld(true);return root;
}
