import * as THREE from './vendor/three.module.js';

// Seeded, seamless oak. Each board has its own drift and pore pattern.
// The grain bends around knots instead of continuing underneath them.
export function createOakTexture(anisotropy){
 const size=1024,rows=16,span=size/rows;
 let seed=8421;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const data=new Uint8ClampedArray(size*size*4);
 for(let row=0;row<rows;row++){
  const start=Math.floor(random()*size),joint=430+Math.floor(random()*160);
  for(const [a,b] of [[0,joint],[joint,size]]){
   const shade=(random()-.5)*27,warm=(random()-.5)*9,phase=random()*6.28;
   const knotX=50+random()*(b-a-100),knotY=9+random()*(span-18);
   const knot=random()<.6?3+random()*5:0;
   for(let x=a;x<b;x++){
    const drift=3*Math.sin(x*.012+phase)+1.4*Math.cos(x*.023+phase);
    for(let y=0;y<span;y++){
     const dx=(x-a-knotX)*.53,dy=y-knotY;
     const radius=Math.sqrt(dx*dx+dy*dy);
     const bend=knot?14*dy/(radius+2)*Math.exp(-radius/18):0;
     const fiber=y+drift+1.6*Math.sin(x*.018+y*.09+phase)-bend;
     const ray=Math.sin(fiber*.47+phase);
     const grain=4*ray+2*Math.sin(fiber*1.95)+2*Math.cos(fiber*.17)+2*Math.sin(fiber*3.4+x*.03);
     const pore=Math.pow((ray+1)/2,10)*(5+random()*12);
     const burl=radius<knot?55+18*Math.sin(radius*2):0;
     const bevel=y===0||x===a?-32:y===1?6:0;
     const tone=shade+grain-pore-burl+bevel+(random()-.5)*10;
     const i=((row*span+y)*size+(x+start)%size)*4;
     data[i]=202+tone;data[i+1]=160+tone*.95+warm*.3;data[i+2]=111+tone*.8+warm;data[i+3]=255;
    }
   }
  }
 }
 const map=new THREE.DataTexture(new Uint8Array(data.buffer),size,size);
 map.name='natural-oak';map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.repeat.set(1/2.8,1/2.8);map.colorSpace=THREE.SRGBColorSpace;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.anisotropy=anisotropy;map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
