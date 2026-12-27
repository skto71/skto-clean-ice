// Reusable articulated groundskeeper. Local origin is the hip, forward is +Z.
function makeWorker(v,cab=false){
 const {T,unitBox,disc}=v,pi=Math.PI;
 const mats=new Map(),sphere=cab?disc:new T.SphereGeometry(1,20,14),cyl=new T.CylinderGeometry(1,1,1,16);
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g
 }
 function shape(parent,geo,x,y,z,w,h,d,c,rz=0){
  if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:12}));
  const m=new T.Mesh(geo,mats.get(c));m.userData.mobile=true;m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rz;parent.add(m);return m
 }
 const ball=(p,...args)=>shape(p,sphere,...args),box=(p,...args)=>shape(p,unitBox,...args);
 const coat=0x255386,blue=0x193653,navy=0x13263e,red=0xc22c30,skin=0xe59a69,brow=0x442d28,fur=0x563832,cream=0xffe6be,boot=0x392c2b;
 const root=group(),body=group(root),head=group(body,0,.785,.04);
 ball(body,0,.28,0,.395,.439,.316,coat);
 ball(body,0,.51,0,.382,.181,.235,blue);
 shape(body,cyl,0,.047,0,.354,.085,.276,navy);
 shape(body,cyl,0,.64,0,.258,.128,.222,red);
 box(body,0,.355,.286,.031,.41,.057,navy);
 box(body,-.185,.414,.273,.159,.079,.036,blue);
 for(let i=0;i<3;i++)box(body,-.225+i*.043,.416,.297,.031,.051,.016,i===2?cream:0xff5241,-.38);
 ball(head,0,.05,.058,.235,.264,.216,skin);
 ball(head,0,-.045,.086,.237,.166,.201,skin);
 const eyes=[],brows=[],arms=[],legs=[];
 for(const a of [-1,1]){
  ball(head,.222*a,.04,.063,.059,.079,.05,0xde875d);
  ball(head,.142*a,-.009,.217,.074,.051,.042,0xe68b62);
  const eye=group(head,a*.083,.065,.253);eyes.push(eye);
  ball(eye,0,0,0,.047,.044,.032,0xfdf1d9);
  ball(eye,-a*.009,-.002,.027,.023,.029,.015,0x243040);
  if(!cab)ball(eye,-.006,.009,.041,.007,.008,.005,0xffffff);
  brows.push(ball(head,a*.089,.122,.262,.111,.035,.038,brow,a*.146));
  ball(head,a*.076,-.047,.298,.102,.049,.043,fur,-a*.184);
  if(!cab)for(let k=0;k<6;k++)ball(head,a*(.027+k*.024),-.059-k*.004,.328-k*.003,.017,.041,.011,k%3?fur:0x735145,a*.38);
  const arm=group(root);arms.push(arm);
  ball(arm,0,-.154,0,.126,.23,.134,coat);
  shape(arm,cyl,0,-.182,0,.132,.048,.139,0xc0e2e3);
  const elbow=group(arm,0,-.30,0);arm.userData.elbow=elbow;
  ball(elbow,0,-.118,0,.114,.212,.12,blue);
  shape(elbow,cyl,0,-.237,0,.107,.079,.116,red);
  ball(elbow,0,-.318,0,.087,.114,.093,0xd78e49);
  ball(elbow,-a*.067,-.31,.026,.045,.072,.044,0xf1ad62);
  if(cab)continue;
  const thigh=group(root,a*.164,-.033,0),shin=group(thigh,0,-.377,0),foot=group(shin,0,-.35,0);
  ball(thigh,0,-.162,0,.157,.293,.156,blue);
  ball(shin,0,-.151,0,.131,.243,.128,navy);
  shape(shin,cyl,0,-.272,0,.142,.19,.148,boot);
  ball(foot,0,0,.066,.148,.108,.216,boot);
  box(foot,0,-.074,.052,.283,.064,.39,0x171f2d);
  legs.push({thigh,shin,foot,a})
 }
 const lips=ball(head,0,-.098,.273,.078,.016,.018,0x653231);
 ball(head,0,.039,.287,.069,.106,.064,skin);
 ball(head,0,.003,.325,.098,.064,.067,0xf1a171);
 // Ribbed winter cap with a cream band and a red enamel badge.
 ball(head,0,.196,.035,.253,.161,.23,navy);
 shape(head,cyl,0,.191,.043,.257,.094,.242,0x306198);
 shape(head,cyl,0,.223,.043,.259,.017,.244,cream);
 if(!cab)for(let n=-6;n<=6;n++)box(head,.256*Math.sin(n*.20),.184,.043+.244*Math.cos(n*.20),.013,.064,.009,0x4777a6);
 box(head,0,.202,.292,.118,.074,.018,red);
 for(let i=-1;i<=1;i++)box(head,.028*i,.202,.305,.017,.043,.009,cream,-.36);
 ball(head,0,.353,.026,.079,.066,.078,0xde4936);
 const down=new T.Vector3(0,-1,0),vec=(...xyz)=>new T.Vector3(...xyz);
 function pose(t,{step=0,walk=0,seat=0,feet=0,lean=0,turn=0,nod=0,sleep=0,talk=0,armsTo=null,ponder=0}={}){
  body.rotation.x=lean;
  body.position.y=.008*Math.sin(2.7*t)+.019*Math.abs(Math.sin(step))*walk;
  head.rotation.set(nod+.018*Math.sin(t*2.35)+talk*.02*Math.cos(17*t),turn,-.034*ponder);
  lips.scale.y=.012+talk*.027*(.5+.5*Math.sin(23*t));
  for(let i=0;i<2;i++){
   const a=2*i-1;
   eyes[i].scale.y=sleep>.45||t%3.8<.116?.019:1;
   brows[i].position.y=.119+ponder*(i?.039:.009)+talk*.007*Math.cos(t*9);
   const arm=arms[i],elbow=arm.userData.elbow;
   const o=vec(a*.342,.497,0).applyAxisAngle(vec(1,0,0),lean);arm.position.copy(o);
   const end=armsTo?vec(...armsTo[i]):vec(.397*a,-.084,.111+a*.217*Math.sin(step)*walk);
   const axis=end.clone().sub(o),len=axis.length();axis.normalize();
   const bend=vec(a*.52,-1,-.31);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
   const joint=o.clone().lerp(end,.484).addScaledVector(bend,Math.sqrt(Math.max(.003,.326**2-len*len/4)));
   const upper=joint.clone().sub(o),lower=end.clone().sub(joint);
   arm.quaternion.setFromUnitVectors(down,upper.clone().normalize());elbow.position.y=-upper.length();
   elbow.quaternion.copy(arm.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(down,lower.clone().normalize()));
   elbow.scale.y=lower.length()/.318;
   if(cab)continue;
   const {thigh,shin,foot}=legs[i],stride=Math.sin(step)*walk*a;
   thigh.rotation.x=-1.42*seat-.47*stride-.22*feet;
   shin.rotation.x=1.36*seat-1.21*feet+Math.max(0,stride)*.65;
   foot.rotation.x=-thigh.rotation.x-shin.rotation.x-.59*feet;
  }
 }
 if(cab)pose(0,{seat:1,armsTo:[[-.2,.27,.39],[.2,.27,.39]]});
 return {root,body,head,pose}
}
// Bring the native skaters' vertices and animated joint matrices into the hall.
function guestWalker(T,lap,i){
 const {F,actor}=lap,r=F.rig(actor(i),true),root=new T.Group();
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:8});
 const links=[];
 for(const b of r.bones){
  if(!b.ix.length)continue;
  const pos=[],n=[],rgb=[];
  for(let j=0;j<b.v.length;j+=10){
   pos.push(...b.v.slice(j,j+3));n.push(...b.v.slice(j+3,j+6));
   rgb.push(...b.v.slice(j+6,j+9).map(v=>Math.max(0,v)**2.2))
  }
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['normal',n],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(Array.from(b.ix));
  const mesh=new T.Mesh(geo,mat);mesh.userData.mobile=true;mesh.matrixAutoUpdate=false;root.add(mesh);links.push([b,mesh])
 }
 root.scale.setScalar(i===2?.35:.418);
 function update(t,yaw,amount,phase,wave){
  F.animate(r,t,yaw,wave?'wave':'',wave);
  const j=r.j;
  // The lap game's greeting is a nod. Lift the near arm for the wide shot.
  if(j.micro&&wave>0&&wave<1){
   const strength=Math.min(1,Math.min(wave,1-wave)*4.5);
   const lift=strength*strength*(3-2*strength);
   const sway=Math.sin(wave*Math.PI*5);
   const arm=j.arm1,fore=j.fore1,hand=j.hand1;
   arm.rz+=(1.62-arm.rz)*lift;arm.rx-=.36*lift;
   fore.rz+=(1.22+.33*sway-fore.rz)*lift;fore.rx-=.14*lift;
   hand.rz=(.16+.30*sway)*lift;hand.ry+=1.46*lift
  }
  for(const d of [-1,1]){
   const k=d*Math.sin(phase)*amount;
   j['leg'+d].rx=-.53*k;j['shin'+d].rx=.09+.57*Math.max(0,k);
   j['foot'+d].rx=-j['leg'+d].rx-j['shin'+d].rx;
   j['arm'+d].rx+=.411*k;
  }
  j.root.y+=.063*Math.abs(Math.cos(phase))*amount;
  for(const bone of r.bones)F.transform(bone);
  for(const [b,m] of links){m.visible=!b.hide;m.matrix.fromArray(b.world);m.matrixWorldNeedsUpdate=true}
 }
 return {root,update}
}
