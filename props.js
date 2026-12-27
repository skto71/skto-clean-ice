function makeDepot(v,sign,shade){
const {T,G,box,ball,rod,glow,texture,surface,lit,flat,unitRod,sheet,add}=v;
for(const p of [G.home,G.lower]){
const {x,z}=p;
const box=(x,y,z,...args)=>v.box(x,y+p.y-.08,z,...args);
const rod=(a,b,...args)=>v.rod([a[0],a[1]+p.y-.08,a[2]],[b[0],b[1]+p.y-.08,b[2]],...args);
const glow=(x,y,z,...args)=>v.glow(x,y+p.y-.08,z,...args);
const surface=(t,x,y,z,...args)=>v.surface(t,x,y+p.y-.08,z,...args);
const add=(g,m,c,x,y,z,...args)=>v.add(g,m,c,x,y+p.y-.08,z,...args);
const blue=0x20344b,orange=p===G.home?0xe45124:0x148b7b,metal=0xaac0d2,hot=0xffce68;
add(sheet,shade,0xffffff,x,.091,z,2.4,2.38,1,-Math.PI/2);
for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
 box(x+a*.42,.23,z+b*.57,.13,.29,.12,blue);
 box(x+a*.42,.11,z+b*.57,.23,.06,.22,blue)
}
box(x,.48,z,1.08,.43,1.4,orange);
box(x,.423,z,1.114,.078,1.44,blue);
box(x,.717,z,1.08,.06,1.4,0x35415a);
for(const s of [-1,1]){
 box(x+s*.53,.795,z,.124,.399,1.42,orange);
 box(x+s*.555,1.01,z,.168,.085,1.54,blue);
 box(x,.79,z+s*.68,1.04,.36,.15,orange);
 box(x,1.01,z+s*.709,1.09,.088,.15,blue);
 rod([x+.485,.8,z+s*.655],[x+.485,2.59,z+s*.655],.05,blue);
 for(let i=0;i<5;i++)box(x+(i-2)*.196,.757,z+s*.32,.036,.034,.685,metal);
}
box(x+.49,2.27,z,.147,.62,1.66,blue);
box(x+.49,2.6,z,.248,.082,1.78,hot,flat);
box(x+.49,2.69,z,.286,.105,1.82,0xdbebf9);
surface(sign('ПРИЁМ СНЕГА','#152641','#ffe9b7',768,220,.71),x+.41,2.27,z,1.56,.54,-Math.PI/2);
for(const s of [-1,1]){
 box(x-.605,.83,z+s*.55,.038,.113,.2,hot,flat);
 glow(x-.634,.82,z+s*.55,.65);
 glow(x+.34,2.59,z+s*.56,1.55)
}
surface(sign('С К Т О','#d54129','white',512,140),x-.602,.761,z,.81,.235,-Math.PI/2);
const stripes=texture(512,80,c=>{
 c.fillStyle='#19273b';c.fillRect(0,0,512,80);c.fillStyle='#ffc15d';
 for(let i=-1;i<=8;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+32,0);c.lineTo(i*64+70,80);c.lineTo(i*64+38,80);c.fill()}
});
surface(stripes,x-.563,.42,z,1.4,.136,-Math.PI/2);
}
}
function makeFlakes({T,scene,rand,glowTex}){
 const count=580,burst=96,pts=new Float32Array(count*3),vel=new Float32Array(burst*3);
 let tail=0;
 for(let i=0;i<count*3;i+=3){pts[i]=rand()*28-13;pts[i+1]=i<burst*3?-2:rand()*11;pts[i+2]=rand()*30-15}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));
 const mat=new T.PointsMaterial({size:.082,map:glowTex,color:0xffffff,transparent:true,opacity:.91,depthWrite:false,alphaTest:.02});
 const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;scene.add(cloud);
 function puff(p){
  for(let n=0;n<4;n++){
    const i=3*(tail++%burst);pts[i]=p.x;pts[i+1]=p.y+.15;pts[i+2]=p.z;
    vel[i]=rand()*1.8-.9;vel[i+1]=rand()*1.7+.51;vel[i+2]=rand()*1.8-.9
  }
 }
 function tick(t,dt,camera){
  for(let i=0;i<burst*3;i+=3){
    if(pts[i+1]<-.1)continue;
    vel[i+1]-=dt*7;for(let j=0;j<3;j++)pts[i+j]+=dt*vel[i+j]
  }
  for(let i=burst*3;i<pts.length;i+=3){
    pts[i]+=dt*(.19+.23*Math.cos(t+i));pts[i+1]-=dt*(.37+(i%7)*.055);
    if(pts[i+1]<camera.position.y-2||Math.abs(pts[i]-camera.position.x)>17||Math.abs(pts[i+2]-camera.position.z)>17){
     pts[i+1]=camera.position.y+rand()*11;pts[i]=camera.position.x+rand()*28-14;pts[i+2]=camera.position.z+rand()*28-14
    }
  }
  geo.attributes.position.needsUpdate=true
 }
 return {puff,tick}
}
// Equipment is rendered in a separate camera pass. No character rig is used during play.
function makeGear({T,G,renderer,texture}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.01,4);
 const key=new T.DirectionalLight(0xffedcf,2.48);key.position.set(1,3,2);scene.add(key,new T.HemisphereLight(0xfffcf4,0x94bbfb,1.56));
 const bucket=new T.Group(),scoop=new T.Group();scene.add(bucket,scoop);
 function part(group,geo,c,x,y,z,rx=0,ry=0,rz=0){
  const mat=c.isMaterial?c:new T.MeshPhongMaterial({color:c,side:T.DoubleSide,specular:0x575963,shininess:47});
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);group.add(m);return m
 }
 const blue=0x294068,steel=0xc4d8e9,scarlet=0xe12730;
 const cylinder=(a,b,h,open=false)=>new T.CylinderGeometry(a,b,h,36,1,open);
 const hoop=(r,t)=>new T.TorusGeometry(r,t,8,42);
 part(bucket,cylinder(.151,.111,.248,true),0x46628a,0,0,0);
 part(bucket,cylinder(.11,.11,.015),blue,0,-.116,0);
 for(const y of [.123,.098,-.075])part(bucket,hoop(y>0?.15:.12,.006),steel,0,y,0,Math.PI/2);
 part(bucket,new T.TorusGeometry(.164,.006,8,38,Math.PI),steel,0,.083,0,1.84);
 for(const s of [-1,1])part(bucket,cylinder(.016,.016,.018),blue,s*.149,.084,0,0,0,Math.PI/2);
 const fill=part(bucket,new T.SphereGeometry(1,24,12),0xecf6ff,0,0,0);
 // Bent enamel sheet, rolled front edge, side flanges and a wrapped wooden handle.
 const shape=new T.Shape();
 shape.moveTo(-.122,.01);shape.lineTo(-.117,.078);shape.quadraticCurveTo(-.091,.02,-.078,.019);
 shape.lineTo(.078,.019);shape.quadraticCurveTo(.091,.02,.117,.078);shape.lineTo(.122,.01);shape.lineTo(-.122,.01);
 part(scoop,new T.ExtrudeGeometry(shape,{depth:.239,bevelSegments:2,steps:1,bevelSize:.003,bevelThickness:.003}),scarlet,0,0,-.16);
 part(scoop,new T.BoxGeometry(.238,.088,.014),scarlet,0,.052,.084,-.12);
 part(scoop,new T.BoxGeometry(.249,.014,.032),steel,0,.012,-.167);
 for(const s of [-1,1]){
  part(scoop,new T.BoxGeometry(.009,.058,.241),scarlet,s*.116,.05,-.04);
  part(scoop,new T.BoxGeometry(.006,.007,.166),0xad1925,s*.076,.021,-.039)
 }
 part(scoop,cylinder(.018,.021,.455),0xc47a3c,0,.111,.309,1.30);
 part(scoop,cylinder(.025,.027,.12),blue,0,.071,.129,1.30);
 part(scoop,cylinder(.023,.026,.162),scarlet,0,.153,.456,1.30);
 const badge=texture(384,288,c=>{
  c.lineWidth=11;c.strokeStyle='#ffdf95';c.fillStyle='#ffdf95';c.font='bold 64px Oswald,sans-serif';c.textAlign='center';c.fillText('СРЦ-01',192,253);
  c.beginPath();c.moveTo(64,161);c.quadraticCurveTo(250,106,308,46);c.lineTo(305,68);c.quadraticCurveTo(232,131,64,178);c.closePath();c.stroke();
  c.save();c.translate(180,103);c.rotate(-.8);c.fillRect(-6,-98,12,168);c.fillRect(-32,30,64,53);c.strokeRect(-22,-104,44,21);c.restore();
 });
 part(scoop,new T.PlaneGeometry(.136,.102),new T.MeshBasicMaterial({map:badge,transparent:true}),0,.024,-.062,-Math.PI/2);
 // Padded wool mittens with ribbed cuffs, contrast piping and a sewn snow crystal.
 const mittens=[];
 for(const sign of [-1,1]){
  const glove=new T.Group();scene.add(glove);mittens.push(glove);
  const yarn=new T.MeshPhongMaterial({color:0xb42335,shininess:6});
  const wool=new T.SphereGeometry(1,16,12);
  const oval=(x,y,z,sx,sy,sz,a)=>{
   const m=part(glove,wool,yarn,x,y,z,0,a);
   m.scale.set(sx,sy,sz)
  };
  oval(0,0,-.021,.096,.065,.158,0);
  oval(-sign*.084,.007,.006,.046,.048,.095,sign*.55);
  part(glove,cylinder(.073,.094,.1),blue,0,-.002,.127,Math.PI/2);
  for(let i=0;i<6;i++)part(glove,hoop(.09-i*.00325,.0055),i===2?0xffdba9:0x33527b,0,-.002,.088+i*.014);
  for(let i=0;i<3;i++)part(glove,new T.BoxGeometry(.091,.004,.006),0xffedcc,0,.065,-.026,0,i*Math.PI/3);
  part(glove,hoop(.016,.004),0xffedcc,0,.068,-.026,Math.PI/2)
 }
 function utensil(deep){
  const g=new T.Group();scene.add(g);
  const metal=new T.MeshPhongMaterial({color:0xc2d5e0,side:T.DoubleSide,shininess:100,specular:0xffffff});
  const r=deep?.112:.066,rz=deep?.112:.092;
  const bowl=part(g,new T.SphereGeometry(1,32,12,0,Math.PI*2,Math.PI/2,Math.PI/2),metal,0,0,-.122);
  bowl.scale.set(r,deep?.105:.032,rz);
  const edge=part(g,hoop(r,.004),steel,0,0,-.122,Math.PI/2);edge.scale.y=rz/r;
  part(g,new T.BoxGeometry(deep?.031:.022,.011,.335),metal,0,.017,.127,-.122);
  const grip=part(g,new T.SphereGeometry(1,16,10),deep?0x16668d:0xf7a721,0,.04,.268,-.122);
  grip.scale.set(.026,.015,.129);
  part(g,hoop(.012,.003),blue,0,.053,.355,Math.PI/2);
  const heap=part(g,new T.SphereGeometry(1,16,8),0xe2f3ff,0,-.003,-.122);
  heap.scale.set(r*.96,r*.49,rz*.95);
  return {g,heap}
 }
 const spoons=[utensil(false),utensil(true)];
 function heater(big){
  const g=new T.Group();scene.add(g);
  const barrel=(r,len,z,col)=>part(g,cylinder(r,r,len),col,0,0,z,Math.PI/2);
  const col=big?0x9b222a:0xe79518;
  barrel(.111,.32,.05,col);barrel(.104,.048,.228,blue);
  barrel(.066,.2,-.196,steel);
  barrel(.084,.15,-.322,0x263650);
  barrel(.085,.012,-.401,big?0xff772a:0xffd57f);
  for(let k=0;k<4;k++)barrel(.113,.012,-.079+k*.021,blue);
  for(let i=-2;i<=2;i++)part(g,new T.BoxGeometry(.125,.01,.01),0x526581,0,.024*i,.254);
  part(g,new T.BoxGeometry(.104,.24,.122),blue,0,-.16,.06,-.21);
  part(g,new T.BoxGeometry(.077,.037,.052),scarlet,0,-.132,-.015);
  if(big){
   part(g,cylinder(.075,.075,.29),0xcc3529,-.122,-.03,.026,Math.PI/2);
   part(g,cylinder(.048,.048,.03),0xe8c777,-.129,.105,.032,.18);
   part(g,hoop(.138,.015),blue,0,0,.113)
  }
  const stream=new T.Group();g.add(stream);stream.position.z=-.42;
  for(let i=0;i<3;i++){
   const mat=new T.MeshBasicMaterial({color:big?[0xff7029,0xffb33e,0xffeb9f][i]:0xd9f8ff,transparent:true,opacity:big?.5:.2,depthWrite:false,side:T.DoubleSide});
   const l=(big?.77:.52)-i*.125;
   const jet=part(stream,new T.ConeGeometry(.093-i*.018,l,9),mat,(i-1)*.025,0,-l*.5,-Math.PI/2);
   jet.rotation.z=(i-1)*.047
  }
  return {g,stream}
 }
 const warmers=[heater(false),heater(true)];
 const machine=new T.Group();scene.add(machine);
 part(machine,new T.BoxGeometry(.59,.19,.28),scarlet,0,-.06,-.21);
 part(machine,new T.BoxGeometry(.36,.15,.25),blue,0,.043,-.195);
 for(let i=0;i<6;i++)part(machine,new T.BoxGeometry(.18,.005,.012),steel,0,.121,-.25+i*.025);
 for(const a of [-1,1]){
  part(machine,cylinder(.02,.02,.48),steel,a*.21,.086,.084,1.07);
  part(machine,new T.BoxGeometry(.071,.047,.03),0xffbd3d,a*.22,.043,-.151);
 }
 const gear=new T.Group(),bot=vacuumModel(T);
 for(const child of [...scene.children])if(child.isGroup)gear.add(child);
 scene.add(gear,bot.mesh);
 // Folded aluminium shaft, open search coil, amber housing and five signal lamps.
 const finder=new T.Group();scene.add(finder);
 const stem=(a,b,r,c)=>{
  const u=new T.Vector3(...a),d=new T.Vector3(...b).sub(u);
  const piece=part(finder,new T.CylinderGeometry(r,r,d.length(),10),c,...u.addScaledVector(d,.5).toArray());
  piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 };
 const housing=0x172b43,amberCase=0xff9b27;
 stem([.301,-.469,-.479],[-.127,-.281,-1.12],.019,steel);
 stem([.304,-.466,-.479],[.182,-.419,-.668],.033,housing);
 stem([.176,-.411,-.668],[.143,-.203,-.743],.025,housing);
 for(const r of [.166,.138])part(finder,new T.TorusGeometry(r,.012,8,36),r>.15?housing:amberCase,-.127,-.296,-1.12,1.22,.13,-.04);
 for(const a of [-1,1])stem([-.127,-.281,-1.12],[-.127+.148*a,-.296,-1.12],.011,housing);

 const display=new T.Group();finder.add(display);display.position.set(.147,-.211,-.737);display.rotation.set(-.33,-.19,.065);
 const face=(x,y,z,w,h,d,c)=>part(display,new T.BoxGeometry(w,h,d),c,x,y,z);
 face(0,0,0,.191,.124,.068,housing);face(0,0,.029,.181,.113,.034,amberCase);
 face(0,.01,.049,.153,.065,.012,housing);
 const lamps=Array.from({length:5},(_,i)=>face((i-2)*.028,.002+i*.004,.057,.019,.016+i*.008,.005,new T.MeshBasicMaterial()));
 for(let i=0;i<5;i++)face(-.023+i*.012,-.035,.047,.005,.012,.005,housing);
 let switchTime=0;
 const ease=x=>{x=G.clamp(x,0,1);return x*x*(3-2*x)};
 return (s,t,motion,sweeping,aspect,dt,strength=0)=>{
  finder.visible=!!s.journal?.scanning&&!G.robots.held(s);
  if(finder.visible){
   camera.aspect=aspect;camera.updateProjectionMatrix();
   finder.position.y=swayOffset(motion,t);finder.rotation.y=.048*Math.sin(t*2.35);
   lamps.forEach((lamp,i)=>lamp.material.color.setHex(strength>i/5?(i<3?0x65ffe3:0xffdd66):0x30435a));
   gear.visible=bot.mesh.visible=false;renderer.clearDepth();renderer.render(scene,camera);return
  }
  switchTime=G.clamp(switchTime+(G.robots.held(s)?dt:-dt)/.43,0,1);
  gear.position.y=-1.3*ease(switchTime*2);
  gear.visible=switchTime<.5;
  bot.mesh.visible=switchTime>.5;
  bot.mesh.scale.setScalar(.52);
  bot.mesh.position.set(Math.min(.34,aspect*.12),-.283-.44*(1-ease(switchTime*2-1))+swayOffset(motion,t),-.783);
  bot.mesh.rotation.set(.31,-.34,-.08);
  bot.lamp.material.color.setRGB(.24,.81+.18*Math.sin(t*3),.69);
  const pass=sweeping?Math.max(0,Math.sin(t*7.7)):0;
  camera.aspect=aspect;camera.updateProjectionMatrix();
  bucket.visible=s.level===4;scoop.visible=s.level===3;machine.visible=s.level===G.COMBINE;
  for(const [i,g] of mittens.entries()){
   const side=i?1:-1;
   g.visible=s.level===0;
   g.position.set(side*(Math.min(aspect*.109,.26)-pass*.042),-.321+.053*pass+swayOffset(motion,t),-.807-.073*pass);
   g.rotation.set(.29+.29*pass,.37*side,side*.13)
  }
  for(const [i,{g,heap}] of spoons.entries()){
   g.visible=s.level===1+i;heap.visible=pass>.32;
   g.position.set(aspect*.105,-.246-.034*pass+swayOffset(motion,t),-.748-.066*pass);
   g.rotation.set(.22+.17*pass,.51,-.14)
  }
  for(const [i,{g,stream}] of warmers.entries()){
   g.visible=s.level===G.DRYER+i;stream.visible=sweeping;
   stream.scale.z=.92+.13*Math.cos(t*25);
   g.position.set(aspect*.122,-.235+swayOffset(motion,t),-.82);g.rotation.set(.135,.34,-.16)
  }
  machine.position.set(0,-.329+swayOffset(motion,t),-.68);
  function swayOffset(m,t){return m*.007*Math.cos(t*10)}
  const f=s.carry/G.capacity(s),w=.111+f*.034;
  fill.visible=f>0;fill.scale.set(w,.032,w);fill.position.y=-.123+.23*f;
  const a=Math.min(1,aspect/.99),sway=motion*.011*Math.sin(t*7);
  bucket.scale.setScalar(.79*a);bucket.position.set(aspect*.114+sway,-.265+.03*pass,-.80);bucket.rotation.set(.16,.18,-.045);
  scoop.scale.setScalar(.94*a);scoop.position.set(aspect*.151+sway-.046*pass,-.251-.036*pass,-.727-.057*pass);
  scoop.rotation.set(.405+.19*pass,.46,-.135+sway);
  renderer.clearDepth();renderer.render(scene,camera)
 }
}

