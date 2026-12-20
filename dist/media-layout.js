import {point,walls} from './model.js';

// The shelf backs and raceway sit on the wall. The oak slab stands forward
// of it, leaving clearance for the skirting and cables.
const wall=walls.find(w=>w.open?.some(o=>o.kind==='glazed'));
export const mediaWallX=point(wall.a)[0]+wall.t/2+1e-7; // Keep coplanar faces outside the wall collision test.
const footHeight=.012,thickness=.051;
export const mediaBase={rearX:3.09,leftZ:11.18,width:3.10,depth:.60,footHeight,thickness,top:footHeight+thickness};
const width=2.25,depth=.45;
export const mediaConsole={x:mediaBase.rearX+depth/2,z:mediaBase.leftZ-width/2,depth,width,
 top:mediaBase.top+.36+.02,drawerWidth:.90,drawerTravel:.34,bayWidth:.45};
export const mediaCollider={minX:mediaBase.rearX,maxX:mediaBase.rearX+mediaBase.depth,
 minZ:mediaBase.leftZ-mediaBase.width,maxZ:mediaBase.leftZ};
// The short wall to the right of the TV continues above the hall door.
const partition=walls.find(w=>w.a[1]===742&&w.b[1]===742);
const rightZ=point(partition.a)[1]+partition.t/2+1e-7;
export const mediaShelves={rightZ,width:.86,depth:.215,levels:[.97,1.43]};

// LG OLED83C14LA, dimensions without stand, from LG's specification sheet:
// https://www.lg.com/uk/tvs/oled-tv/oled83c14la/
export const television={model:'LG C1 83',width:1.851,height:1.062,depth:.0553,centerY:1.47,centerZ:mediaConsole.z,frontX:3.175};
// Keep the lens, TV and the 45 cm top on the same axis. An oblique camera
// shifts their projected centres because the drawer fronts are closer.
export const livingView=[[6.01,mediaConsole.z],[television.frontX,1.13,mediaConsole.z]];
export const desktopPC={x:1.41,z:.205,rotation:-Math.PI/2,width:.44,depth:.23,height:.46,bottom:mediaBase.top};
export const gameControllers=[{name:'white-controller',x:.10,z:.18,angle:-.15,color:'#eeeae2'},
 {name:'grey-controller',x:.36,z:.17,angle:.12,color:'#888981',retro:true}];
// https://www.steamdeck.com/en/tech / https://www.steamdeck.com/en/tech/dock
export const steamDeck={x:.63,z:.155,width:.298,height:.117,depth:.049,tilt:-Math.PI/15};
export const steamDock={width:.117,height:.029,depth:.0505,bottom:mediaConsole.top};
// https://www.playstation.com/en-au/ps4/tech-specs/
export const ps4Pro={x:-.42,z:.115,width:.295,height:.055,depth:.327,bottom:mediaConsole.top,footHeight:.004};
export const cableDuct={x:0,z:mediaWallX-television.frontX+.006,width:.04,depth:.012,bottom:.23,top:television.centerY};
