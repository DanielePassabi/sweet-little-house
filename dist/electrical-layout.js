// Centimetres above the floor, lateral offsets in cm as seen facing the plate.
// The coordinates follow the existing drawing. These are visual estimates from
// 11 Dec 2026, independent of the chosen furniture configuration.
import {point, walls} from './model.js';
import {bathroomTileFinish} from './bathroom-tiles.js?v=20261214-1';

export const deviceTypes={
 socket:{category:'power',label:'Punto presa'},
 round:{category:'power',label:'Presa a incasso'},
 vertical:{category:'power',label:'Prese in verticale'},
 switch:{category:'control',label:'Interruttore'},
 intercom:{category:'other',label:'Videocitofono'},
 port:{category:'other',label:'Connettore da verificare'},
 blank:{category:'blank',label:'Placca cieca'}
};
const low=[['socket',30]];
const bedside=[...low,['switch',70]];
const entrance=[...low,['switch',110]];
const bank=[['port',30,-15],['socket',30],['blank',30,15]];
const groups=[
 // Room, description, photo or frame, wall axis, centre line, coordinate
 // along the wall, sign of its inward normal, [device, height, offset].
 ['living','Ingresso · portoncino','Ingresso','z',1114,842,-1,
  [...low,['switch',100],['switch',115],['intercom',150],['blank',150,21]]],
 ['living','Soggiorno · parete TV','Soggiorno (1)','x',290,795,1,
  [['port',30,-15],['socket',30],['port',30,15]]],
 ['living','Soggiorno · passaggio notte','Soggiorno (1)','z',742,350,1,
  [['switch',110],['blank',150]]],
 ['living','Soggiorno · angolo divano','Soggiorno (2)','z',742,680,1,low],
 ['living','Cucina · parete corta','Cucina (1)','z',1114,720,1,[['socket',110]]],
 ['living','Cucina · piano di lavoro','Cucina (1)','x',875,1145,-1,[['round',110]]],
 ['living','Cucina · sotto il lavello','Cucina (1)','x',875,1208,-1,[['vertical',35]]],
 ['living','Cucina · angolo terrazza','Cucina (2)','z',1350,340,-1,
  [['port',30,-15],['socket',30],['port',30,15]]],
 ['living','Cucina · portafinestra','Cucina (2)','x',290,1264,1,entrance],

 ['bedroom','Lato finestra · comodino','Camera Matrimoniale (2)','x',409,213,1,bedside],
 ['bedroom','Lato porta · comodino','Camera Matrimoniale (2)','x',409,410,1,bedside],
 ['bedroom','Parete del Bagno 2','Camera Matrimoniale (1)','z',493,620,-1,bank],
 ['bedroom','Accesso alla camera','Bagno Non Finestrato (2)','x',409,510,1,
  [...entrance,['blank',145]]],

 ['room2','Lato finestra · comodino','Camera II (1)','x',30,88,1,bedside],
 ['room2','Lato porta · comodino','Camera II (2)','x',30,283,1,bedside],
 ['room2','Rientranza all’ingresso','Camera II (2)','z',320,243,-1,entrance],
 ['room2','Nicchia vicino alla finestra','Camera II (3)','x',409,96,-1,bank],

 ['room3','Studio · accanto alla porta','Studio','x',300.32,665,-1,[['switch',110]]],
 ['room3','Studio · angolo interno','Studio','x',300.32,748,-1,low],
 ['room3','Studio · lato finestra','Studio · Video 0:10','z',775,76,-1,bank],

 ['bath1','Parete del lavabo','Bagno Finestrato (1)','z',498,239,-1,[['round',110]]],
 ['bath1','Accanto alla porta','Bagno Finestrato (1)','x',270,474,-1,entrance],
 ['bath1','Tra bidet e WC','Bagno Finestrato (2)','z',320,192,1,[['round',85]]],
 ['bath2','Parete del lavabo','Bagno Non Finestrato (3)','z',493,549,1,[['round',110]]],
 ['bath2','Accanto alla porta','Bagno Non Finestrato (2)','x',529,523,1,[['switch',110]]],
 ['bath2','Tra bidet e WC','Bagno Non Finestrato (1)','x',712,601,-1,[['round',85]]],

 ['hall','Esterno del Bagno 1','Bagno Finestrato (1)','x',270,474,1,entrance],
 ['hall','Scatole accanto allo studio','Video 0:00','x',300.32,531,1,
  [['blank',30,-15],['blank',30],['blank',30,15]],'Nel video le scatole sono aperte. Le coperture sono ipotizzate.']
];

export const electricalGroups=groups.map(([room,title,source,axis,line,along,side,devices,note],index)=>{
 const i=axis==='x'?0:1;
 const wall=walls.find(({a,b})=>a[i]===line&&b[i]===line&&a[1-i]<=along&&b[1-i]>=along);
 if(!wall)throw new Error('Parete assente per '+title);
 const [nx,nz]=i===0?[side,0]:[0,side];
 const [ax,az]=point(i===0?[line,along]:[along,line]);
 const depth=wall.t/2+(room.startsWith('bath')?bathroomTileFinish.thickness:0);
 const x=ax+depth*nx,z=az+depth*nz;
 const plates=devices.map(([type,height,offset=0])=>({
  type,height,offset,...deviceTypes[type],x:x+nz*offset/100,y:height/100,z:z-nx*offset/100
 }));
 return {id:index+1,room,title,source,note,x,z,nx,nz,plates};
});