// The service stand shares the eighth-row landing with the entrance.
function makeToolRack({G,box,ball,rod,surface,texture,glow,lit,flat,unitRod,add},sign){
 const y=G.depth,z=G.rack.z,blue=0x203960,dark=0x10243f,amber=0xf5a333,steel=0xb3c9de,red=0xe13930;
 const part=(x,h,u,d,b,w,c,m)=>box(x,y+h,z+u,d,b,w,c,m);
 const pin=(x,h,u,a,b,c,r,col)=>rod([x,y+h,z+u],[a,y+b,z+c],r,col);
 const panel=texture(768,512,(c,w,h)=>{
   c.fillStyle='#21395a';c.fillRect(0,0,w,h);
   for(let j=12;j<h;j+=26)for(let i=12;i<w;i+=26){
    c.fillStyle='#506680';c.beginPath();c.arc(i,j+1,3.8,0,Math.PI*2);c.fill();
    c.fillStyle='#0a1a34';c.beginPath();c.arc(i,j,3.4,0,Math.PI*2);c.fill()
   }
 });
 part(12.68,-.08,0,1.58,.16,2.52,blue);
 part(12.95,1.25,0,.2,2.48,2.36,dark);
 surface(panel,12.843,y+1.4,z,2.18,1.49,-Math.PI/2);
 for(const side of [-1,1]){
  part(12.72,1.26,side*1.155,.49,2.5,.094,blue);
  part(12.46,1.27,side*1.16,.045,2.41,.039,amber);
  part(12.7,.1,side*1.1,.69,.2,.24,dark)
 }
 part(12.64,.36,0,.57,.53,2.22,blue);
 for(const u of [-.54,.54]){
  part(12.335,.365,u,.049,.4,1.025,dark);
  part(12.30,.465,u,.05,.046,.33,steel)
 }
 part(12.58,.646,0,.76,.062,2.43,amber);
 part(12.60,2.38,0,.65,.455,2.57,blue);
 surface(sign('ИНСТРУМЕНТЫ','#143052','#ffe4a0',720,130,.70),12.268,y+2.39,z,2.47,.431,-Math.PI/2);
 part(12.55,2.654,0,.82,.109,2.73,0xdeefff);
 part(12.38,2.136,0,.19,.04,2.35,0xffe8b3,flat);
 glow(12.29,y+2.085,z,2.87,0xffba57);
 // Side sign faces the eighth-row exit, where the tools are seen edge-on.
 part(12.45,1.58,1.194,.578,1.02,.089,blue);
 part(12.45,2.1,1.196,.604,.044,.114,0xffe6af,flat);
 const sideSign=texture(326,576,(c,w,h)=>{
  c.fillStyle='#153458';c.fillRect(0,0,w,h);
  c.fillStyle='#f9b251';c.fillRect(0,0,w,9);c.fillRect(0,h-9,w,9);
  c.fillStyle='#ffe2a6';c.font='italic 700 46px Oswald,sans-serif';c.textAlign='center';c.fillText('ИНСТРУМЕНТЫ',163,85,294);
  c.save();c.translate(163,268);c.rotate(.48);
  c.fillStyle='#eff6fa';c.fillRect(-10,-100,20,157);
  c.fillStyle='#ff5944';c.fillRect(-21,-145,42,84);c.fillRect(-83,30,166,103);
  c.fillStyle='#b92627';c.fillRect(-83,30,12,98);c.fillRect(71,30,12,98);
  c.fillStyle='#fff0c1';c.fillRect(-83,126,166,12);c.restore();
  c.lineWidth=20;c.lineJoin='round';c.strokeStyle='#ffbb5b';
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(124+67*i,438);c.lineTo(73+67*i,484);c.lineTo(124+67*i,530);c.stroke()}
 });
 surface(sideSign,12.45,y+1.58,z+1.244,.557,.986);
 // Ladle, red scoop, metal pail and heat gun on a perforated backboard.
 for(const u of [-.89,-.58]){
  pin(12.69,1.9,u,12.69,1.25,u,.019,steel);
  part(12.685,1.775,u,.073,.3,.065,u<-.8?amber:0x4398bb);
  ball(12.67,y+1.16,z+u,.101,.142,u<-.8?.086:.133,steel,lit)
 }
 pin(12.675,1.936,-.084,12.675,1.14,-.084,.033,amber);
 part(12.67,1.85,-.084,.094,.23,.087,red);
 part(12.65,1.08,-.084,.062,.409,.444,red);
 for(const side of [-1,1])part(12.59,1.08,-.084+side*.21,.13,.416,.024,red);
 part(12.58,.884,-.084,.165,.045,.434,steel);
 add(unitRod,lit,0x457193,12.58,y+.89,z+.62,.248,.42,.248);
 add(unitRod,lit,steel,12.58,y+1.1,z+.62,.261,.048,.261);
 add(unitRod,lit,dark,12.58,y+1.129,z+.62,.239,.01,.239);
 pin(12.6,1.73,.54,12.6,1.73,.96,.133,amber);
 pin(12.6,1.73,.32,12.6,1.73,.55,.084,steel);
 part(12.6,1.51,.79,.142,.316,.135,dark)
}
