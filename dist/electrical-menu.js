import {Vector3} from './vendor/three.module.js';
import {rooms,insidePolygon,point,canStand} from './model.js';
import {parquetPolygons,parquetRoomIds} from './floor-layout.js?v=20261016-1';
import {electricalGroups} from './electrical-layout.js?v=20261214-2';

const name=id=>id==='room3'?'Camera 3 · Studio':rooms.find(r=>r.id===id).name;
const count=(n,one,many)=>n+' '+(n===1?one:many);
const number=g=>String(g.id).padStart(2,'0');
const matches=(p,kind)=>!kind||p.category===kind;
// A mixed group keeps each colour even when plates stack in the plan.
export function markerRing(plates){
 const categories=[...new Set(plates.map(p=>p.category))];
 const colors=categories.map(category=>'var(--point-'+category+')');
 if(colors.length===1)return colors[0];
 return 'conic-gradient('+colors.map((color,i)=>color+' '+100*i/colors.length+'% '+100*(i+1)/colors.length+'%').join(',')+')';
}

// Find a clear place for the numbered badge. The small dots always stay at
// the projected plate centres, including stacked plates in the plan view.
export function badgePosition(x,y,placed,width,height,size,spacing=26){
 const r=size/2+3;
 for(let ring=0;ring<=5;ring++){
  const steps=8+ring*4,distance=spacing+ring*21;
  for(let j=0;j<steps;j++){
   const angle=-Math.PI/2+2*Math.PI*j/steps;
   const a=x+Math.cos(angle)*distance,b=y+Math.sin(angle)*distance;
   if(a<r||b<r||a>width-r||b>height-r)continue;
   if(placed.every(p=>(a-p.x)**2+(b-p.y)**2>=(size+3)**2))return {x:a,y:b};
  }
 }
 return {x,y};
}

// The access recess belongs to the master bedroom but extends outside its
// label polygon. A wall-mounted group must be viewed from its own side.
export function electricalViewpoint(group,clear){
 const polygon=group.room==='bedroom'?parquetPolygons[parquetRoomIds.indexOf('bedroom')]:rooms.find(r=>r.id===group.room).polygon;
 const {x,z,nx,nz}=group;
 const heights=group.plates.map(p=>p.y);
 const target=Math.max(...heights)-Math.min(...heights)>1?1.85:1.28;
 let best=null,score=Infinity;
 for(const distance of [1.32,1.08,1.56,.84,1.85,2.1,.65]){
  for(const offset of [0,.28,-.28,.56,-.56,.85,-.85,1.1,-1.1,1.45,-1.45,1.8,-1.8]){
   const px=x+nx*distance+nz*offset,pz=z+nz*distance-nx*offset;
   const cost=Math.abs(Math.hypot(distance,offset)-target)+.30*Math.abs(offset)+Math.max(0,Math.abs(offset)-distance)*.4;
   if(cost>=score||!insidePolygon(px,pz,polygon)||!clear(px,pz))continue;
   // Avoid looking across another wall at a notch in the floor plan.
   let blocked=false;
   for(let f=.05;f<1;f+=.05){
    if(!canStand(x+(px-x)*f,z+(pz-z)*f,.01)){blocked=true;break;}
   }
   if(!blocked){best=[px,pz];score=cost;}
  }
 }
 return best;
}

