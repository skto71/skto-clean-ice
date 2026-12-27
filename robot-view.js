// A shared low-poly shell for the inventory, placement outline and working units.
function vacuumModel(T,ghost=false){
 const mesh=new T.Group(),trim=new T.Group();mesh.add(trim);
 const basic=color=>new T.MeshBasicMaterial({color});
 const rubber=new T.MeshPhongMaterial({color:0x10243b,shininess:30});
 const pearl=new T.MeshPhongMaterial({color:0xe6f4ff,shininess:71});
 const mint=new T.MeshPhongMaterial({color:0x25c6b0,shininess:60});
 const glass=new T.MeshBasicMaterial({color:0x47ff9b,transparent:true,opacity:.49});
 function cylinder(top,bottom,height,y,material,parent=mesh){
  const piece=new T.Mesh(new T.CylinderGeometry(top,bottom,height,28),ghost?glass:material);
  piece.userData.mobile=true;piece.position.y=y;parent.add(piece);return piece
 }
 cylinder(.298,.27,.078,.054,rubber);
 cylinder(.288,.299,.063,.12,pearl);
 cylinder(.222,.234,.014,.157,rubber,trim);
 cylinder(.074,.085,.043,.183,mint);
 const lamp=cylinder(.065,.067,.022,.21,basic(0x70ffde));
 if(ghost){
  const rim=new T.Mesh(new T.TorusGeometry(.355,.014,6,36),basic(0x50ffab));
  rim.rotation.x=Math.PI/2;rim.position.y=.028;rim.userData.mobile=true;mesh.add(rim);
  return {mesh,paint(ok){
   glass.color.setHex(ok?0x16f789:0xff2545);rim.material.color.setHex(ok?0x6fffbc:0xff5663)
  }}
 }
 cylinder(.302,.303,.019,.079,mint,trim);
 cylinder(.194,.195,.009,.166,mint,trim);
 cylinder(.178,.18,.01,.17,rubber,trim);
 for(const side of [-1,1]){
  const brush=cylinder(.075,.082,.021,.022,rubber,trim);
  brush.position.x=side*.209;brush.position.z=.19;
  const light=new T.Mesh(new T.BoxGeometry(.046,.016,.018),basic(0x95fff5));
  light.position.set(side*.053,.114,.286);light.userData.mobile=true;trim.add(light)
 }
 return {mesh,lamp,trim}
}

function makeVacuumFleet({T,G,scene,glowTex}){
 const R=G.robots,ghost=vacuumModel(T,true),pool=[];
 scene.add(ghost.mesh);
 function create(){
  const o=vacuumModel(T);
  const led=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x56ffe1,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  led.position.y=.23;led.scale.setScalar(1.42);o.mesh.add(led);o.led=led;
  scene.add(o.mesh);return o
 }
 return function tick(s,t,dt,cam,game){
  ghost.mesh.visible=game&&!!R.held(s);
  if(ghost.mesh.visible){
   const p=R.placement(s);ghost.paint(p.ok);
   ghost.mesh.position.set(p.x,p.y+.065+.012*Math.sin(3*t),p.z)
  }
  for(let i=0;i<Math.max(pool.length,s.robots.length);i++){
   const b=s.robots[i];
   if(!b||b.mode!=='run'){if(pool[i])pool[i].mesh.visible=false;continue}
   const d=G.distance(b,cam.position);
   if(d>56){if(pool[i])pool[i].mesh.visible=false;continue}
   const o=pool[i]||(pool[i]=create()),m=o.mesh;
   const glow=.5+.5*Math.sin(t*3.2+i*1.07);
   const y=R.surface(s,b)+.047;
   if(!m.visible||G.distance(m.position,b)>.6)m.position.y=y;
   m.visible=true;o.trim.visible=d<16;
   m.position.x=b.x;m.position.z=b.z;
   m.position.y+=(y-m.position.y)*Math.min(1,dt*15);
   const goal=G.nodes[b.target];
   if(goal){
    const angle=Math.atan2(goal.x-b.x,goal.z-b.z)-m.rotation.y;
    m.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*7)
   }
   o.lamp.material.color.setRGB(.06+.65*glow,.46+.54*glow,.42+.48*glow);
   o.led.material.opacity=.24+.57*glow
  }
 }
}
