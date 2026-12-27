// Workers choose their own destination. Only couriers target the operator.
function makeFlight(G){
 const {nodes,home,distance}=G;
 const bucket=G.tools[4];
 const burnerRate=bucket[2]*(1+.12*G.maxRank('size'))*(1+.1*G.maxRank('rate'))/bucket[3];
 const digTime=gen=>.76-.12*(gen-1);
 function valid(s,n){return n&&s.clean[n.id]<n.amount&&!G.covered(s,n)}
 function pick(s,d,local){
  if(G.done(s)>=G.total)return null;
  const taken=new Set();
  for(const other of s.drones)if(other!==d&&other.worker&&other.phase==='out')taken.add(other.goal);
  if(local){
   let best,score=Infinity;
   G.nearby(d.x,d.z,n=>{
    if(!valid(s,n)||taken.has(n.id))return;
    const cost=distance(d,n);
    if(cost<score){score=cost;best=n}
   });
   if(best)return best
  }
  // Sample the whole arena. Scan once when it is almost empty.
  let first;
  for(let i=0;i<32;i++){
   s.sortie=(Math.imul(s.sortie,1664525)+1013904223)>>>0;
   const n=nodes[Math.floor(s.sortie/4294967296*nodes.length)];
   if(!valid(s,n))continue;
   if(!taken.has(n.id))return n;
   first=n
  }
  for(const n of nodes)if(valid(s,n)){
   if(!taken.has(n.id))return n;
   first=n
  }
  return first
 }
 function ignite(s,d){
  // Already collected snow is melted once during conversion.
  s.paid+=d.cargo;d.cargo=0;d.burner=true;d.used=d.t=d.fire=0;
  d.phase='wait';d.goal=-1
 }
 function tick(s,dt,hit){
  let changed=false;
  // Couriers already en route have first claim, even when an earlier one just landed.
  let reserved=s.drones.reduce((n,d)=>!d.worker&&!d.retiring&&d.phase==='out'?n+G.cargo(s,false,d.gen):n,0);
  for(const d of s.drones){
   const cap=G.cargo(s,d.worker,d.gen);
   if(d.t>0){d.t=Math.max(0,d.t-dt);changed=true}
   if(!d.worker&&!d.retiring){
    if(d.phase==='out'){
     if(!G.load(s)){d.phase='back';reserved-=cap;changed=true}
    }else if(d.phase==='wait'&&d.t<=0){
     if(G.load(s)<=reserved)continue;
     reserved+=cap
    }
   }
   if(d.phase==='wait'){
    if(d.retiring||d.t>0||(!d.worker&&!G.load(s)))continue;
    if(d.worker){
     const n=pick(s,d,false);
     if(!n){d.t=1;continue}
     d.goal=n.id
    }
    d.phase='out';changed=true
   }
   if(d.worker&&d.phase==='out'&&!valid(s,nodes[d.goal])){
    const n=!d.retiring&&pick(s,d,true);
    if(n)d.goal=n.id;
    else if(d.burner&&!d.retiring){d.phase='wait';d.t=1;continue}
    else d.phase='back'
   }
   const back=d.phase==='back',p=back?home:d.worker?nodes[d.goal]:d.retiring?{x:d.lastX,z:d.lastZ}:s;
   const gap=distance(d,p),step=Math.min(gap,G.flight(s,d.worker,d.gen)*dt);
   if(gap>.08){d.x+=(p.x-d.x)*step/gap;d.z+=(p.z-d.z)*step/gap;changed=true}
   if(gap-step>.38)continue;
   if(back){
    s.paid+=d.cargo;d.cargo=0;d.phase='wait';d.t=d.worker?4:3;d.used=0;changed=true;continue
   }
   if(!d.worker){
    const qty=distance(d,s)<.62?Math.min(cap,G.load(s)):0;
    if(!d.retiring)reserved-=cap;
    G.addLoad(s,-qty);d.cargo+=qty;d.phase='back';changed=true;continue
   }
   if(d.t>0)continue;
   changed=true;
   if(d.burner){
    d.fire=(d.fire||0)+dt*burnerRate;
    const units=Math.min(Math.floor(d.fire),p.amount-s.clean[p.id]);
    if(units){
     d.fire%=1;s.clean[p.id]+=units;s.paid+=units;d.used+=units;hit(p,true)
    }
   }else{
    s.clean[p.id]++;d.cargo++;d.t=digTime(d.gen);hit(p)
   }
   if(!d.burner&&d.cargo>=cap){d.phase='back';continue}
   if(s.clean[p.id]>=p.amount){
    if(d.retiring){d.phase='back';continue}
    const relocate=d.burner&&d.used>=192;
    if(relocate)d.used=0;
    const next=pick(s,d,!relocate);
    if(next)d.goal=next.id;
    else if(d.burner){d.phase='wait';d.t=1}
    else d.phase='back'
   }
  }
  if(s.drones.some(d=>d.retiring&&d.phase==='wait'&&!d.cargo)){
   s.drones=s.drones.filter(d=>!(d.retiring&&d.phase==='wait'&&!d.cargo));changed=true
  }
  return changed
 }
 return {tick,ignite,burnerRate,digTime}
}
if(typeof module!=='undefined')module.exports=makeFlight;
