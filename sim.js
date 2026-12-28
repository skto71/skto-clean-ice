/* Deterministic arena in metres. Only counts, poses and upgrades belong in the save. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const {PI,abs,hypot,sin,cos,floor}=Math;
const cx=-39, half=36.63, R=45, step=.91, rows=24, rise=.47, depth=.44+7*rise;
const spacing=.75,nx=150,nz=240;
const rack={x:12.62,z:-2.73,y:depth+1.35,name:'Стойка'};
const home={x:12.45,z:2.33,y:depth,name:'База'},lower={x:4.5,z:6.75,y:.08,name:'Приём'},garage={x:3.12,z:-6.75,y:.08,name:'Гараж'};
const radius=(x,z)=>hypot(x-cx,Math.max(0,abs(z)-half));
const tier=(x,z)=>floor((radius(x,z)-R)/step);
const floorY=(x,z)=>{let r=radius(x,z);return r<R?(r>42.3?.08:0):.44+rise*tier(x,z)};
const nodes=[],stands=[],sectors=[],cells=new Map();
const key=(x,z)=>floor(x/4)*1000+floor(z/4);
function append(n){
 n.id=nodes.length;nodes.push(n);const k=key(n.x,n.z);
 if(!cells.has(k))cells.set(k,[]);cells.get(k).push(n);
}
for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 const x=cx+(i-nx/2)*spacing,z=(j-nz/2)*spacing,r=radius(x,z);
 const y=floorY(x,z),amount=r>=R+step*7?0:Math.round((depth-y)*24/depth);
 append({x,z,y,amount,kind:r<42.3?'Лёд':r<R?'Проход':'Трибуны'})
}
const ground=nodes.length;
for(const side of [1,-1])for(const j of [0,-1,1,-2,2,-3,3,-4,4])
 sectors.push({name:(side===1?'А':'В')+(sectors.length%9+1),x:cx,z:j*8.14,a:side===1?0:PI,bend:false});
for(const side of [-1,1])for(let i=0;i<18;i++)
 sectors.push({name:(side<0?'Б':'Г')+(i+1),x:cx,z:side*half,a:side*(i+.5)*PI/18,bend:true});
function location(sec,r,u=0){
 const {a,x,z,bend}=sec;let angle=bend?a+u/r:a;
 return {x:x+cos(angle)*r-(bend?0:u*sin(a)),z:z+sin(angle)*r+(bend?0:u*cos(a)),a:angle}
}
for(const sec of sectors)for(let row=0;row<rows;row++){
 const r=R+(row+.5)*step,y=.44+row*rise;
 const width=sec.bend?PI*r/18:8.14,spacing=(width-1.42)/10;
 for(let i=-5;i<=5;i++){
  const stairs=i===0,u=stairs?0:Math.sign(i)*(.71+(abs(i)-.5)*spacing);
  if(sec===sectors[0]&&((row>=7&&row<=13&&abs(i)<=1)||(row===7&&i>0)))continue;
  const point=location(sec,r,u);
  const n={...point,y:y+(stairs?0:.46),amount:stairs?2:3,kind:stairs?'Ступени':'Кресла',stairs,row,i,sec:sec.name,width:stairs?1.32:spacing*.89};
  // Preserve seat ids from v3. Four small snow patches now sit on the apron in front of the rack.
  if(sec===sectors[0]&&row===7&&i<=-2){
   n.apron=true;n.x=12.18;n.y=depth;n.kind='Площадка';n.width=.54
  }
  append(n);stands.push(n)
 }
}
const total=nodes.reduce((sum,n)=>sum+n.amount,0);
const pad=(p,w)=>nodes.slice(0,ground).filter(n=>n.amount>0&&n.x>=3.65&&n.x<=5.4&&abs(n.z-p.z)<=w);
const oldGate=pad(garage,1);
garage.pad=nodes.slice(0,ground).filter(n=>n.x>=0&&n.x<=5.25&&abs(n.z-garage.z)<=3);
const insideGarage=new Set(garage.pad);lower.pad=pad(lower,.43);
// Name, price, snow per stroke, seconds per stroke, half width.
const tools=[
 ['Варежки',0,1,.65,.56],['Ложка',12,1.3,.56,.63],['Половник',36,2,.49,.69],
 ['Совок СРЦ-01',105,3,.44,.8],['Ведро',540,6,.40,1.04],
 ['Ручной комбайн',2450,11,.34,1.36],['Строительный фен',8200,18,.30,1.66],
 ['Огнемёт',19700,30,.28,2.1],['Трактор',61000,65,.23,2.8]
];
const lines=[
 'Метель старалась всю ночь. А у меня две варежки и чай в термосе. Прорвёмся.',
 'Ложка. Ну хоть чай размешать успел. А теперь за работу, родная.',
 'Вот это я понимаю, половник! Ещё бы знать, сколько тут порций.',
 'СРЦ-01… Совок ручной цельноштампованный. Название на полкатка, а снега берёт на полведра.',
 'Ведро! Сколько лет за ручку носил, а догадался черпать только сегодня.',
 'Комбайн ручной… Значит, гудеть будет он, а толкать опять мне. Ладно, поехали!',
 'Строительный фен. Наконец-то у нас со снегом будет тёплый разговор.',
 'Огнемёт! Эх, жалко, чайник дома оставил. Ну, держись, замочек.',
 'Здравствуй, трактор. Подвинься чуток, я с тобой тоже посижу.'
];
const COMBINE=5,DRYER=6,TORCH=7,TRACTOR=8;
const working=s=>s.tractor.driving?TRACTOR:s.level;
const melts=s=>s.tractor.driving?s.tractor.flames:s.level===DRYER||s.level===TORCH;
const bins=[24,42,72,126,210,360,600,960,1500];
const prices={heat:[7400,12900,18800,23000],bin:[42,115,285,680,1560,3100,6000,9800],rate:[90,270,760,1900],size:[145,380,940,2510],area:[120,340,870,2150],walk:[90,260,700,1600],motor:[550,1360,3100,5700],hold:[490,1350,3000,6200]};
const upgrades=Object.keys(prices);
const branches=['rate','size','area'];
const droneSkill=k=>k==='motor'||k==='hold';
const shared=upgrades.filter(k=>!branches.includes(k)&&!droneSkill(k));
const slots=u=>tools.map(()=>Object.fromEntries(branches.map(k=>[k,u?u[k]:0])));
const rank=(s,k,id=s.level)=>droneSkill(k)?kit(s,id!==false)[k]:branches.includes(k)?s.tuning[id][k]:s.upgrades[k];
const maxRank=k=>prices[k].length;
// v6 saves without a mask owned every tool up to s.owned. Keep that high-water mark
// for tractor eligibility and the drone category, but never grant skipped tools.
const inventory=s=>s.toolMask??((1<<(s.owned+1))-1);
const validId=id=>Number.isInteger(id)&&id>=0&&id<tools.length;
const owns=(s,id)=>validId(id)&&!!(inventory(s)&(1<<id));
const handTools=s=>tools.map((_,i)=>i).filter(i=>i<TRACTOR&&owns(s,i));
function nextTool(s,affordable=false){
 const available=i=>!owns(s,i)&&(!affordable||(!blocked(s,'tool',i)&&tools[i][1]<=coins(s)));
 for(let i=s.owned+1;i<=TRACTOR;i++)if(available(i))return i;
 for(let i=1;i<s.owned;i++)if(available(i))return i;
 return -1
}
function preview(s,id){
 const p={...s,level:id,tractor:{...s.tractor,driving:false}};
 if(!owns(s,id)){
  p.tuning=s.tuning.slice();p.tuning[id]={rate:0,size:0,area:0};
  if(id===TORCH)p.upgrades={...s.upgrades,heat:0}
 }
 return p
}
function canEquip(s,id){
 return !s.tractor.driving&&owns(s,id)&&id<TRACTOR&&s.carry<=capacity(preview(s,id))
}
function equip(s,id){
 if(!canEquip(s,id))return false;
 api.robots.pack(s);
 s.level=id;return true
}
function facingRack(s){
 const dx=rack.x-s.x,dz=rack.z-s.z,d=hypot(dx,dz);
 if(s.tractor.driving||d>3.75||dx<.14||s.x>12.48)return false;
 const yaw=Math.atan2(dx,-dz)-s.yaw;
 const pitch=Math.atan2(rack.y-elevation(s,s.x,s.z)-1.62,d);
 return cos(yaw)>cos(Math.min(.92,.24+Math.atan(.76/d)))&&abs(s.pitch-pitch)<.62
}
function start(){return {v:6,tractor:api.vehicle.start(),sortie:1,robots:[],kits:[{motor:0,hold:0},{motor:0,hold:0}],owned:0,tuning:slots(),thaw:0,x:12.38,z:0,pitch:-.39,yaw:-.61,level:0,carry:0,paid:0,spent:0,
 upgrades:Object.fromEntries(shared.map(k=>[k,0])),drones:[],clean:new Uint8Array(nodes.length)}}
const coins=s=>s.paid-s.spent;
const storage=[0,2,5,10,24,90,90,90,3600];
const binSize=s=>bins[s.upgrades.bin],bonus=(s,id=working(s))=>storage[id];
const personal=s=>binSize(s)+bonus(s,s.level),capacity=s=>binSize(s)+bonus(s);
const load=s=>s.tractor.driving?s.tractor.load:s.carry;
function addLoad(s,qty){if(s.tractor.driving)s.tractor.load+=qty;else s.carry+=qty}
const velocity=s=>3.15*(1+.065*s.upgrades.walk);
// Adjacent tools meet at 98% of the next base stat. Heat and size add independently.
function stat(id,k,level,heat=0){
 const value=t=>k==='rate'?1/t[3]:k==='size'?t[2]:t[4]*2;
 const base=value(tools[id]),cap=id===TRACTOR?base*({rate:1.4,size:1.48,area:1.38}[k]):value(tools[id+1])*.98;
 const warm=id===TORCH&&k==='size'?base*.09:0;
 return base+(cap-base-warm*maxRank('heat'))*level/maxRank(k)+warm*heat
}
const performanceOf=(s,k)=>stat(working(s),k,rank(s,k,working(s)),s.upgrades.heat);
const volume=s=>performanceOf(s,'size'),interval=s=>1/performanceOf(s,'rate'),reach=s=>performanceOf(s,'area')/2;
const kit=(s,worker=true)=>s.kits[worker?1:0];
const count=(s,worker)=>s.drones.filter(d=>d.worker===worker&&!d.retiring).length;
const generation=(s,worker)=>s.drones.find(d=>d.worker===worker&&!d.retiring)?.gen||0;
const flight=(s,worker=true,gen=generation(s,worker)||1)=>1.6+.24*kit(s,worker).motor+.22*(gen-1);
function cargo(s,worker,gen=generation(s,worker)||1){
 const hold=kit(s,worker).hold;
 if(worker)return [24,40,60][gen-1]+6*hold;
 return Math.round(capacity(s)*(.23+.01*gen+.01*hold))
}
const droneModels=['Лёгкий','Стандарт','Про'];
const dronePrices=[1500,2000,2900];
// Separate permanent generation unlocks by type. The entry model is available for free.
const research=[[0,4900,10300],[0,9900,19900]],discounted=[[0,750,1350],[0,1550,2900]];
const licenses=(s,w)=>(kit(s,w).licenses||0)|((1<<Math.max(1,generation(s,w)))-1);
function droneOffer(s,worker,gen){
 const current=generation(s,worker),qty=count(s,worker);
 const replace=current>0&&gen>current?qty:0;
 const valid=typeof worker==='boolean'&&Number.isInteger(gen)&&gen>=1&&gen<=3;
 const cost=valid?dronePrices[gen-1]:Infinity;
 const fee=valid&&!(licenses(s,worker)&(1<<(gen-1)))?(s.owned===TRACTOR?discounted:research)[+worker][gen-1]:0;
 let reason='';
 if(s.owned<COMBINE)reason='Нужен комбайн, фен или огнемёт.';
 else if(!valid||gen<current)reason='Поколение снято с продажи.';
 else if(replace&&s.drones.some(d=>d.worker===worker&&d.retiring))reason='Дождись возвращения прежней группы.';
 else if(s.paid===total)reason='Смена завершена.';
 return {cost,fee,replace,reason,current,qty}
}
function unlockDrone(s,worker,gen){
 if(!facingRack(s))return false;
 const {fee,reason}=droneOffer(s,worker,gen);
 if(reason||!fee||coins(s)<fee)return false;
 kit(s,worker).licenses=licenses(s,worker)|(1<<(gen-1));
 s.spent+=fee;return true
}
function buyDrone(s,worker,gen,confirmed=0,amount=1){
 if(!facingRack(s)||![1,5,10].includes(amount))return false;
 const {cost,fee,replace,reason}=droneOffer(s,worker,gen);
 if(reason||fee||confirmed!==replace||replace&&amount!==1||coins(s)<cost*amount)return false;
 if(replace){
  for(const d of s.drones)if(d.worker===worker){
   d.retiring=true;
   // A courier completes its last leg even if the player leaves the pickup point.
   if(!worker&&d.phase==='out'){d.lastX=s.x;d.lastZ=s.z}
  }
  s.drones=s.drones.filter(d=>!d.retiring||d.phase!=='wait'||d.cargo);
 }
 s.spent+=cost*amount;
 for(let j=0;j<amount;j++)s.drones.push({worker,gen,retiring:false,x:home.x,z:home.z,cargo:0,t:0,phase:'wait',goal:-1,burner:false,used:0});
 return true
}
const aboard=s=>s.drones.reduce((v,d)=>v+d.cargo,0);
const done=s=>s.paid+s.carry+s.tractor.load+aboard(s);
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const open=(s,p)=>!p.pad||p.pad.every(n=>s.clean[n.id]===n.amount);
function target(s){
 const base=s.tractor.driving?api.vehicle.depot:home;
 return open(s,lower)&&distance(s,lower)<distance(s,base)?lower:base
}
function zone(s){
 if(s.tractor.driving)return distance(s,api.vehicle.depot)<4.8?'garage':open(s,lower)&&distance(s,lower)<5?'lower':'';
 return distance(s,home)<3?'home':open(s,lower)&&distance(s,lower)<2.45?'lower':''}
function unload(s){if(!zone(s))return 0;let a=load(s);s.paid+=a;addLoad(s,-a);return a}
const burnerPrice=s=>s.owned===TRACTOR?2200:9600;
const needsBurner=d=>d.worker&&!d.burner&&!d.retiring;
function burnerLock(s){
 if(s.paid===total)return 'Смена завершена.';
 if(s.owned<COMBINE||!count(s,true))return 'Сначала купи сборщика.';
 if(kit(s).motor<maxRank('motor')||kit(s).hold<maxRank('hold'))return 'Улучши двигатель и отсек до 4/4.';
 return ''
}
function installBurners(s,amount){
 if(burnerLock(s))return false;
 const queue=s.drones.filter(needsBurner);
 const n=amount==='all'?queue.length:amount,price=n*burnerPrice(s);
 // Check the whole order before crediting any snow still on board.
 if(!Number.isSafeInteger(n)||n<1||n>queue.length||coins(s)<price)return false;
 s.spent+=price;
 for(let i=0;i<n;i++)api.aircrew.ignite(s,queue[i]);
 return true
}
const burnerIndex=k=>/^burner-[0-9]+$/.test(k)?Number(k.slice(7)):-1;
function price(s,k,id=k==='tool'?nextTool(s):s.level){
 if(k==='tool')return validId(id)&&!owns(s,id)?tools[id][1]:Infinity;
 if(k==='worker'||k==='courier')return droneOffer(s,k==='worker',generation(s,k==='worker')||1).cost;
 const d=s.drones[burnerIndex(k)];
 if(d&&needsBurner(d))return burnerPrice(s);
 const base=prices[k]?.[rank(s,k,id)]??Infinity;
 return droneSkill(k)&&s.owned===TRACTOR?Math.round(base*.25):base
}
function blocked(s,k,id=k==='tool'?nextTool(s):s.level){
 if((branches.includes(k)||k==='heat')&&!owns(s,id))return 'Инструмент пока не куплен.';
 if(k==='tool'&&(!validId(id)||owns(s,id)))return 'Нет доступной покупки.';
 if(k==='tool'&&id===TRACTOR){
  if(!owns(s,TORCH))return 'Нужен огнемёт с нагревом 3/4, чтобы открыть гараж.';
  if(!open(s,garage))return 'Откопай гараж. Маршрут есть во вкладке «Арена».';
  if(s.upgrades.heat<3)return 'Для замка нужен нагрев огнемёта 3-го уровня.';
  if(s.thaw<3)return 'Подойди к гаражу и нажми «Отогреть замок».'
 }
 if(k==='heat'&&id!==TORCH)return 'Доступно с огнемётом.';
 if(['worker','courier','motor','hold'].includes(k)||burnerIndex(k)>=0){
  if(s.owned<COMBINE)return 'Нужен комбайн, фен или огнемёт.';
  if(droneSkill(k)&&!count(s,id!==false))return 'Купи дрон этого типа на стойке.';
  if(burnerIndex(k)>=0)return burnerLock(s)
 }
 return ''
}
function canThaw(s){return !s.tractor.driving&&!api.vehicle.onTop(s)&&s.level===TORCH&&s.upgrades.heat>=3&&open(s,garage)&&s.x<.45&&s.x> -2.95&&abs(s.z-garage.z)<2.7&&s.thaw<3}
function thawLock(s,dt){
 if(!canThaw(s)||!Number.isFinite(dt)||dt<=0)return false;
 s.thaw=Math.min(3,s.thaw+dt);return true
}
function buy(s,k,id=k==='tool'?nextTool(s):s.level){
 if(k==='worker'||k==='courier')return buyDrone(s,k==='worker',generation(s,k==='worker')||1);
 if(k==='tool'&&!facingRack(s))return false;
 if(blocked(s,k,id))return false;
 const cost=price(s,k,id);
 if(!Number.isFinite(cost)||coins(s)<cost||s.paid===total)return false;
 if(k==='tool'){
  s.toolMask=inventory(s)|(1<<id);s.owned=Math.max(s.owned,id);
  s.tuning[id]={rate:0,size:0,area:0};
  if(id===TORCH)s.upgrades.heat=0;
  if(id!==TRACTOR&&canEquip(s,id))equip(s,id)
 }else if(branches.includes(k))s.tuning[id][k]++;
 else if(droneSkill(k))kit(s,id!==false)[k]++;
 else if(burnerIndex(k)>=0)api.aircrew.ignite(s,s.drones[burnerIndex(k)]);
 else s.upgrades[k]++;
 s.spent+=cost;
 return true
}
function height(s,n){
 if(n.id>=ground)return n.y+.12*(1-s.clean[n.id]/n.amount);
 if(!n.amount)return n.y;
 return depth-(depth-n.y)*s.clean[n.id]/n.amount
}
function elevation(s,x,z){
 const i=clamp(nx/2+(x-cx)/spacing,0,nx-.001),j=clamp(nz/2+z/spacing,0,nz-.001);
 const k=floor(i)+floor(j)*(nx+1),a=i%1,b=j%1;
 const h=id=>height(s,nodes[id]);
 const sample=l=>h(l)*(1-a)+h(l+1)*a;
 const groundHeight=floorY(x,z);
 if(groundHeight>=depth)return groundHeight;
 return Math.max(groundHeight,sample(k)*(1-b)+sample(k+nx+1)*b)
}
// The portal terminates at the first full tread above its roof.
const portal={front:12.81,back:18.74,half:1.43};
function outsidePortal(x,z,ox,oz){
 const a=portal.front-.24,b=portal.back+.24,c=portal.half+.24;
 if(x>a&&x<b&&abs(z)<c){
  if(ox<=a||ox>=b)x=ox<=a?a:b;
  else if(abs(oz)>=c)z=oz<0?-c:c;
  else if(x-a<Math.min(c-abs(z),b-x))x=a;
  else if(b-x<c-abs(z))x=b;
  else z=z<0?-c:c
 }
 return {x,z}
}
function resolveObstacles(x,z,ox,oz){
 const a=12.08,b=13.45,c=-4.14,d=-1.38;
 if(x>a&&x<b&&z>c&&z<d){
  if(ox<=a||ox>=b)x=ox<=a?a:b;
  else if(oz<=c||oz>=d)z=oz<=c?c:d;
  else x=x<(a+b)*.5?a:b
 }
 return outsidePortal(x,z,ox,oz)
}
function move(s,forward,side,dt){
 if(dt>.05){const n=Math.ceil(dt/.05);for(let i=0;i<n;i++)move(s,forward,side,dt/n);return}
 if(s.tractor.driving)return api.vehicle.drive(s,clamp(forward,-1,1),clamp(side,-1,1),dt);
 const k=dt*velocity(s)/Math.max(1,hypot(forward,side)),a=cos(s.yaw),b=sin(s.yaw);
 let x=s.x+(b*forward+a*side)*k,z=s.z+(-a*forward+b*side)*k;
 const centerZ=clamp(z,-half,half),r=radius(x,z),edge=R+step*rows-.29;
 if(r>edge){x=cx+(x-cx)*edge/r;z=centerZ+(z-centerZ)*edge/r}
 for(const p of [home,lower]){
  if(p!==home&&!open(s,p))continue;
  const d=hypot(x-p.x,z-p.z),pad=.96;
  if(d<pad){const angle=Math.atan2(z-p.z,x-p.x);x=p.x+cos(angle)*pad;z=p.z+sin(angle)*pad}
 }
 const above=api.vehicle.upperStep(s);
 if(api.vehicle.solid(s,x,z,above)){
  if(!api.vehicle.solid(s,x,s.z,above))z=s.z;
  else if(!api.vehicle.solid(s,s.x,z,above))x=s.x;
  else return
 }
 Object.assign(s,resolveObstacles(x,z,s.x,s.z));
 api.vehicle.settle(s,above)
}
function nearby(x,z,visit){
 const center=key(x,z);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const list=cells.get(center+i*1000+j);if(list)for(const n of list)visit(n)
 }
}
function covered(s,n){return n.id>=ground&&n.row<7&&elevation(s,n.x,n.z)>n.y+.34}
function near(s,point=s,local=false,iceOnly=false){
 let best=Infinity,found;
 const check=n=>{
  if(n.amount<=s.clean[n.id]||iceOnly&&n.kind!=='Лёд')return;
  let d=(n.x-point.x)**2+(n.z-point.z)**2;
  if(d<best&&!covered(s,n)){best=d;found=n}
 };
 if(local)nearby(point.x,point.z,check);else for(const n of nodes)check(n);
 return found
}
// Share each cut between nearby vertices. Height differences bias the cut towards the high edge.
function scoop(s,budget){
 if(api.robots.held(s))return [];
 const driving=s.tractor.driving,yaw=driving?s.tractor.yaw:s.yaw;
 const hot=melts(s),q=reach(s),f=sin(yaw),g=-cos(yaw),aim=driving?2.45:clamp(1.63+s.pitch*1.14,.16,1.82);
 const options=[];
 const consider=n=>{
   if(s.clean[n.id]>=n.amount||driving&&n.kind!=='Лёд')return;
   // Snow over the roof can be pulled down from the shutter without entering a wall.
   const shutter=!driving&&s.x<=.12&&insideGarage.has(n);
   const x=(shutter?Math.min(n.x,.62):n.x)-s.x,z=n.z-s.z,u=x*f+z*g,v=x*g-z*f;
   if(u<-.44||u>1.55+q||abs(v)>q||!driving&&s.pitch>.77)return;
   const h=height(s,n);
   if(covered(s,n))return;
   options.push({n,score:(u-aim)**2+v*v*1.48-.72*h})
 };
 nearby(s.x,s.z,consider);
 if(!driving&&s.x<0&&s.x>=-3.1&&abs(s.z-garage.z)<6){
  for(const n of garage.pad)if(n.x>=4)consider(n)
 }
 options.sort((a,b)=>a.score-b.score);
 const changed=[];
 budget=hot?floor(budget):Math.min(floor(budget),capacity(s)-load(s));
 while(budget>0&&options.length){
   const {n}=options.shift();
   if(s.clean[n.id]>=n.amount)continue;
   s.clean[n.id]++;if(hot)s.paid++;else addLoad(s,1);budget--;changed.push(n.id);
   if(s.clean[n.id]<n.amount)options.push({n})
 }
 return changed
}
function droneTick(s,dt,hit=()=>{}){return api.aircrew.tick(s,dt,hit)}
function serialize(s){return JSON.stringify({...s,clean:Array.from(s.clean,n=>n.toString(36)).join('')})}
function restore(raw){
 try{
  const s=JSON.parse(raw);
  if(s.v===2)return migrate(s);
  if(s.v===3){
   s.tuning=slots(s.upgrades);s.owned=s.level;s.v=4;
   for(const k of branches)delete s.upgrades[k]
  }
  if(s.v===4){
   s.v=5;s.robots=[];
   s.kits=[0,1].map(()=>({hold:s.upgrades.hold,motor:s.upgrades.motor}));
   delete s.upgrades.hold;delete s.upgrades.motor;
   for(const d of s.drones){d.gen=1;d.retiring=false}
  }
  const legacy=s.v===5;
  if(legacy){
   s.v=6;delete s.assist;s.sortie=1;s.tractor=api.vehicle.start();
   if(s.level===TRACTOR){s.level=TORCH;s.tractor.load=s.carry;s.carry=0}
  }
  if(s.v!==6||!api.robots.valid(s)||!Array.isArray(s.kits)||s.kits.length!==2||
   !s.kits.every(o=>['hold','motor'].every(k=>Number.isInteger(o[k])&&o[k]>=0&&o[k]<=maxRank(k))))return;
  if(!Number.isFinite(s.thaw)||s.thaw<0||s.thaw>3||typeof s.clean!=='string'||s.clean.length!==nodes.length||/[^0-9a-o]/.test(s.clean))return;
  if(!Number.isInteger(s.owned)||!tools[s.owned]||s.level>s.owned||s.tuning.length!==tools.length)return;
  const mask=inventory(s);
  if(!Number.isInteger(mask)||mask<1||mask>=(1<<tools.length)||!owns(s,0)||!owns(s,s.level)||!owns(s,s.owned)||mask>=(1<<(s.owned+1)))return;
  if(s.kits.some(k=>k.licenses!==undefined&&(!Number.isInteger(k.licenses)||k.licenses<1||k.licenses>7)))return;
  if(!s.tuning.every(o=>branches.every(k=>Number.isInteger(o[k])&&o[k]>=0&&o[k]<=maxRank(k))))return;
  if(!Number.isInteger(s.level)||s.level>=TRACTOR||!tools[s.level]||!shared.every(k=>Number.isInteger(s.upgrades[k])&&s.upgrades[k]>=0&&s.upgrades[k]<=prices[k].length))return;
  if(![s.paid,s.spent,s.carry,s.sortie].every(n=>Number.isSafeInteger(n)&&n>=0)||coins(s)<0||s.carry>personal(s)||s.sortie>4294967295)return;
  if(![s.x,s.z,s.pitch,s.yaw].every(Number.isFinite)||radius(s.x,s.z)>R+step*rows||abs(s.pitch)>1.6)return;
  if(!Array.isArray(s.drones)||!s.drones.every(d=>Number.isInteger(d.gen)&&d.gen>=1&&d.gen<=3&&
   typeof d.retiring==='boolean'&&(d.retiring?d.gen<generation(s,d.worker):d.gen===generation(s,d.worker))&&
   (!d.retiring||d.worker||d.phase!=='out'||[d.lastX,d.lastZ].every(Number.isFinite))&&
   (d.phase!=='wait'||!d.cargo)&&typeof d.worker==='boolean'&&typeof d.burner==='boolean'&&(!d.burner||d.worker)&&Number.isInteger(d.used)&&d.used>=0&&d.used<=240&&(d.fire===undefined||d.fire>=0&&d.fire<1&&Number.isFinite(d.fire))&&['wait','back','out'].includes(d.phase)&&[d.x,d.z,d.t].every(Number.isFinite)&&Number.isSafeInteger(d.cargo)&&d.cargo>=0&&d.cargo<=(d.worker?cargo(s,true,d.gen):1530)&&(legacy||!d.burner||!d.cargo)&&(!d.worker||d.phase!=='out'||!!nodes[d.goal])))return;
  s.clean=Uint8Array.from(s.clean,n=>parseInt(n,36));
  if(nodes.some(n=>s.clean[n.id]>n.amount)||done(s)!==s.clean.reduce((a,b)=>a+b,0))return;
  if(legacy){
   if(s.owned===TRACTOR)s.thaw=3;
   // Preserve the work that unlocked the old, narrower garage.
   if(s.thaw>0||open(s,{pad:oldGate}))for(const n of garage.pad){
    s.paid+=n.amount-s.clean[n.id];s.clean[n.id]=n.amount
   }
   for(const d of s.drones)if(d.burner){
    if(d.retiring){s.paid+=d.cargo;d.cargo=0;d.phase='back'}
    else api.aircrew.ignite(s,d)
   }
  }
  if(!api.vehicle.valid(s))return;
  if(!s.tractor.driving){Object.assign(s,resolveObstacles(s.x,s.z,s.x,s.z));api.vehicle.recover(s)}
  return s
 }catch{return}
}
// Remap the original grid in world coordinates. Transfer seats by sector and row.
function migrate(old){
 if(!Number.isInteger(old.level)||old.level<0||old.level>4||old.clean.length!==19719||/[^0-9a-o]/.test(old.clean))return;
 const s={...old,v:3,clean:new Uint8Array(nodes.length),level:[0,3,4,5,8][old.level],thaw:old.level===4?3:0,
  upgrades:{...old.upgrades,heat:old.level===4?3:0},
  drones:old.drones.map(d=>({...d,phase:d.cargo?'back':'wait',t:0,goal:-1,burner:false,used:0}))};
 const seats=new Map(stands.map(n=>[[n.sec,n.row,n.i].join(),n]));
 let i=0,extra=0;
 function copy(n){
  const count=parseInt(old.clean[i++],36);
  const fit=n?Math.min(count,n.amount-s.clean[n.id]):0;
  if(fit)s.clean[n.id]+=fit;
  extra+=count-fit
 }
 for(let z=0;z<=138;z++)for(let x=0;x<=84;x++)copy(nodes[(z+51)*(nx+1)+x+61]);
 for(let sec=0;sec<30;sec++){
  const name=sec<10?(sec<5?'А':'В')+(sec%5+1):(sec<20?'Б':'Г')+(1+floor((sec%10+.5)*1.8));
  for(let row=0;row<24;row++)for(let j=-5;j<=5;j++){
   if(sec===0&&((row>=7&&row<=10&&abs(j)<=1)||(row===7&&j>0)))continue;
   copy(seats.get([name,row,j].join()))
  }
 }
 if(i!==old.clean.length)return;
 if(extra)for(const n of nodes){
   const fit=Math.min(extra,n.amount-s.clean[n.id]);
   s.clean[n.id]+=fit;extra-=fit;if(!extra)break
 }
 return restore(serialize(s))
}
const api={inventory,owns,handTools,nextTool,bonus,stat,unlockDrone,needsBurner,burnerLock,burnerPrice,installBurners,working,load,addLoad,binSize,personal,covered,nearby,kit,generation,droneModels,droneOffer,buyDrone,rack,facingRack,canEquip,equip,preview,rank,maxRank,branches,portal,COMBINE,DRYER,TORCH,TRACTOR,melts,lines,blocked,canThaw,thawLock,start,total,ground,nodes,stands,sectors,location,rows,step,depth,rise,R,half,cx,spacing,nx,nz,home,garage,lower,open,tools,capacity,velocity,volume,interval,reach,flight,cargo,count,aboard,done,price,buy,upgrades,coins,zone,target,unload,near,height,elevation,move,scoop,droneTick,serialize,restore,clamp,distance,tier,radius};
api.vehicle=(typeof module!=='undefined'?require('./vehicle.js'):root.makeVehicle)(api);
api.aircrew=(typeof module!=='undefined'?require('./flight.js'):root.makeFlight)(api);
api.robots=(typeof module!=='undefined'?require('./robots.js'):root.makeRobots)(api);
if(typeof module!=='undefined')module.exports=api;else root.IceSim=api;
})(globalThis);
