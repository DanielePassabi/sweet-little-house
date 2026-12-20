import {bathroomTileWalls,bath2TileWalls} from './bathroom-tiles.js?v=20261214-1';

// Origin on the finished wall, at the axis of the basin. Local +X is right
// when facing the mirror and +Z comes out of the wall.
export const vanities=[
 {room:'bath1',x:1.505,z:bathroomTileWalls.find(w=>w.id==='south').origin[1],side:-1,
  sinkWidth:.85,drawerWidth:.50,sinkDepth:.455,drawerDepth:.363,mirrorWidth:.85,mirrorHeight:.72,
  rail:{y:.77,z:.25,length:.36,offset:.044}},
 {room:'bath2',x:6.77,z:bath2TileWalls.find(w=>w.id==='north').origin[1],side:1,
  sinkWidth:.70,drawerWidth:.50,sinkDepth:.455,drawerDepth:.455,mirrorWidth:.85,mirrorHeight:.85,
  rail:{y:.638,z:.25,length:.40,offset:.034}}
];
export const vanityColliders=vanities.flatMap(v=>{
 function footprint(left,right,depth,base=0){
  const a=v.x+left*v.side,b=v.x+right*v.side,c=v.z+depth*v.side;
  return {minX:Math.min(a,b),maxX:Math.max(a,b),minZ:Math.min(c,v.z),maxZ:Math.max(c,v.z),base};
 }
 const half=v.sinkWidth/2,{rail}=v;
 const towel=footprint(half,half+rail.offset+.034,rail.z+rail.length/2,rail.y-.37);
 if(v.room==='bath1')return [footprint(-half-v.drawerWidth,-half,v.drawerDepth),footprint(-half,half,v.sinkDepth),towel];
 return [footprint(-half-v.drawerWidth,half,.50),towel,footprint(.46,.81,.22,.85)];
});
