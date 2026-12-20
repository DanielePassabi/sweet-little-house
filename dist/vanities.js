import * as THREE from './vendor/three.module.js';
import {towelGeometry} from './towel-warmers.js?v=20261220-2';
import {createCabinetDoors,ease} from './cabinet-doors.js?v=20261220-2';
import {vanities} from './vanity-layout.js?v=20261220-2';

const matte=color=>new THREE.MeshStandardMaterial({color,roughness:.78});
// Same base tone as the stone on the drawers, without its vein texture.
const cubbyColors={'1':'#374d43','2':'#1c1c1d'};

// One continuous cut of black stone across the fronts, with sparse hairline
// veins. The counter in the other bathroom has long, wavy walnut fibres.
function surface(name,pixel){
 const w=512,h=256,data=new Uint8ClampedArray(w*h*4);
 let seed=13579;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  data.set(pixel(x/w,y/h,seed/4294967296),(y*w+x)*4);
 }
 const map=new THREE.DataTexture(new Uint8Array(data.buffer),w,h);
 map.name=name;map.colorSpace=THREE.SRGBColorSpace;
 map.generateMipmaps=true;map.anisotropy=4;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 return new THREE.MeshStandardMaterial({map,roughness:.65});
}

function blackStone(){
 return surface('black-stone',(u,v,noise)=>{
  const drift=.65*Math.sin(13*u+5*v)+.19*Math.sin(41*u-23*v)+.055*Math.cos(138*u+66*v)+.018*Math.sin(377*u-134*v);
  const a=10*u+3.4*v+drift+1.3,b=5*u-4*v+.45*drift;
  const vein=Math.exp(-56*Math.abs(Math.sin(a)))*(.68+.32*Math.sin(b*4));
  const branch=Math.exp(-90*Math.abs(Math.sin(b)))*Math.max(0,Math.cos(a));
  const l=25+4*Math.sin(a)+3*Math.cos(b*2)+6*noise+193*vein+88*branch;
  return [l,l,l+1,255];
 });
}

function walnut(){
 const material=surface('walnut-grain',(u,v,noise)=>{
  const dx=(u-.22)*1.8,dy=v-.61,dist=dx*dx+dy*dy;
  const drift=4*Math.sin(5*u+v*11)+1.5*Math.sin(13*u+9*v)+.7*Math.sin(31*u+v*23);
  const grain=245*v+drift+dy*140*Math.exp(-dist*26)+5*Math.sin(v*18);
  const line=Math.sin(grain*.83+.9*Math.sin(grain*.17));
  const shade=5*Math.sin(grain*.22+Math.sin(v*44))+7*line+3*Math.sin(grain*2.7)
   -18*Math.pow((line+1)/2,8)-26*Math.exp(-dist*340)+13*(noise-.5);
  return [108+shade,80+shade*.88,56+shade*.7,255];
 });
 material.bumpMap=material.map;material.bumpScale=.00055;
 return material;
}

// The cutaway at the top leaves space for fingers behind the rounded lip.
// Project the stone in cabinet coordinates so the pattern spans drawer joints.
function groovedFront(width,height,centreX,centreY,layout){
 const profile=new THREE.Shape(),lip=height-.032;
 profile.moveTo(0,0);profile.lineTo(0,lip-.003);
 profile.quadraticCurveTo(0,lip,.003,lip);profile.lineTo(.009,lip);
 profile.quadraticCurveTo(.012,lip,.012,lip-.003);
 profile.bezierCurveTo(.012,lip-.022,.033,lip-.022,.033,lip);
 profile.lineTo(.033,height);profile.lineTo(.036,height);profile.lineTo(.036,0);profile.closePath();
 const front=new THREE.ExtrudeGeometry(profile,{depth:width,bevelEnabled:false,curveSegments:5});
 front.rotateY(Math.PI/2);front.translate(-width/2,-height/2,.018);
 const {position,uv}=front.attributes;
 for(let i=0;i<position.count;i++){
  const u=(centreX+position.getX(i)+layout.drawerWidth+layout.sinkWidth/2)/(layout.sinkWidth+layout.drawerWidth);
  uv.setXY(i,u,(centreY+position.getY(i)-.36)/.48);
 }
 return front;
}

