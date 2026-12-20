import * as THREE from './vendor/three.module.js';
import {sanitaryFixtures,sanitaryPoint,sanitarySize} from './sanitary-layout.js?v=20261016-4';
import {bathroomTileFinish} from './bathroom-tiles.js?v=20261214-1';

// Illustrative 46 × 106 cm ladder, measured from the finished tile surface.
// Follow each bidet's local axes, including the quarter turn in the second bath.
export const warmerSize={width:.46,height:1.06,bottom:1.04,depth:.088};
export const towelWarmers=sanitaryFixtures.filter(f=>f.type==='bidet').map(f=>{
 const [x,z]=sanitaryPoint(f,0,-sanitarySize.depth/2+bathroomTileFinish.thickness);
 return {room:f.id.split('-')[0],x,z,rotation:-f.rotation};
});

// A single piece of cloth runs behind the rail, over the tube and down the
// front. Let the folds deepen below the bar and knit two bands into the hem.
export function towelGeometry({width=.255,radius=.019}={}){
 const columns=32,rows=48,positions=[],colors=[],uv=[],indices=[];
 for(let j=0;j<=rows;j++){
  const angle=Math.PI*THREE.MathUtils.clamp((j-16)/8,0,1);
  const drop=j<16?(16-j)*.015:j>24?(j-24)*.015:0;
  const front=j>24?1:-1;
  for(let i=0;i<=columns;i++){
   const u=i/columns;
   const wave=Math.sin(u*19+.7)+.4*Math.sin(u*43+drop*5);
   const x=(u-.5)*width;
   const y=radius*Math.sin(angle)-drop*(1+.012*wave);
   const z=-radius*Math.cos(angle)+front*drop*(.023+.019*wave);
   positions.push(x,y,z);
   uv.push(x,(j<16?-drop:j>24 ? radius*Math.PI+drop:radius*angle));
   const tone=[1,3,44,46].includes(j) ? .72 : .97+.03*wave;
   colors.push(tone,tone,tone);
   if(i&&j){
    const d=j*(columns+1)+i,a=d-columns-2;
    indices.push(a,d-1,d,a,d,a+1);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 for(const [key,data] of [['position',positions],['color',colors]])geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
 geometry.computeVertexNormals();return geometry;
}

export function createTowelWarmers(parent){
 const root=new THREE.Group();root.name='towel-warmers';parent.add(root);
 const {width,height,bottom,depth}=warmerSize;
 root.userData.fabricMaterials=[];
 const pipe=new THREE.CylinderGeometry(1,1,1,16),fabric=towelGeometry();
 const enamel=new THREE.MeshStandardMaterial({roughness:.38,metalness:.12});
 const white='#fbfaf6',trim='#b9bdbb';
 for(const layout of towelWarmers){
  const rack=new THREE.Group();rack.name=layout.room+'-towel-warmer';root.add(rack);
  rack.position.set(layout.x,bottom,layout.z);rack.rotation.y=layout.rotation;
  const parts=[];
  function tube(radius,length,x,y,z,axis,color=white){
   const matrix=new THREE.Matrix4();
   if(axis==='x')matrix.makeRotationZ(Math.PI/2);
   if(axis==='z')matrix.makeRotationX(Math.PI/2);
   matrix.scale(new THREE.Vector3(radius,length,radius)).setPosition(x,y,z);
   parts.push({matrix,color});
  }
  const side=width/2-.017,centre=depth-.017;
  for(const x of [-side,side]){
   tube(.017,height-.012,x,height/2,centre,'y');
   for(const y of [.12,height-.12]){
    tube(.026,.008,x,y,.004,'z',trim);
    tube(.014,centre-.008,x,y,(centre+.008)/2,'z');
   }
   for(const y of [.003,height-.003])tube(.017,.006,x,y,centre,'y',trim);
  }
  for(const [start,count] of [[.055,7],[.46,6],[.85,5]]){
   for(let i=0;i<count;i++)tube(.011,side*2,0,start+i*.038,centre,'x');
  }
  const metal=new THREE.InstancedMesh(pipe,enamel,parts.length);
  parts.forEach(({matrix,color},i)=>{metal.setMatrixAt(i,matrix);metal.setColorAt(i,new THREE.Color(color));});
  metal.name='ladder-and-brackets';metal.castShadow=metal.receiveShadow=true;rack.add(metal);
  const towel=new THREE.Mesh(fabric,new THREE.MeshStandardMaterial({
   color:layout.room==='bath1'?'#78968a':'#bc7760',vertexColors:true,side:THREE.DoubleSide,roughness:1
  }));
  towel.material.shadowSide=THREE.BackSide;
  root.userData.fabricMaterials.push(towel.material);
  towel.name='hand-towel';towel.position.set(-.018,.46,centre);
  towel.castShadow=towel.receiveShadow=true;rack.add(towel);
 }
 return root;
}
