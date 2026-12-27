function makeStand(v){
const {T,G,scene,rand,color,vec,lit,flat,unitBox,unitRod,disc,sheet,add,box,ball,rod,glow,texture,surface,glowTex}=v;
const {sin,cos,PI}=Math,navy=0x203456,steel=0x425475,red=0xd51f36,gold=0xffbb5b,warm=0xffe4a0,snow=0xd9eaff;
function sign(text,bg,fg,w=768,h=164,font=.68){
 return texture(w,h,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='italic 700 '+(h*font)+'px Oswald, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.45,w*.88)
 })
}
function branded(text,base,accent){
 return texture(1024,180,(c,w,h)=>{
 c.fillStyle=base;c.fillRect(0,0,w,h);
 for(let i=0;i<3;i++){c.beginPath();c.fillStyle=accent;c.moveTo(55+i*46,132);c.lineTo(99+i*46,48);c.lineTo(132+i*46,48);c.lineTo(88+i*46,132);c.fill()}
 c.font='italic 700 105px Oswald, sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(text,606,130,720);
 })
}
const branded1=branded('СКТО    /    ТУЛА','#18325a','#ff493f'),branded2=branded('СКТО  /  ЛЁД','#be253b','#ffbc75');
const logomat=[branded1,branded2].map(map=>new T.MeshBasicMaterial({map}));
const banner=(x,y,z,w,h,ang,i)=>add(sheet,logomat[i%2],0xffffff,x,y,z,w,h,1,0,ang,0);
// Moulded seats. Cross section goes around the lip, into the pan and up the back.
function shell(){
 const sections=[[-.29,.34,.23],[-.29,.39,.255],[-.246,.44,.27],[-.07,.39,.278],[.08,.38,.28],[.15,.4,.276],[.178,.49,.273],[.204,.69,.27],[.23,.81,.255],[.24,.864,.20],[.29,.856,.202],[.286,.78,.26],[.235,.47,.28],[.204,.34,.26],[-.23,.34,.27],[-.29,.34,.23]];
 const geo=new T.BufferGeometry(),pts=[],idx=[],n=5;
 sections.forEach(([x,y,w],k)=>{for(let j=0;j<=n;j++){
  const f=(j/n*2-1),side=f*f;
  pts.push(x-(y>.47?.076*side:0),y+(y<.49?.045*side:-.022*side),w*f);
  const a=k*(n+1)+j;if(k&&j)idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
 }});
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();return geo
}
const seat=shell(),plastic=new T.MeshPhongMaterial({shininess:47,specular:0x5c5369,side:T.DoubleSide});
const shadowMap=texture(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)});
const shade=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,color:0x182444});
function garland(x,y,z,len,dip,n){
 const point=i=>[x,y-dip*sin(PI*i/n),z+i*len/n];
 for(let i=1;i<=n;i++){
  const [a,b,c]=point(i);rod(point(i-1),point(i),.014,navy);
  rod([a,b,c],[a,b-.085,c],.019,navy);
  ball(a,b-.123,c,.048,.077,.048,i%4===0?0xffab5b:0xfff1b3,flat);
  glow(a,b-.135,c,i%4===0?.89:.68,i%4===0?0xff7528:0xffb851)
 }
}
const score=texture(768,392,()=>{});let percent=-1;
function board(n){
 if(percent===n)return;percent=n;
 let c=score.image.getContext('2d');c.fillStyle='#101c36';c.fillRect(0,0,768,392);c.textAlign='center';
 c.fillStyle='#ffa85a';c.font='700 54px Oswald, sans-serif';c.fillText('ЗАРЕЧЬЕ',384,86);
 c.fillStyle='#eeeef7';c.font='700 205px Oswald,sans-serif';c.fillText(n+'%',384,315);
 c.fillStyle='#0c27475f';for(let j=0;j<392;j+=5)c.fillRect(0,j,768,1);score.needsUpdate=true
}
const palette=[0xcb3044,0xca2a36,0xa9344c,0x296a9e,0x226297,0x265078,0xe4e9f4,0xe4e9f4];
const low=new T.BufferGeometry(),pts=[],idx=[];
for(const [x,y] of [[-.27,.42],[.06,.38],[.18,.45],[.22,.81],[.28,.82],[.23,.35],[-.27,.36],[-.27,.42]]){
 const k=pts.length/3;pts.push(x,y,-.272,x,y,.272);if(k)idx.push(k-2,k-1,k,k,k-1,k+1)
}
low.setAttribute('position',new T.Float32BufferAttribute(pts,3));low.setIndex(idx);low.computeVertexNormals();
const capShape=new T.SphereGeometry(1,7,2,0,2*PI,0,PI*.64);
const capMat=new T.MeshPhongMaterial({color:0xd9eaff,specular:0x202940});
const parts=[];
function groupFor(n){
 const i=n.id-G.ground,k=Math.floor(i/528);
 if(!parts[k]){
  const group=new T.InstancedMesh(capShape,capMat,Math.min(528,G.stands.length-k*528));
  group.userData.caps=true;group.userData.hidden=[];parts[k]=group;scene.add(group)
 }
 return parts[k]
}
const tmp=new T.Object3D();
const altered=new Set();
function setCap(n,s){
 const caps=groupFor(n),ix=(n.id-G.ground)%528;
 altered.add(caps);const f=(n.amount-s.clean[n.id])/n.amount;
 tmp.position.set(n.x,n.y+(n.stairs?.03:.022),n.z);
 tmp.rotation.set(0,-n.a,0);tmp.scale.set(n.stairs?.44:.295,(v.renderer.software?1:Math.max(f,.01))*(n.stairs?.12:.132),n.width*.55);
 if(!f&&!v.renderer.software)tmp.position.y=-20;
 tmp.updateMatrix();caps.setMatrixAt(ix,tmp.matrix);
 const part=caps.userData.cache?.[ix];if(part)part.hide=!f; caps.userData.hidden[ix]=!f
}
for(const [j,sec] of G.sectors.entries()){
 for(let k=0;k<G.rows;k++){
  const r=G.R+(k+.5)*G.step,y=.44+k*G.rise;
  const count=sec.bend?4:1;
  for(let m=0;m<count;m++){
   const arc=PI/18/count;
   const a=sec.a+(sec.bend?(m-(count-1)/2)*arc:0);
   const p={x:sec.x+cos(a)*r,z:sec.z+sin(a)*r};
   const width=sec.bend?2*(r+.46)*Math.tan(arc/2):8.15;
   const cut=j===0&&k>=8&&k<=13;
   for(const side of (cut?[-1,1]:[0])){
    const span=cut?width/2-G.portal.half:width;
    const z=p.z+side*(G.portal.half+span/2);
    box(p.x,y-.259,z,.933,.518,span,k%3===0?0x536987:0x4c617c,lit,-a);
    if(k%4===0)box(p.x-.467*cos(a),y-.065,z-.467*sin(a),.024,.112,span*.981,k===8?red:0x95a6be,lit,-a)
   }
  }
  if(j===0&&k>=8&&k<=13)continue;
  const pos=G.location(sec,r);
  box(pos.x,y+.006,pos.z,.886,.015,1.42,0x788da6,lit,-sec.a);
  box(pos.x-.397*cos(sec.a),y+.025,pos.z-.397*sin(sec.a),.072,.03,1.38,gold,lit,-sec.a);
 }
 const top=G.location(sec,66.68);
 const width=sec.bend?11.8:8.14;
 // Outer cladding visible on the two aerial passes.
 const facade=G.location(sec,66.94),trim=G.location(sec,67.18);
 box(facade.x,5.75,facade.z,.44,11.6,width+.06,j%2?0x344c6c:0x415879,lit,-sec.a);
 box(trim.x,8.52,trim.z,.09,1.43,width-.96,j%4?0xf9c787:0x96adb9,flat,-sec.a);
 box(trim.x,2.4,trim.z,.1,4.7,width*.52,navy,lit,-sec.a);
 box(trim.x,5.42,trim.z,.17,.36,width+.02,red,flat,-sec.a);
 box(top.x,12.58,top.z,.25,2.9,width,navy,lit,-sec.a);
 box(top.x,14,top.z,.35,.15,width,red,lit,-sec.a);
 box(top.x,14.14,top.z,.43,.134,width,snow,lit,-sec.a);
 const emblem=G.location(sec,66.48,-1.23);
 banner(emblem.x,12.88,emblem.z,3.98,.93,-PI/2-emblem.a,j);
 if(!sec.bend){
  for(const side of [-1,1]){
    for(let i=0;i<24;i+=3){
     if(j===0&&i>=9&&i<14)continue;
     const end=j===0&&i===6?7:Math.min(i+3,23);
     const u=side*.73, p=G.location(sec,45.38+i*.91,u),q=G.location(sec,45.38+end*.91,u);
     const y=.44+i*.47;
     rod([p.x,y,p.z],[p.x,y+.97,p.z],.037,steel);
     if(end>i)rod([p.x,y+.97,p.z],[q.x,y+.97+.47*(end-i),q.z],.043,red)
    }
  }
 }
 if(j<9){
  const z=sec.z,edge=z-4.07;
  box(20,15.95,z,17.42,.27,8.17,steel,lit,0,-.091);
  box(20,16.18,z,17.52,.23,8.17,snow,lit,0,-.091);
  box(11.25,16.59,z,.13,.38,8.16,red);
  box(11.17,16.44,z,.06,.076,8.16,warm,flat);
  rod([27.25,10,edge],[27.25,15.29,edge],.15,navy);
  rod([11.28,16.59,edge],[27.25,13.8,edge],.093,navy);
  for(let i=0;i<12;i++){
   const a=11.28+i*1.33,b=16.59-i*.23;
   rod([a,b,edge],[a+.665,16.52-i*.12,edge],.057,steel);
   rod([a+.665,16.52-i*.12,edge],[a+1.33,b-.23,edge],.057,steel)
  }
  for(const k of [-1,0,1]){
    box(16,16.04,z+k*2.7,.62,.06,2.11,warm,flat);
    glow(16,15.9,z+k*2.7,2.8,0xda8b43)
  }
  garland(10.47,9.23,edge,8.14,1.38,20);garland(11.2,16.29,edge,8.14,1.53,17);
  rod([10.47,2,edge],[10.47,9.29,edge],.066,navy);
  rod([10.47,9.28,edge],[11.3,16.62,edge],.027,steel);
  box(10.27,8.25,edge,.57,.17,.4,navy);box(10.27,8.127,edge,.52,.057,.37,warm,flat);
  glow(10.14,8.06,edge,3.8,0xff9834);
  if(j!==0){
    box(12,5.63,z,.11,1.05,1.13,navy);
    rod([12,3.42,z],[12,5.3,z],.05,navy);
    surface(sign(sec.name,'#142d52','#ffd283',256,256,.69),11.928,5.63,z,1.08,.96,-PI/2)
  }
 }
}
for(const n of G.stands){
 if(n.stairs||n.apron)continue;
 const detail=n.sec==='А1'||n.sec==='А2'||n.sec==='А3';
 const y=n.y-.46;
 add(detail?seat:low,plastic,palette[n.row%8],n.x,y,n.z,1,1,n.width/.55,0,-n.a);
 if(detail){
  box(n.x+.043,y+.21,n.z,.15,.37,.11,navy);
  box(n.x+.08,y+.03,n.z,.32,.06,.24,steel);
  add(sheet,shade,0xffffff,n.x,y+.019,n.z,.92,.81,1,-PI/2);
 }
}
// Close both lighting runs on their last pylon and suspend the last roof truss.
const tip=G.half;
rod([10.47,2,tip],[10.47,9.29,tip],.066,navy);
rod([10.47,9.28,tip],[11.3,16.62,tip],.027,steel);
rod([27.25,10,tip],[27.25,15.29,tip],.15,navy);
rod([11.28,16.59,tip],[27.25,13.8,tip],.093,navy);
box(10.27,8.25,tip,.57,.17,.4,navy);
box(10.27,8.127,tip,.52,.057,.37,warm,flat);
glow(10.14,8.06,tip,3.8,0xff9834);
// Level-eight tunnel set into a gap between the seating banks.
const dy=G.depth,{front,back,half:sideWall}=G.portal;
const mid=(front+back)*.5,span=back-front;
for(const side of [-1,1]){
 box(mid,dy+1.53,side*(sideWall-.09),span,3.1,.18,steel);
 box(front,dy+1.49,side*1.35,.14,3,.18,red);
 box(front-.09,dy+1.48,side*1.23,.04,2.87,.043,warm,flat);
 box(front+.55,dy+1.33,side*.6,.11,2.68,1.18,navy);
 box(front+.48,dy+1.86,side*.6,.045,.67,.91,0x44627d);
 box(front+.43,dy+1.03,side*.34,.06,.062,.5,steel);
 box(mid,dy+3.208,side*1.34,span,.16,.12,red)
}
box(mid,dy+3.064,0,span,.15,2.86,navy);
box(mid,dy+3.166,0,span,.055,2.68,snow);
box(front-.065,dy+2.96,0,.16,.66,3,navy);
box(front-.06,dy+3.314,0,.22,.07,3.07,snow);
surface(sign('А1   /   РЯД  08','#152848','#ffe2a6',660,135),front-.155,dy+2.96,0,2.96,.622,-PI/2);
box(front+.17,dy+2.634,0,.35,.052,1.61,warm,flat);
glow(front-.16,dy+2.59,0,2.87);
box(12.43,dy-.04,2.16,1.66,.08,1.7,steel);
makeDepot(v,sign,shade);
makeToolRack(v,sign);
const vehicle=makeTractorScene(v,sign);
// Floodlight towers.
for(const [x,z,h] of [[-10,-99,29],[-74,-96,30],[-39,106,28],[-108,12,27],[25,-64,28],[25,64,28]]){
 const angle=Math.atan2(G.cx-x,-z),b=sin(angle),a=cos(angle);
 rod([x,0,z],[x,h,z],.18,steel);box(x,h,z,5.64,2.42,.31,navy,lit,angle);
 for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
  const xx=x+j*.766*a+b*.22,zz=z-j*.766*b+a*.22;
  box(xx,h+k*.733,zz,.63,.63,.116,0xfffffb,flat,angle);
  glow(xx+b*.16,h+k*.73,zz+a*.16,1.95,0xffdfb8)
 }
 glow(x+b*.45,h,z+a*.45,14,0x635952)
}
box(-39,16.42,-105,13.2,7.2,.7,navy);box(-39,20.1,-105,13.44,.22,.85,snow);
surface(score,-39,16.42,-104.61,12.81,6.86);
for(const a of [-1,1])box(-39+4.4*a,7,-105,.36,16,.44,steel);
const moving=makeFlakes(v),drones=[];
function model(worker){
 const mesh=new T.Group(),body=new T.MeshPhongMaterial({color:worker?0xff731c:0x58bee5});
 function build(g,mat,x,y,z){const obj=new T.Mesh(g,mat);obj.position.set(x,y,z);obj.userData.mobile=true;mesh.add(obj);return obj}
 build(new T.BoxGeometry(.44,.16,.39),body,0,0,0);
 const black=new T.MeshPhongMaterial({color:navy});
 for(const a of [-1,1])for(const b of [-1,1]){
  const arm=build(new T.BoxGeometry(.42,.041,.045),black,a*.215,0,b*.211);arm.rotation.y=-a*b*.79;
  build(new T.CylinderGeometry(.195,.194,.026,10),black,a*.36,.042,b*.36)
 }
 const cargo=build(new T.BoxGeometry(.36,.21,.35),new T.MeshPhongMaterial({color:0xdfefff}),0,-.179,0);
 const tank=build(new T.CylinderGeometry(.112,.112,.38,10),new T.MeshPhongMaterial({color:red}),0,-.17,0);tank.rotation.z=PI/2;
 const fire=build(new T.ConeGeometry(.112,1.48,8),new T.MeshBasicMaterial({color:0xffb837}),0,-1.03,0);fire.rotation.z=PI;
 const nozzle=build(new T.CylinderGeometry(.07,.1,.18,8),black,0,-.32,0);
 const signal=new T.MeshBasicMaterial({color:0x98ffef});
 const lights=[-1,0,1].map(a=>build(new T.BoxGeometry(.066,.041,.14),signal,a*.105,.086,0));
 scene.add(mesh);return {mesh,cargo,body,tank,fire,nozzle,lights,signal}
}
return {set(s,changed){
 board(Math.floor(G.done(s)*100/G.total));
 let dirty=!changed;
 if(changed){for(const id of changed)if(id>=G.ground){setCap(G.nodes[id],s);dirty=true}}
 else for(const n of G.stands)setCap(n,s);
 if(dirty)for(const caps of altered){caps.instanceMatrix.needsUpdate=true;caps.boundingSphere=null}
 altered.clear();
},puff:moving.puff,tick(t,dt,camera,s,sweeping){
 moving.tick(t,dt,camera);
 vehicle(s,t,dt,sweeping,camera);
 for(let i=0;i<Math.max(s.drones.length,drones.length);i++){
  const d=s.drones[i];
  if(!d){drones[i].mesh.visible=false;continue}
  if(!drones[i])drones.push(model(d.worker));
  const {mesh,cargo,body,tank,fire,nozzle,lights,signal}=drones[i];
  mesh.scale.setScalar(1+.068*(d.gen-1));
  signal.color.setHex(d.retiring?0xff6348:0xbffff6);
  lights.forEach((light,j)=>light.visible=(d.gen===2?j!==1:d.gen===3||j===1));
  tank.visible=nozzle.visible=d.burner;fire.visible=d.burner&&d.phase==='out'&&G.distance(d,G.nodes[d.goal])<.43;
  fire.scale.y=.8+.24*sin(t*24);body.color.setHex((d.worker?[0xff731c,0xfeba41,0xff5539]:[0x58bee5,0x33e6cf,0x7795ff])[d.gen-1]);cargo.visible=!!d.cargo;
  const bay=G.vehicle.bay;
  const roof=bay.top+1.15-Math.max(0,bay.front-d.x,d.x-bay.back,Math.abs(d.z-bay.z)-bay.half);
  const altitude=Math.max(roof,G.elevation(s,d.x,d.z)+2.28);
  mesh.visible=true;mesh.position.set(d.x+sin(2.4*i)*.12,altitude+.19*sin(t*3+i)+i%3*.37,d.z+cos(2.4*i)*.12);
  mesh.rotation.y=.27*sin(t*1.9+i);

 }
}}
}
