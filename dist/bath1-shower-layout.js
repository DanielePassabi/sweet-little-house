// Looking from the bathroom toward the window: left = +Z, right = -Z.
// Indicative walk-in proposal, fitted inside the existing tiled walls.
export const bath1Shower={
 tray:{back:.024,front:.824,start:3.182,end:5.099,top:.051},
 glass:{x:.812,start:4.099,end:5.099,thickness:.010,bottom:.056,height:2},
 brace:{plateThickness:.008,rodSize:.016,offset:.017,projection:.029,clampHeight:.044,upperDrop:.095,lowerDrop:.265},
 shower:{x:.40,wallZ:5.078,headZ:4.70,height:2.11},
 drain:{x:.424,z:4.94,width:.54,depth:.07},
};
const {glass,brace}=bath1Shower;
export const bath1ShowerCollider={id:'bath1-walk-in-glass',minX:glass.x-.017,maxX:glass.x+.017,minZ:glass.start-.006,maxZ:glass.end};
export const bath1BraceCollider={id:'bath1-glass-brace',minX:glass.x-.015,maxX:glass.x+.015,minZ:glass.start-brace.projection,maxZ:glass.start,
 base:glass.bottom+glass.height-brace.lowerDrop-brace.clampHeight/2};
