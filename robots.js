// Arc length along the inner edge and distance from the oval axis provide a
// continuous route around the bowl, including the seam between the two curves.
function makeRobots(G){
 'use strict';
 const {abs,PI,hypot,sin,cos,min,max,floor}=Math;
 const {cx,R,half,step,rows,ground,sectors,nodes,distance,clamp}=G;
 const price=650,limit=floor(sectors.length/2),speed=.83,period=3.6;
 const arc=PI*R,lap=4*half+2*arc,edge=R+step*rows;
 const delta=(a,b)=>((a-b+lap*1.5)%lap+lap)%lap-lap*.5;
 function along({x,z}){
  if(z>half)return half+R*Math.atan2(z-half,x-cx);
  if(z< -half)return 3*half+2*arc+R*Math.atan2(z+half,x-cx);
  return x>=cx?z:2*half+arc-z
 }
 function point(q,r){
  q=(q+lap+half)%lap-half;
  if(q<=half)return {x:cx+r,z:q};
  if(q<=half+arc){const a=(q-half)/R;return {x:cx+cos(a)*r,z:half+sin(a)*r}}
  if(q<=3*half+arc)return {x:cx-r,z:2*half+arc-q};
  const a=(q-3*half-arc)/R;return {x:cx-cos(a)*r,z:-half-sin(a)*r}
 }
 const centers=sectors.map(sec=>along(G.location(sec,R)));
 function sector(p){
  const q=along(p);let best=Infinity,index=0;
  centers.forEach((v,i)=>{const d=abs(delta(v,q));if(d<best){best=d;index=i}});
  return index
 }
 const groups=sectors.map(()=>[]),section=new Int16Array(nodes.length).fill(-1);
 const seats=sectors.map(()=>Array.from({length:rows},()=>[]));
 for(const n of nodes){
  if(n.id<ground&&(!n.amount||n.kind!=='Трибуны'))continue;
  const i=n.id<ground?sector(n):sectors.findIndex(sec=>sec.name===n.sec);
  section[n.id]=i;groups[i].push(n);
  if(n.id>=ground)seats[i][n.row].push(n)
 }
 const held=s=>s.robots.find(b=>b.mode==='hand');
 const stored=s=>s.robots.filter(b=>b.mode==='bag').length;
 const active=s=>s.robots.filter(b=>b.mode==='run').length;
 const pack=s=>{const b=held(s);if(!b)return false;b.mode='bag';return true};
 function take(s){
  const b=s.robots.find(b=>b.mode==='bag');
  if(s.tractor.driving||!b||held(s))return false;
  b.mode='hand';return true
 }
 function buy(s,allowStorage=false){
  if(!G.facingRack(s)||s.paid===G.total||s.robots.length>=limit||G.coins(s)<price||held(s)&&!allowStorage)return false;
  s.spent+=price;s.robots.push({mode:held(s)?'bag':'hand',t:period});return true
 }
 function clear(p){
  const {x,z}=p,v=abs(z);
  return !(x>12.01&&x<13.55&&z> -4.25&&z< -1.32)
   &&!(x>12.41&&x<19.1&&v<1.75)&&distance(p,G.home)>1.09
 }
 function surface(s,p){
  const row=G.tier(p.x,p.z);
  let y=G.elevation(s,p.x,p.z);
  if(row<0||row>=rows)return y;
  const list=seats[sector(p)][row];let best=Infinity,seat;
  for(const n of list){
   const d=distance(n,p);
   if(d<best){best=d;seat=n}
  }
  if(seat&&best<max(.59,seat.width*.73))y=max(y,G.height(s,seat));
  return y
 }
 // The same ground sample drives the preview, button state and actual drop.
 function placement(s){
  const eye=G.elevation(s,s.x,s.z)+1.62;
  const a=sin(s.yaw),b=-cos(s.yaw),slope=Math.tan(min(-.08,s.pitch));
  let p;
  for(let i=1;i<=29;i++){
   const d=i*.12;p={x:s.x+a*d,z:s.z+b*d};
   if(!clear(p)){
    // Preview the obstruction on the near side of the shelf, never through it.
    const near=max(.54,d-.46);
    p.x=s.x+a*near;p.z=s.z+b*near;
    p.y=max(surface(s,p),min(eye-.18,eye+near*slope-.15));
    p.reason='Отойди от входа и стойки';break
   }
   p.y=surface(s,p);
   if(eye+d*slope<=p.y+.09)break
  }
  const r=G.radius(p.x,p.z);
  if(r<R||r>=edge)p.reason='Поставь на трибунах';
  else if(!clear(p))p.reason='Отойди от входа и стойки';
  else if(s.robots.some(o=>o.mode==='run'&&distance(o,p)<.64))p.reason='Здесь уже есть робот';
  else if(s.pitch>.14)p.reason='Посмотри вниз';
  p.ok=!p.reason;p.sec=sector(p);
  return p
 }
 function put(s){
  const b=held(s);if(!b)return false;
  const p=placement(s);if(!p.ok)return false;
  Object.assign(b,{mode:'run',x:p.x,z:p.z,sec:p.sec,target:-1});
  return true
 }
 function nearby(s){
  if(s.tractor.driving||held(s))return;
  let best=2.6,found;
  for(const b of s.robots){
   if(b.mode!=='run')continue;
   const d=distance(b,s);
   if(d>=best||abs(surface(s,b)-G.elevation(s,s.x,s.z))>2.65)continue;
   if(d>.88&&cos(Math.atan2(b.x-s.x,s.z-b.z)-s.yaw)<.68)continue;
   best=d;found=b
  }
  return found
 }
 function pickup(s){
  const b=nearby(s);if(!b)return false;
  b.mode='hand';delete b.sec;delete b.target;delete b.x;delete b.z;return true
 }
 function workLeft(s,i){return groups[i].some(n=>s.clean[n.id]<n.amount)}
 function assign(s,b){
  const busy=new Uint8Array(groups.length),claimed=new Set();
  for(const other of s.robots)if(other!==b&&other.mode==='run'){
   busy[other.sec]++;if(other.target>=0)claimed.add(other.target)
  }
  if(!workLeft(s,b.sec)){
   const q=along(b);let best=Infinity,id=-1;
   for(let i=0;i<groups.length;i++){
    const score=busy[i]*lap+abs(delta(q,centers[i]));
    if(score<best&&workLeft(s,i)){best=score;id=i}
   }
   if(id<0){b.target=-2;return}
   b.sec=id
  }
  let best=Infinity;
  for(const n of groups[b.sec]){
   if(s.clean[n.id]>=n.amount)continue;
   // Clear the bank covering a seat before moving to its upholstery.
   const score=distance(b,n)+(claimed.has(n.id)?1000:0)+
    (n.id>=ground&&n.row<7&&G.elevation(s,n.x,n.z)>n.y+.34?50:0);
   if(score<best){best=score;b.target=n.id}
  }
 }
 function advance(b,n,dt){
  const q=along(b),r=G.radius(b.x,b.z),end=along(n);
  let dr=G.radius(n.x,n.z)-r,dq=delta(end,q);
  // Cross the service aisle on the lower steps, skirting the exit and shelving.
  const rel=delta(0,q);
  if(abs(rel)<6&&abs(dq)>2&&Math.sign(dq)===Math.sign(rel)&&abs(rel)<abs(dq)+1&&r>50.2){
   dr=49.95-r;dq=0
  }
  const dist=hypot(dr,dq*r/R),k=min(1,speed*dt/max(.001,dist));
  Object.assign(b,point(q+dq*k,r+dr*k))
 }
 function tick(s,dt,hit){
  let changed=false;
  for(const b of s.robots){
   if(b.mode!=='run'||b.target===-2)continue;
   if(b.target<0||s.clean[b.target]>=nodes[b.target].amount)assign(s,b);
   changed=true;
   if(b.target<0)continue;
   const n=nodes[b.target];
   if(distance(n,b)>.26){advance(b,n,dt);continue}
   b.t-=dt;
   if(b.t<=0){b.t=period;s.clean[n.id]++;s.paid++;hit(n)}
  }
  return changed
 }
 function valid(s){
  return Array.isArray(s.robots)&&s.robots.length<=limit&&s.robots.filter(b=>b.mode==='hand').length<=1&&
   s.robots.every(b=>Number.isFinite(b.t)&&b.t>=0&&b.t<=period&&(
    b.mode==='hand'||b.mode==='bag'||(b.mode==='run'&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&
     G.radius(b.x,b.z)>=R-.001&&G.radius(b.x,b.z)<=edge+.001&&Number.isInteger(b.sec)&&!!groups[b.sec]&&
     Number.isInteger(b.target)&&(b.target===-2||b.target===-1||section[b.target]===b.sec))))
 }
 return {price,limit,speed,period,sector,held,stored,active,pack,take,buy,placement,put,nearby,pickup,tick,surface,valid}
}
if(typeof module!=='undefined')module.exports=makeRobots;
