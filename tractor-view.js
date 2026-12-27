// The same vehicle is rendered when parked, occupied and left out on the ice.
function makeTractorScene(v,sign){
 const {T,G,scene,unitBox,disc,lit,flat,surface}=v;
 const {PI,sin,cos,max,abs}=Math;
 const V=G.vehicle,{front,back,z,half,top}=V.bay,middle=(front+back)/2;
 const group=(parent=scene)=>{const a=new T.Group();parent.add(a);return a};
 const walls=group(),door=group(walls),vehicle=group(),driver=group(vehicle),jets=group(vehicle);
 const dark=0x152642,metal=0x475f78,orange=0xf45822,amber=0xffa021,gold=0xffcb58,white=0xf9fcff;
 const rod=new T.CylinderGeometry(1,1,1,16),dummy=new T.Object3D(),batches=new Map();
 // Batch the rigid parts locally. A moving wheel, for example, has one draw per material.
 function part(p,x,y,z,w,h,d,c,mat=lit,geo=unitBox,rx=0,ry=0,rz=0){
  const k=[p.id,mat.id,geo.id].join('/');
  if(!batches.has(k))batches.set(k,{p,mat,geo,parts:[]});
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
  batches.get(k).parts.push([dummy.matrix.clone(),new T.Color(c)])
 }
 function item(p,geo,mat,x,y,z){
  const mesh=new T.Mesh(geo,mat);mesh.userData.mobile=true;mesh.position.set(x,y,z);p.add(mesh);return mesh
 }
 part(walls,back,top/2,z,.17,top,half*2,dark);
 part(walls,middle,top,z,back-front+.32,.2,half*2+.24,dark);
 part(walls,middle,top+.112,z,back-front+.23,.06,half*2+.15,0xc0d6ed);
 part(walls,front,top-.24,z,.26,.56,half*2,orange);
 walls.add(surface(sign('ГАРАЖ   01      /      СКТО','#162746','#ffdf9a',920,110,.74),front-.142,top-.24,z,5.98,.49,-PI/2));
 part(walls,back-.11,1.63,z,.06,.47,half*2,0xd53531);
 for(const side of [-1,1]){
  const edge=z+side*half;
  part(walls,middle,top/2,edge,back-front,top,.18,0x354968);
  for(let i=1;i<13;i++)part(walls,front+.42*i,1.69,edge,.055,3.32,.235,metal);
  part(walls,front,1.5,edge-side*.15,.35,3.05,.37,orange);
  part(walls,front-.19,1.71,edge-side*.16,.04,2.4,.065,0xffdc88,flat);
  part(walls,middle,2.99,z+side*2.35,4.87,.08,.23,0xffefbf,flat);
  part(scene,middle,.14,edge,back-front,.27,.25,metal);
  part(scene,middle,.1,z+side*1.72,back-front-.2,.018,.08,0xffbd3f);
  for(let i=0;i<5;i++)part(walls,front-.193,.22+i*.28,edge-side*.15,.035,.115,.35,dark,lit,unitBox,.29*side)
 }
 for(let i=0;i<12;i++){
  const color=i===2?orange:i%2?0x546a82:0x68819a;
  // Two inspection windows reveal the machine before the lock is warmed.
  if(i===6||i===7){
   for(const side of [-1,0,1])part(door,front,.125+i*.248,z+2.55*side,.115,.244,.77,color)
  }else part(door,front,.125+i*.248,z,.115,.244,5.87,color)
 }
 part(door,front-.12,1.48,z,.19,.38,.48,gold);
 item(door,new T.TorusGeometry(.164,.04,6,16),new T.MeshPhongMaterial({color:0xb4e3ff}),front-.11,1.68,z).rotation.y=PI/2;
 const seal=item(door,new T.IcosahedronGeometry(.424,1),new T.MeshPhongMaterial({color:0x84e8ff,transparent:true,opacity:.76}),front-.16,1.56,z);
 // Cab, operator, intake and rear hopper
 part(vehicle,0,.54,0,1.52,.46,2.68,dark);
 part(vehicle,0,.9,-.73,1.48,.57,1.19,orange);
 part(vehicle,0,.87,-1.34,.88,.43,.04,dark);
 for(let i=-3;i<=3;i++)part(vehicle,i*.11,.87,-1.377,.031,.34,.044,metal);
 part(vehicle,0,.97,.45,1.59,.52,1.57,amber);
 part(vehicle,0,1.19,.175,1.61,.14,1.29,dark);
 part(vehicle,0,2.17,.175,1.83,.15,1.6,orange);
 part(vehicle,0,2.07,.175,1.75,.084,1.55,dark);
 const glass=new T.MeshPhongMaterial({color:0x62d3ff,opacity:.36,transparent:true,depthWrite:false,shininess:80});
 for(const side of [-1,1])item(door,new T.BoxGeometry(.035,.49,1.79),glass,front,1.737,z+side*1.275);
 item(vehicle,new T.BoxGeometry(1.47,.8,1.16),glass,0,1.65,.175);
 part(vehicle,0,1.4,.56,.67,.5,.15,dark);
 const seated=makeWorker(v,true);
 seated.root.scale.setScalar(.674);seated.root.position.set(0,1.245,.24);seated.root.rotation.y=PI;driver.add(seated.root);
 part(vehicle,0,1.21,1.135,1.64,.52,.62,orange);
 part(vehicle,0,1.47,1.135,1.435,.035,.44,dark);
 vehicle.add(surface(sign('СКТО   /   01','#172943','#ffeed1',380,80,.72),0,1.2,1.457,1.08,.257));
 vehicle.children[vehicle.children.length-1].userData.mobile=true;
 const snow=item(vehicle,unitBox,new T.MeshPhongMaterial({color:0xe4f6ff}),0,1.5,1.15);snow.scale.set(1.35,.075,.39);
 part(vehicle,0,2.295,.19,.16,.085,.16,dark,lit,rod);
 const beacon=item(vehicle,new T.CylinderGeometry(.112,.127,.17,12),new T.MeshBasicMaterial({color:gold}),0,2.417,.19);
 part(vehicle,0,.366,-1.555,2.43,.626,.165,orange,lit,unitBox,.16);
 part(vehicle,0,.085,-1.63,2.465,.139,.148,metal);
 part(vehicle,0,.678,-1.523,2.487,.068,.186,amber);
 const shadowMat=new T.MeshBasicMaterial({map:v.glowTex,color:0x00122e,transparent:true,opacity:.83,depthWrite:false});
 const wheels=[],flames=[];
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   part(vehicle,.741*a,1.648,.175+b*.586,.085,.856,.086,dark);
   part(vehicle,.89*a,1.05,.28+b*.87,.459,.093,.88,orange);
   const wheel=group(vehicle),r=b>0?.51:.413;
   wheel.position.set(.888*a,r,.18+b*.84);wheels.push(wheel);
   const patch=item(vehicle,v.sheet,shadowMat,.888*a,.018,.18+b*.84);
   patch.scale.set(1.48,1.83,1);patch.rotation.x=-PI/2;
   part(wheel,0,0,0,r*.951,.39,r*.951,0x101a2b,lit,rod,0,0,PI/2);
   part(wheel,a*.194,0,0,r*.61,.026,r*.61,0x899bb5,lit,rod,0,0,PI/2);
   part(wheel,a*.226,0,0,r*.38,.075,r*.38,amber,lit,rod,0,0,PI/2);
   for(let j=0;j<14;j++){
    const angle=j*PI/7;
    part(wheel,0,.95*r*cos(angle),.95*r*sin(angle),.405,.058,.104,0x263344,lit,unitBox,angle)
   }
  }
  part(vehicle,.596*a,.963,-1.36,.213,.129,.072,0xfff7ce,flat);
  part(vehicle,.65*a,1.91,.944,.19,.078,.053,0xffe6a3,flat);
  part(vehicle,.66*a,.831,1.361,.215,.113,.11,0xfe3638,flat);
  part(vehicle,.82*a,1.71,-.442,.35,.039,.037,dark);
  part(vehicle,.99*a,1.71,-.442,.124,.236,.065,metal);
  for(let i=0;i<3;i++)part(vehicle,a*(1.053-i*.181),.416,-1.65,.091,.315,.04,white,flat,unitBox,.16,0,-.394*a);
  part(jets,a*1.042,.904,-1.29,.155,.64,.155,dark,lit,rod,PI/2);
  part(jets,a*1.042,.904,-1.628,.126,.091,.126,gold,flat,rod,PI/2);
  const plume=group(jets);plume.position.set(a*1.042,.904,-1.67);plume.rotation.set(-1.948,0,-.55*a);flames.push(plume);
  for(const inner of [0,1]){
   const len=inner?1.27:2.52;
   item(plume,new T.ConeGeometry(inner?.142:.244,len,10),new T.MeshBasicMaterial({color:inner?0xffffba:0xff7c18,transparent:!inner,opacity:inner?1:.69,depthWrite:!!inner}),0,len/2,0)
  }
 }
 for(const {p,mat,geo,parts} of batches.values()){
  const mesh=new T.InstancedMesh(geo,mat,parts.length);
  parts.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});
  mesh.userData.mobile=p!==scene&&p!==walls&&p!==door;p.add(mesh)
 }
 let spin=0,lastX=0,lastZ=0;
 return function tick(s,time,dt,cut,camera){
  const t=s.tractor;
  // Cut away walls only when they would hide the vehicle from its chase camera.
  walls.visible=true;
  if(t.driving&&camera.position.x>front-.37)for(let i=0;i<=12;i++){
   const x=t.x+(camera.position.x-t.x)*i/12,dz=abs(t.z-z+(camera.position.z-t.z)*i/12);
   if(x>front-.37&&x<back+.28&&dz<half+.32){walls.visible=false;break}
  }
  door.visible=s.thaw<3;seal.scale.setScalar(max(.01,1-s.thaw/3));
  vehicle.visible=G.open(s,G.garage);
  if(!vehicle.visible)return;
  const h=(dx,dz)=>G.elevation(s,t.x+cos(t.yaw)*dx-sin(t.yaw)*dz,t.z+sin(t.yaw)*dx+cos(t.yaw)*dz);
  const a=h(-.89,-.66),b=h(.89,-.66),c=h(-.89,1.02),d=h(.89,1.02);
  const tilt=G.clamp(Math.atan2(a+b-c-d,3.36),-.32,.32),lean=G.clamp(Math.atan2(b+d-a-c,3.56),-.24,.24);
  vehicle.position.set(t.x,max(h(0,0)-.12,(a+b+c+d)*.25)+.02,t.z);
  vehicle.rotation.set(tilt,-t.yaw,lean,'YXZ');
  driver.visible=t.driving;jets.visible=t.flames;snow.visible=t.load>0;
  snow.scale.y=.035+.17*t.load/(G.binSize(s)+3600);
  beacon.material.color.setHex(t.driving&&sin(time*8)>.08?0xfff4a1:0xfa8d1c);
  if(t.driving)spin+=(t.x-lastX)*sin(t.yaw)-(t.z-lastZ)*cos(t.yaw);
  lastX=t.x;lastZ=t.z;
  for(let i=0;i<wheels.length;i++)wheels[i].rotation.x=-spin/(i%2?.51:.413);
  for(let i=0;i<2;i++){flames[i].visible=t.driving&&cut;flames[i].scale.y=.95+.128*sin(time*31+i)}
 }
}
