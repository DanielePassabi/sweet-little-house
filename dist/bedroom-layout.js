import {point} from './model.js';

// Interior wall faces in plan coordinates. The return sits against Bath 2.
const left=point([409,125])[0]+.075, right=point([712,125])[0]-.15;
const top=point([409,125])[1]+.15, bottom=point([529,493])[1]-.05;
const back=right-.008, start=top+.012, end=bottom-.008;
// Bergamin dimensions (metres), measured to the outside of the fronts.
export const wardrobeHeight=2.579;
const depth=.606,corner=end-depth,cornerWidth=1.093,cornerStart=back-cornerWidth;
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
// Reference composition: two exposed shelves, four bridge doors, then a tall corner.
const bridgeWidths=[.60,.50,.50,.60],bridgeEnd=end-cornerWidth;
export const bridge={...rect(back-depth,back,bridgeEnd-bridgeWidths.reduce((sum,w)=>sum+w,0),bridgeEnd),doors:4,doorWidths:bridgeWidths,base:wardrobeHeight-.915,height:.915};
export const bridgeShelves={...rect(back-.25,back,bridge.minZ-.45,bridge.minZ),base:bridge.base,levels:[bridge.base,bridge.base+.34],thickness:.03};
export const wardrobe={
 side:rect(back-depth,back,bridge.maxZ,corner),
 corner:rect(back-depth,back,corner,end),
 return:rect(cornerStart,back-depth,corner,end),
 inner:rect(cornerStart-.60,cornerStart,corner,end),
 // The end module continues the same straight run beyond the bathroom wall.
 projecting:rect(cornerStart-1.20,cornerStart-.60,corner,end)
};
export const shoeUnit=rect(left+.008,left+.308,start,start+1.25);
const nicheStart=start+.105,nicheEnd=bridge.maxZ-.025,bedsideWidth=.50;
export const bedside={...rect(back-.488,back-.030,nicheStart,nicheStart+bedsideWidth),base:.19};
export const rightBedside={...rect(bedside.minX,bedside.maxX,nicheEnd-bedsideWidth,nicheEnd),base:bedside.base};
export const bedLayout={
 headX:back-.032,centerZ:(nicheStart+nicheEnd)/2,length:2.10,width:1.68,
 mattressLength:2,mattressWidth:1.60
};
export const bedFootprint=rect(bedLayout.headX-bedLayout.length,bedLayout.headX,
 bedLayout.centerZ-bedLayout.width/2,bedLayout.centerZ+bedLayout.width/2);
// Shelves sit BEHIND the overhanging end, outside the bathroom's side wall.
// They share the exposed end face, without recessing or deepening the wardrobe.
const bathroomSide=point([529,493])[0]-.05;
export const bedroomBookcase={...rect(wardrobe.projecting.minX,bathroomSide-.008,end,end+.33),height:wardrobeHeight,bays:7};
export const bedSurround={...rect(back-.030,back,bedside.minZ,bridge.maxZ),base:.405,height:1.19};
export const bedroomFloorColliders=[bedFootprint,shoeUnit,bedside,rightBedside,bedroomBookcase,...Object.values(wardrobe)];

export const originalBedroom={wallX:left,nightstands:[1.96,4.14]};
export const bedroomColliders={
 '1':[rect(4.34,6.35,2.12,3.98),rect(7.02,7.62,1.02,5.04),
  ...originalBedroom.nightstands.map(z=>rect(4.535,4.985,z-.225,z+.225))],
 '2':[...bedroomFloorColliders,bridge,bridgeShelves]
};

// Finished faces of the hall recess between Bath 2 and the living room.
const hallBack=point([529,632])[0]-.05-.006;
export const hallNiche=rect(hallBack-.606,hallBack,point([529,632])[1]+.05,point([529,742])[1]-.05);
