// All dimensions are in arena metres. The garage renderer uses the same bounds.
function makeVehicle(G){
 const {abs,sin,cos,hypot,PI}=Math;
 const bay={front:.45,back:5.86,z:G.garage.z,half:3.18,top:3.45};
 bay.roof=bay.top+.112+.03; // upper face of the roof cladding
 const ice=42.3,clearance=2.12,edge=ice-clearance,fee=18500;
 const depot={x:0,z:bay.z,name:'Сдача у гаража'};
 const start=()=>({x:3.12,z:bay.z,yaw:-PI/2,load:0,driving:false,flames:false});
 const owned=s=>s.owned===G.TRACTOR;
 const available=s=>s.thaw===3&&G.open(s,G.garage);
 const insideBay=(x,z)=>x>bay.front-.34&&x<bay.back+.34&&abs(z-bay.z)<bay.half+.32;
 function fits(x,z){
  return (G.radius(x,z)<=edge+1e-6||x>0&&x<=bay.back-clearance&&abs(z-bay.z)<=bay.half-clearance)&&
   !(x>bay.front-clearance&&x<bay.back+clearance&&abs(z-bay.z)<bay.half+clearance&&abs(z-bay.z)>bay.half-clearance)
 }
 function local(t,x,z){
  const u=x-t.x,v=z-t.z;
  return {x:u*cos(t.yaw)+v*sin(t.yaw),z:-u*sin(t.yaw)+v*cos(t.yaw)}
 }
 // Keep the two floors separate. Once on top, clearing snow underfoot must
 // never drop the player through the ceiling. Descend only past the rim.
 const high=(s,x,z)=>G.elevation(s,x,z)>=bay.roof-.18;
 function onTop(s){
  return !s.tractor.driving&&insideBay(s.x,s.z)&&(s.onRoof===true||high(s,s.x,s.z))
 }
 function feet(s){
  const y=G.elevation(s,s.x,s.z);
  return onTop(s)?Math.max(y,bay.roof):y
 }
 function upperStep(s){
  return insideBay(s.x,s.z)?onTop(s):high(s,s.x,s.z)
 }
 function settle(s,above){
  if(above&&insideBay(s.x,s.z))s.onRoof=true;
  else if(s.onRoof!==undefined)delete s.onRoof
 }
 function solid(s,x,z,above=upperStep(s)){
  const dz=abs(z-bay.z);
  if(insideBay(x,z)){
   if(above)return false;
   if(!available(s))return true;
   if(dz>bay.half-.39||x>bay.back-.39)return true
  }
  if(available(s)){
   const p=local(s.tractor,x,z);
   if(abs(p.x)<1.38&&p.z> -1.99&&p.z<1.73)return true
  }
  return false
 }
 function validFoot(s,x,z){
  return !solid(s,x,z,false)&&G.radius(x,z)<G.R+G.step*G.rows-.27&&
    G.distance({x,z},G.home)>.98&&(!G.open(s,G.lower)||G.distance({x,z},G.lower)>.98)
 }
 // Only used when importing an old pose, or when uncovering the vehicle.
 function recover(s){
  if(s.tractor.driving)return;
  settle(s,onTop(s));
  if(!solid(s,s.x,s.z))return;
  for(let r=.1;r<=6;r+=.1)for(let i=0;i<32;i++){
   const x=s.x-r*cos(PI*i/16),z=s.z+r*sin(PI*i/16);
   if(validFoot(s,x,z)){s.x=x;s.z=z;return}
  }
 }
 // Use the same unobstructed line for entering and leaving the cab.
 function clearPath(t,px,pz){
  for(let i=0;i<=16;i++){
   const x=px+(t.x-px)*i/16,z=pz+(t.z-pz)*i/16;
   if(insideBay(x,z)&&(abs(z-bay.z)>bay.half-.39||x>bay.back-.39))return false
  }
  return true
 }
 function close(s){
  const t=s.tractor;
  return owned(s)&&!t.driving&&!onTop(s)&&!(insideBay(t.x,t.z)&&high(s,s.x,s.z))&&!G.robots.held(s)&&G.distance(s,t)<=3.45&&available(s)&&clearPath(t,s.x,s.z)
 }
 function enter(s){
  if(!close(s))return false;
  const t=s.tractor;t.driving=true;
  s.x=t.x;s.z=t.z;s.yaw=t.yaw+.38;s.pitch=-.46;
  return true
 }
 function exit(s){
  const t=s.tractor;if(!t.driving)return false;
  const candidates=[];
  for(const [a,b] of [[-2.76,-1.98],[2.76,-1.98],[-2.76,1.98],[2.76,1.98],[-2.05,-2.61],[2.05,-2.61],[-3.32,0],[3.32,0],[0,-3.38],[0,3.38],[-2.65,-1.34],[2.65,-1.34],[-2.56,0],[2.56,0],[-1.72,0],[1.72,0],[-1.64,.72],[1.64,.72],[0,-2.36],[0,2.1]]){
   const x=t.x+a*cos(t.yaw)-b*sin(t.yaw),z=t.z+a*sin(t.yaw)+b*cos(t.yaw);
   if(!validFoot(s,x,z)||G.radius(x,z)>G.R-.2||!clearPath(t,x,z))continue;
   const dy=G.elevation(s,x,z)-G.elevation(s,t.x,t.z);
   candidates.push({x,z,dy,score:abs(dy)+1.4*(3.45-hypot(a,b))+(hypot(a,b)<2.8?4:0)})
  }
  if(!candidates.length)return false;
  const {x,z,dy}=candidates.sort((a,b)=>a.score-b.score)[0];
  t.driving=false;s.x=x;s.z=z;
  s.yaw=Math.atan2(t.x-x,z-t.z);s.pitch=Math.atan2(-.42-dy,hypot(t.x-x,t.z-z));return true
 }
 function drive(s,forward,steer,dt){
  const t=s.tractor;if(!t.driving)return;
  // Steering turns the chassis. Looking around only rotates the camera.
  const turn=steer*1.48*dt;
  t.yaw+=turn;s.yaw+=turn;
  const length=(forward<0?3.2:5.25)*forward*dt;
  const x=t.x+sin(t.yaw)*length,z=t.z-cos(t.yaw)*length;
  if(fits(x,z)){t.x=x;t.z=z}
  else if(fits(x,t.z))t.x=x;
  else if(fits(t.x,z))t.z=z;
  s.x=t.x;s.z=t.z
 }
 function install(s){
  const t=s.tractor;
  if(!owned(s)||t.flames||G.coins(s)<fee||s.paid===G.total)return false;
  s.spent+=fee;t.flames=true;s.paid+=t.load;t.load=0;
  return true
 }
 function valid(s){
  const t=s.tractor;
  if(!t||![t.x,t.z,t.yaw].every(Number.isFinite)||!fits(t.x,t.z)||typeof t.driving!=='boolean'||typeof t.flames!=='boolean'||
    !Number.isSafeInteger(t.load)||t.load<0||t.load>G.binSize(s)+3600||t.flames&&t.load)return false;
  if(!owned(s))return !t.driving&&!t.flames&&!t.load;
  return available(s)&&(!t.driving||s.x===t.x&&s.z===t.z&&!G.robots.held(s))
 }
 return {bay,depot,ice,edge,fee,start,available,owned,onTop,feet,upperStep,settle,solid,recover,fits,close,enter,exit,drive,install,valid}
}
if(typeof module!=='undefined')module.exports=makeVehicle;