export function createElectricalMenu({context,invalidate,prepare,focusRoom,focusGroup,showPanel,showScene}){
 const el=id=>document.getElementById('power-'+id);
 const toggle=el('toggle'),menu=el('menu'),layer=el('markers');
 const room=el('room'),select=el('group'),info=el('info'),detail=el('detail');
 const viewer=document.getElementById('viewer');
 const projected=new Vector3();
 let current=null,visible=[],kind='';
 for(const r of rooms)room.add(new Option(name(r.id),r.id));
 function element(tag,className){
  const node=document.createElement(tag);node.className=className;layer.append(node);return node;
 }
 // On a phone, let the user zoom into a room before showing its numbers.
 const labels=rooms.map(r=>{
  const leader=element('span','power-line');
  const label=element('button','power-room-label');
  label.textContent=r.id==='bedroom'?'Matrimoniale':r.id==='room3'?'Studio':r.name;
  label.onclick=()=>{room.value=r.id;filter();focusRoom(r.id);};
  return {id:r.id,label,leader,at:point(r.label)};
 });
 const markers=electricalGroups.map(group=>{
  const line=element('span','power-line');
  const dots=group.plates.map(p=>{
   const dot=element('span','power-dot');dot.dataset.kind=p.category;return dot;
  });
  const button=element('button','power-pin');
  button.type='button';button.textContent=number(group);
  button.title=name(group.room)+' · '+group.title;
  button.onclick=()=>{prepare();choose(group);reveal();};
  return {group,button,dots,line};
 });
 function reveal(){
  showPanel();menu.open=true;
  menu.scrollIntoView({block:'nearest'});
 }
 function choose(group){
  current=group;select.value=group?.id??'';
  invalidate();
  for(const m of visible)m.button.setAttribute('aria-pressed',String(m.group===group));
  detail.hidden=!current;
  if(!current){
   info.textContent=!visible.length?'Nessun punto documentato per questa selezione.':
    kind==='blank'?'Le scatole aperte nelle riprese sono rappresentate con placche cieche.':
    kind==='other'?'Videocitofono e connettori da identificare.':
    'Scegli un gruppo per vedere le altezze stimate. Premi di nuovo il filtro attivo per rimuoverlo.';
   return;
  }
  info.textContent=name(group.room)+' · Quote stimate da terra';
  const devices=el('devices');devices.replaceChildren();
  const rows=new Map();
  for(const p of group.plates.filter(p=>matches(p,kind))){
   const key=p.type+p.height;
   if(!rows.has(key))rows.set(key,{...p,n:0});
   rows.get(key).n++;
  }
  for(const {n,label,height,category} of rows.values()){
   const row=document.createElement('div'),icon=document.createElement('i'),value=document.createElement('b');
   icon.dataset.kind=category;value.textContent='≈ '+height+' cm';
   row.append(icon,(n>1?n+' × ':'')+label,value);devices.append(row);
  }
  el('source').textContent=(group.source.startsWith('Video')?'':'Foto · ')+group.source+(group.note?' · '+group.note:'');
 }
 const filters=[...menu.querySelectorAll('[data-kind]')];
 for(const button of filters)button.onclick=()=>{
  activate();kind=kind===button.dataset.kind?'':button.dataset.kind;
  filter(current);
 };
 function filter(selected=null){
  for(const button of filters)button.setAttribute('aria-pressed',String(kind===button.dataset.kind));
  visible=[];let total=0;
  for(const m of markers){
   const {group,button,dots,line}=m;
   const plates=group.plates.filter(p=>matches(p,kind));
   const show=(!room.value||room.value===group.room)&&plates.length>0;
   button.hidden=line.hidden=true;
   for(const dot of dots)dot.hidden=true;
   if(!show)continue;
   button.style.setProperty('--ring',markerRing(plates));
   const description=[...new Set(plates.map(p=>p.label))].join(', ');
   button.setAttribute('aria-label',number(group)+' · '+button.title+' · '+description);
   total+=plates.length;visible.push(m);
  }
  select.disabled=!total;
  select.replaceChildren(new Option(count(visible.length,'gruppo','gruppi')+' · '+count(total,'placca','placche'),''));
  for(const {group:g} of visible)select.add(new Option(number(g)+' · '+g.title,g.id));
  choose(visible.some(m=>m.group===selected)?selected:null);
 }
 function activate(){
  prepare();toggle.checked=true;layer.hidden=false;
  viewer.classList.add('power-on');invalidate();
 }
 function open(id){
  activate();room.value=id??'';kind='';filter();reveal();
 }
 function close(){
  toggle.checked=false;layer.hidden=true;viewer.classList.remove('power-on');invalidate();
 }
 toggle.onchange=()=>toggle.checked?activate():close();
 room.onchange=()=>{activate();filter();focusRoom(room.value);};
 select.onchange=()=>{
  activate();
  const group=visible.find(m=>m.group.id===Number(select.value))?.group;
  choose(group);
  if(group&&context().view==='walk')focusGroup(group,'walk');
 };
 function inspect(mode){
  activate();showScene();focusGroup(current,mode);
 }
 el('plan').onclick=()=>inspect('plan');
 el('visit').onclick=()=>inspect('walk');
 el('show').onclick=()=>{activate();showScene();};
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest?.('input,select,textarea,[contenteditable=true]'))return;
  if(e.key==='Escape'&&toggle.checked&&!context().walking)close();
  if(e.code==='KeyP'&&!document.body.classList.contains('is-starting')){
   if(toggle.checked)close();else open(context().selected);
  }
 });
 function follow(id){
  if(room.value===(id??''))return;
  room.value=id??'';filter(current);
 }
 filter();
 const size=matchMedia('(pointer:coarse)').matches?32:28;
 function draw(camera,width,height){
  if(!toggle.checked)return;
  const placed=[],{view,selected,walking}=context(),walk=view==='walk';
  const compact=!walk&&!room.value&&width<=650;
  const labelPositions=[];
  for(const {id,label,leader,at:[x,z]} of labels){
   leader.hidden=true;
   label.hidden=!compact||!visible.some(m=>m.group.room===id);
   if(label.hidden)continue;
   projected.set(x,.2,z).project(camera);
   if(Math.abs(projected.z)>1){label.hidden=true;continue;}
   const a=(projected.x+1)*width/2,b=(1-projected.y)*height/2;
   const pos=[[0,0],[0,-30],[0,30],[-60,0],[60,0],[-60,30],[60,30],[-60,-30],[60,-30],[0,-60],[0,60]]
    .map(([dx,dy])=>({x:a+dx,y:b+dy,dx,dy}))
    .find(p=>p.x>44&&p.x<width-44&&labelPositions.every(o=>Math.abs(p.x-o.x)>=86||Math.abs(p.y-o.y)>=28));
   if(!pos){label.hidden=true;continue;}
   labelPositions.push(pos);
   label.style.left=pos.x+'px';label.style.top=pos.y+'px';
   leader.hidden=!pos.dx&&!pos.dy;
   leader.style.width=Math.hypot(pos.dx,pos.dy)+'px';
   leader.style.transform='translate('+a+'px,'+b+'px) rotate('+Math.atan2(pos.dy,pos.dx)+'rad)';
  }
  for(const {group,button,line,dots} of visible){
   let anchor=null;
   const chosen=current===group;
   const hide=walk&&(selected!==group.room||!walking&&current&&!chosen);
   for(const [i,p] of group.plates.entries()){
    const dot=dots[i];
    if(hide||!matches(p,kind)){dot.hidden=true;continue;}
    projected.set(p.x,p.y,p.z).project(camera);
    dot.hidden=Math.abs(projected.z)>1||Math.abs(projected.x)>1||Math.abs(projected.y)>1;
    if(dot.hidden)continue;
    const x=(projected.x+1)*width/2,y=(1-projected.y)*height/2;
    dot.classList.toggle('chosen',chosen);
    if(walk){
     const w=p.type==='vertical' ? .077 : p.type==='intercom' ? .128 : .116;
     const h=p.type==='vertical'||p.type==='intercom' ? .18 : .078;
     let rx=0,ry=0;
     for(const u of [-w/2,w/2])for(const v of [-h/2,h/2]){
      projected.set(p.x+u*group.nz,p.y+v,p.z-u*group.nx).project(camera);
      rx=Math.max(rx,Math.abs((projected.x+1)*width/2-x));
      ry=Math.max(ry,Math.abs((1-projected.y)*height/2-y));
     }
     dot.style.width=2*rx+10+'px';dot.style.height=2*ry+10+'px';
    }else if(dot.style.width){dot.style.width=dot.style.height='';}
    dot.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    if(!anchor||y<anchor.y)anchor={x,y};
   }
   button.hidden=line.hidden=compact||!anchor||(walk&&chosen);if(button.hidden)continue;
   const badge=badgePosition(anchor.x,anchor.y,placed,width,height,size,walk?62:26);placed.push(badge);
   button.style.transform='translate('+(badge.x-size/2)+'px,'+(badge.y-size/2)+'px)';
   const dx=badge.x-anchor.x,dy=badge.y-anchor.y;
   line.style.width=Math.hypot(dx,dy)+'px';
   line.hidden=walk;
   line.style.transform='translate('+anchor.x+'px,'+anchor.y+'px) rotate('+Math.atan2(dy,dx)+'rad)';
  }
 }
 return {open,close,follow,draw,get enabled(){return toggle.checked;}};
}