// A softly graded silver surface avoids a second render pass per mirror.
function mirrorGlass(){
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const d=(x-.45*y)/n,l=182+32*y/n+28*Math.exp(-65*(d-.18)**2)+10*Math.exp(-640*(d-.39)**2);
  data.set([l-11,l,l+4,255],(y*n+x)*4);
 }
 const map=new THREE.DataTexture(data,n,n);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 return new THREE.MeshStandardMaterial({map,roughness:.14,metalness:.1,emissive:'#303939',emissiveMap:map});
}

export function createVanities(parent,box,{ceramic,metal}){
 const stone=blackStone(),sand=matte('#d3c4aa'),bath1Cubby=matte(cubbyColors['2']),mocha=matte('#6F4E34');
 const taupe=matte('#c4ac92'),counter=walnut(),nickel=matte('#393939');
 let wallDoor;
 const fabricMaterials=[],cloth=towelGeometry({width:.27,radius:.014});
 const mirror=mirrorGlass(),led=new THREE.MeshBasicMaterial({color:'#fff8e4'}),lights=[];
 const cylinder=new THREE.CylinderGeometry(1,1,1,48);
 for(const v of vanities){
  const root=new THREE.Group();root.name=v.room+'-vanity';parent.add(root);
  root.position.set(v.x,0,v.z);root.rotation.y=v.side===1?0:Math.PI;
  const part=(name,w,h,d,m,x,y,z)=>{
   const mesh=box(w,h,d,m,x,y,z,root);mesh.name=name;return mesh;
  };
  function add(name,geometry,m,x,y,z){
   const mesh=new THREE.Mesh(geometry,m);mesh.name=name;mesh.position.set(x,y,z);
   mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  function round(name,r,h,m,x,y,z){
   const mesh=add(name,cylinder,m,x,y,z);mesh.scale.set(r,h,r);return mesh;
  }
  function tap(base,height){
   round('tap-foot',.025,.008,metal,0,base+.004,.061);
   round('tap-column',.017,height,metal,0,base+height/2,.061);
   part('tap-spout',.032,.019,.157,metal,0,base+height-.046,.154);
   round('tap-outlet',.011,.012,metal,0,base+height-.061,.22);
   part('tap-lever',.024,.008,.077,metal,0,base+height+.004,.086);
  }
  function cubby(x,y,w,h,m,bays=1){
   const t=.015;
   part('cubby-back',w,h,t,m,x,y,t/2);
   for(const side of [-1,1])part('cubby-side',t,h,.22-t,m,x+side*(w-t)/2,y,(.22+t)/2);
   for(let i=0;i<=bays;i++)part('cubby-shelf',w-2*t,t,.22-t,m,x,y+(i/bays-.5)*(h-t),(.22+t)/2);
  }
  const {sinkWidth:w,drawerWidth:b,sinkDepth:d,drawerDepth:db,mirrorWidth:mw,mirrorHeight:mh,rail}=v;
  const left=-(w+b)/2;
  function drawer(x,width,depth,y,h,m){
   const recessed=v.room==='bath1',back=depth-(recessed ? .036 : .023);
   part('vanity-body',width,h,back,m,x,y,back/2);
   if(recessed){
    const geometry=groovedFront(width-.004,h-.006,x,y,v);
    add('vanity-front',geometry,m,x,y,depth-.018);
   }else part('vanity-front',width-.004,h-.006,.019,m,x,y,depth-.0095);
  }
  // Both bars run from back to front on the right, with their posts
  // attached to the side of the cabinet or shelf below the ceramic.
  const railX=w/2+rail.offset,finish=v.room==='bath1'?metal:nickel;
  part('towel-rail',.015,.022,rail.length,finish,railX,rail.y,rail.z);
  const span=rail.offset-.0075;
  for(const sign of [-1,1])part('towel-post',span,.022,.015,finish,w/2+span/2,rail.y,rail.z+sign*(rail.length-.015)/2);
  const terry=new THREE.MeshStandardMaterial({color:v.room==='bath1'?'#99b3a5':'#f3e8d1',vertexColors:true,side:THREE.DoubleSide,roughness:1});
  terry.shadowSide=THREE.BackSide;fabricMaterials.push(terry);
  const towel=add('vanity-hand-towel',cloth,terry,railX,rail.y,rail.z+.014);
  towel.rotation.y=Math.PI/2;
  if(v.room==='bath1'){
   // The shallow double drawer steps back from the integral basin.
   for(const y of [.48,.72])drawer(left,b,db,y,.24,stone);
   part('shallow-top',b,.012,db,ceramic,left,.846,db/2);
   drawer(0,w,d,.60,.48,stone);
   part('basin-apron',w,.043,.018,ceramic,0,.8615,d-.009);
   for(const side of [-1,1])part('basin-side',.018,.043,d-.018,ceramic,side*(w-.018)/2,.8615,(d-.018)/2);
   // Cut through the top and model the recessed basin below the rim.
   const deck=new THREE.Shape();
   deck.moveTo(-w/2,0);deck.lineTo(w/2,0);deck.lineTo(w/2,d);deck.lineTo(-w/2,d);deck.closePath();
   const hole=new THREE.Path(),rx=.341,rz=.14,r=.043;
   for(const [x,z,start] of [[rx-r,rz-r,0],[-rx+r,rz-r,1],[-rx+r,-rz+r,2],[rx-r,-rz+r,3]])
    hole.absarc(x,z+.263,r,start*Math.PI/2,(start+1)*Math.PI/2);
   hole.closePath();deck.holes.push(hole);
   const top=new THREE.ExtrudeGeometry(deck,{depth:.027,bevelEnabled:false,curveSegments:8});
   top.rotateX(Math.PI/2);add('integrated-basin-rim',top,ceramic,0,.91,0);
   const loop=hole.getPoints(8);loop.pop();
   const positions=[],indices=[];
   for(const [scale,y] of [[1,.883],[.99,.867],[.95,.853],[.89,.846],[.76,.843],[.001,.843]]){
    for(const p of loop)positions.push(p.x*scale,y,(p.y-.263)*scale+.263);
   }
   const n=loop.length;
   for(let j=0;j<5;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n;indices.push(a,a+n,b,b,a+n,b+n);
   }
   const bowl=new THREE.BufferGeometry();bowl.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   bowl.setIndex(indices);bowl.computeVertexNormals();add('integrated-basin',bowl,ceramic,0,0,0);
   round('basin-drain',.024,.004,metal,0,.846,.263);tap(.91,.17);
   part('mirror-frame',mw+.006,mh+.006,.026,nickel,0,1.58,.013);
   add('rectangular-mirror',new THREE.PlaneGeometry(mw,mh),mirror,0,1.58,.027);
   part('clara-bracket',.036,.05,.077,metal,0,1.96,.0385);
   part('clara-lamp',.30,.022,.053,metal,0,1.978,.087);
   const strip=part('clara-diffuser',.294,.005,.047,led,0,1.964,.087);
   strip.userData.dynamicFurniture=true;lights.push(strip);
   // Flush push-to-open doors have no exposed hardware.
   for(const [x,y,h] of [[-.80,1.58,.72],[-.55,1.74,.40]]){
    part('sand-cabinet',.25,h,.20,sand,x,y,.10);
    part('sand-door',.247,h-.003,.019,sand,x,y,.2105);
   }
   cubby(-.55,1.38,.25,.32,bath1Cubby);
  }else{
   // Warm brown suspended base, dark recessed pulls and separate floating slab.
   for(const [x,width] of [[left,b],[0,w]]){
    drawer(x,width,d,.295,.286,mocha);
    part('drawer-channel',width,.034,d-.016,nickel,x,.455,(d-.016)/2);
   }
   part('mocha-top',w+b,.018,d,mocha,-b/2,.481,d/2);
   part('floating-counter',w+b,.074,.50,counter,-b/2,.662,.25);
   for(const x of [-.77,.27])part('counter-support',.025,.14,.08,nickel,x,.56,.05);
   round('basin-waste',.023,.135,metal,0,.556,.267);
   const profile=[[0,0],[.175,0],[.205,.008],[.229,.028],[.244,.055],[.25,.09],[.25,.138],[.24,.138],[.238,.09],[.225,.057],[.20,.037],[.16,.025],[0,.022]];
   add('speen-basin',new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),ceramic,0,.699,.267).scale.z=.76;
   round('basin-drain',.023,.006,metal,0,.724,.267);tap(.699,.29);
   const cy=1.57,radius=mw/2;
   const rim=round('led-frame',radius,.032,nickel,0,cy,.024);rim.rotation.x=Math.PI/2;
   const glass=add('round-mirror',new THREE.CircleGeometry(radius-.002,80),mirror,0,cy,.041);
   glass.castShadow=false;
   const ring=add('mirror-led',new THREE.RingGeometry(radius-.002,radius+.004,80),led,0,cy,.014);
   const haloGeo=new THREE.RingGeometry(radius,radius+.065,80,6),colors=[];
   for(let j=0;j<=6;j++)for(let i=0;i<=80;i++)colors.push(1,.90,.72,.56*(1-j/6)**2);
   haloGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
   const halo=add('mirror-halo',haloGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),0,cy,.002);
   ring.castShadow=halo.castShadow=false;lights.push(ring,halo);
   cubby(-.74,1.375,.22,.32,taupe);cubby(-.575,1.695,.25,.32,mocha);
   // One 35 cm case. Four open bays face the mirror, with continuous
   // shelves behind the chocolate door and no end panel on the left.
   const x0=.46,x1=.81,base=.85,top=2.05,t=.015,depth=.20;
   part('tall-back',x1-x0,top-base,t,taupe,(x0+x1)/2,(base+top)/2,t/2);
   part('tall-right-side',t,top-base,depth-t,taupe,x1-t/2,(base+top)/2,(depth+t)/2);
   for(let i=0;i<=4;i++){
    const y=base+t/2+(top-base-t)*i/4;
    part('tall-shelf',x1-x0-t,t,depth-t,taupe,(x0+x1-t)/2,y,(depth+t)/2);
   }
   // The hinge and sweep are in plan coordinates, just like the wardrobes.
   const doorRoot=new THREE.Group(),pivot=new THREE.Group(),width=.228;
   doorRoot.name='bath2-wall-hinge';parent.add(doorRoot);doorRoot.add(pivot);
   const door=box(width,top-base-.003,.019,mocha,-width/2,(top+base)/2,-.0095,pivot);
   door.name='tall-mocha-door';
   const leaf={id:'bath2',group:'bath2',pivot,width,grip:0,sweep:width*Math.PI/2};
   wallDoor=createCabinetDoors(doorRoot,[leaf],{base,top,pose:(_,progress)=>{
    const angle=ease(progress)*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
    return {x:v.x+x1-.001,z:v.z+.22,angle,ux:-c,uz:s,nx:-s,nz:-c};
   }});
  }
 }
 // A single shared material updates the back, sides and shelves after batching.
 function setBath1Type(type){
  if(!Object.hasOwn(cubbyColors,type))throw new RangeError('Unknown Bath 1 type: '+type);
  bath1Cubby.color.set(cubbyColors[type]);
 }
 return {lights,finishes:[stone,sand,bath1Cubby,mocha,taupe,counter,nickel],fabricMaterials,setBath1Type,wallDoor};
}
