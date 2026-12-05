import * as THREE from './vendor/three.module.js';
import {utilityLayout as layout} from './utility-layout.js?v=20261205-1';

export function createUtilityRoom(parent,box,{white,metal,dark,ceramic}){
 const root=new THREE.Group();root.name='utility-fixtures';parent.add(root);
 const insulation=new THREE.MeshStandardMaterial({color:'#202526',roughness:.94});
 const tankGrey=new THREE.MeshStandardMaterial({color:'#959b9a',roughness:.65,metalness:.1});
 const vesselGrey=new THREE.MeshStandardMaterial({color:'#adbcc5',roughness:.46,metalness:.15});
 const brass=new THREE.MeshStandardMaterial({color:'#a88b4e',roughness:.48,metalness:.65});
 const basinShade=new THREE.MeshStandardMaterial({color:'#d2dad8',roughness:.36});
 const cylinder=new THREE.CylinderGeometry(1,1,1,24);
 function part(group,name,geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 function block(group,name,w,h,d,material,x,y,z){const mesh=box(w,h,d,material,x,y,z,group);mesh.name=name;return mesh;}
 function round(group,name,r,h,material,x,y,z){const mesh=part(group,name,cylinder,material,x,y,z);mesh.scale.set(r,h,r);return mesh;}
 function pipe(group,name,points,r,material){
  // Rounded bends without overshoot beyond the wall or the service footprint.
  const vectors=points.map(p=>new THREE.Vector3(...p)),path=new THREE.CurvePath();
  let start=vectors[0];
  for(let i=1;i<vectors.length-1;i++){
   const prev=vectors[i-1],corner=vectors[i],next=vectors[i+1];
   const radius=Math.min(.09,corner.distanceTo(prev)/3,corner.distanceTo(next)/3);
   const a=corner.clone().add(prev.clone().sub(corner).normalize().multiplyScalar(radius));
   const b=corner.clone().add(next.clone().sub(corner).normalize().multiplyScalar(radius));
   path.add(new THREE.LineCurve3(start,a));path.add(new THREE.QuadraticBezierCurve3(a,corner,b));start=b;
  }
  path.add(new THREE.LineCurve3(start,vectors.at(-1)));
  return part(group,name,new THREE.TubeGeometry(path,points.length*8,r,8,false),material,0,0,0);
 }
 function wallGroup(side){const group=new THREE.Group(),wall=layout[side];group.name='utility-'+side;group.position.set(wall.x,0,wall.z);group.rotation.y=wall.rotation;root.add(group);return group;}
 const left=wallGroup('left'),right=wallGroup('right');
 // Reference photo: floor-standing white unit, dark horizontal control strip.
 const c=layout.cabinet;
 block(left,'heat-pump-cabinet',c.w,c.h,c.d,white,c.x,c.y,c.z);
 block(left,'heat-pump-plinth',c.w-.04,.035,c.d-.03,dark,c.x,.025,c.z);
 block(left,'heat-pump-control-band',.53,.075,.012,dark,c.x,1.23,.647);
 block(left,'heat-pump-display',.115,.035,.005,vesselGrey,c.x+.12,1.23,.656);
 block(left,'heat-pump-panel-seam',.53,.003,.006,metal,c.x,1.13,.647);
 // Grey suspended buffer with thick black collars and exposed insulated pipes.
 const b=layout.buffer;
 round(left,'buffer-tank',b.r,b.h,tankGrey,b.x,b.y,b.z);
 for(const y of [b.y-b.h/2+.025,b.y+b.h/2-.025])round(left,'buffer-collar',b.r+.005,.055,insulation,b.x,y,b.z);
 round(left,'buffer-top-vent',.019,.09,brass,b.x,2.415,b.z);
 round(left,'buffer-drain',.016,.065,brass,b.x,1.407,b.z);
 pipe(left,'insulated-upper-pipe',[[-.28,2.14,.28],[-.02,2.14,.28],[-.02,1.78,.28],[.08,1.78,.28],[.08,1.69,.28]],.047,insulation);
 pipe(left,'insulated-lower-pipe',[[-.28,1.63,.32],[.03,1.63,.32],[.03,1.78,.32],[.20,1.78,.32],[.20,1.69,.32]],.048,insulation);
 pipe(left,'insulated-buffer-return',[[-.66,1.60,.23],[-.79,1.60,.23],[-.79,1.28,.23],[-.64,1.28,.23]],.045,insulation);
 // Small expansion vessel and pump above the cabinet.
 part(left,'expansion-vessel',new THREE.CapsuleGeometry(.115,.12,6,20),vesselGrey,.40,2.11,.22);
 round(left,'expansion-connection',.018,.22,brass,.40,1.85,.22);
 block(left,'circulation-pump',.16,.16,.13,insulation,.17,1.82,.23);
 block(left,'pump-label',.11,.10,.006,ceramic,.17,1.82,.298);
 pipe(left,'pump-connection',[[.17,1.72,.23],[.17,1.91,.23],[.40,1.91,.23]],.018,brass);
 // Visible brass shut-off valves and pressure gauge below the tank.
 for(const x of [-.57,-.41]){
  pipe(left,'service-pipe',[[x,.28,.10],[x,.28,.19],[x,.78,.19],[x,.78,.06]],.015,brass);
  for(const y of [.36,.49]){
   round(left,'valve-body',.024,.065,brass,x,y,.19);
   block(left,'valve-handle',.07,.017,.024,insulation,x,y,.225);
  }
 }
 pipe(left,'service-link',[[-.57,.47,.19],[-.41,.47,.19]],.015,brass);
 const gauge=round(left,'pressure-gauge',.045,.025,metal,-.57,.68,.23);gauge.rotation.x=Math.PI/2;
 part(left,'gauge-face',new THREE.CircleGeometry(.039,24),ceramic,-.57,.68,.244);
 const needle=block(left,'gauge-needle',.003,.027,.002,dark,-.565,.688,.246);needle.rotation.z=-.45;
 // Facing the right wall: washer/dryer on the left, sink on the right.
 const l=layout.laundry;
 for(const [index,y] of l.levels.entries()){
  const name=index?'dryer':'washer';
  block(right,name+'-body',l.w,l.h,l.d,white,l.x,y,l.z);
  block(right,name+'-control-panel',.55,.10,.015,ceramic,l.x,y+.32,.668);
  block(right,name+'-display',.19,.043,.008,dark,l.x+.10,y+.32,.68);
  const knob=round(right,name+'-dial',.027,.023,metal,l.x-.07,y+.32,.69);knob.rotation.x=Math.PI/2;
  const door=round(right,name+'-glass',.202,.028,dark,l.x,y-.04,.674);door.rotation.x=Math.PI/2;
  part(right,name+'-door-ring',new THREE.TorusGeometry(.216,.022,10,32),metal,l.x,y-.04,.677);
  block(right,name+'-door-handle',.028,.105,.032,white,l.x+.185,y-.04,.681);
 }
 block(right,'stacking-kit',.60,.04,.62,metal,l.x,.87,l.z);
 const s=layout.sink;
 block(right,'sink-cabinet',s.w-.04,.67,s.d-.04,white,s.x,.365,s.z);
 block(right,'sink-door-seam',.003,.60,.006,metal,s.x,.37,.545);
 for(const x of [s.x-.035,s.x+.035])block(right,'sink-handle',.018,.12,.02,metal,x,.56,.556);
 // An open, deep utility basin with four ceramic sides and a recessed bottom.
 block(right,'sink-basin-bottom',s.w-.08,.035,s.d-.08,ceramic,s.x,.71,s.z);
 for(const x of [s.x-s.w/2+.022,s.x+s.w/2-.022])block(right,'sink-basin-side',.044,.17,s.d,ceramic,x,.795,s.z);
 for(const z of [s.z-s.d/2+.025,s.z+s.d/2-.025])block(right,'sink-basin-rim',s.w-.088,.17,.05,ceramic,s.x,.795,z);
 block(right,'sink-inner-bottom',s.w-.10,.006,s.d-.10,basinShade,s.x,.731,s.z);
 round(right,'sink-drain',.025,.008,metal,s.x,.737,s.z);
 pipe(right,'sink-faucet',[[s.x,.88,.065],[s.x,1.15,.065],[s.x,1.15,.23],[s.x,1.08,.23]],.014,metal);
 block(right,'sink-tap-lever',.07,.014,.025,metal,s.x,.99,.065);
 root.updateMatrixWorld(true);
 root.userData.objectCount=0;root.traverse(o=>{if(o.isMesh)root.userData.objectCount++;});
 return root;
}
