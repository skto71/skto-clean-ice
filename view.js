/* Lightweight retained renderer. All static parts sharing geometry are instanced. */
function createArena(canvas){
const T=THREE,G=IceSim, scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.055,365);
const params={antialias:true,alpha:false,powerPreference:'high-performance'};
const gl=canvas.getContext('webgl2',params)||canvas.getContext('webgl',params);
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,...params}):softwareArena(canvas);
renderer.autoClear=false;
scene.background=new T.Color(0x9098cd);
scene.fog=new T.FogExp2(0x8999cc,.0128);
let seed=29041;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const vec=(x,y,z)=>new T.Vector3(x,y,z),color=c=>new T.Color(c);
const unitBox=new T.BoxGeometry(),unitRod=new T.CylinderGeometry(1,1,1,9),disc=new T.SphereGeometry(1,10,7),sheet=new T.PlaneGeometry();
const lit=new T.MeshPhongMaterial({shininess:25,specular:0x151d27}),flat=new T.MeshBasicMaterial();
const lamps=new T.HemisphereLight(0xfffaff,0x899cc9,1.56);scene.add(lamps);
const sun=new T.DirectionalLight(0xffe6d1,1.54);sun.position.set(-7,10,4);scene.add(sun);
const rim=new T.DirectionalLight(0x94cfff,1.1);rim.position.set(6,5,-11);scene.add(rim);
const warm=new T.PointLight(0xffad5a,20,11,1.65);warm.position.set(10,7.36,2.1);scene.add(warm);
function texture(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex
}
const batches=new Map(),tmp=new T.Object3D();
function add(g,m,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const tile=!renderer.software&&m.isMeshPhongMaterial&&g!==disc?','+Math.floor(x/36)+','+Math.floor(z/36):'';
 const key=g.id+','+m.id+tile;
 if(!batches.has(key))batches.set(key,{g,m,parts:[]});
 tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);
 if(rx.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz);
 tmp.updateMatrix();batches.get(key).parts.push([tmp.matrix.clone(),color(c)]);
}
function flush(){
 for(const {g,m,parts} of batches.values()){
  const inst=new T.InstancedMesh(g,m,parts.length);
  parts.forEach(([mx,c],i)=>{inst.setMatrixAt(i,mx);inst.setColorAt(i,c)});
  scene.add(inst)
 }
 batches.clear()
}
const box=(x,y,z,w,h,d,c,mat=lit,ry=0,rz=0)=>add(unitBox,mat,c,x,y,z,w,h,d,0,ry,rz);
const ball=(x,y,z,w,h,d,c,mat=lit)=>add(disc,mat,c,x,y,z,w,h,d);
function rod(a,b,r,c,mat=lit){
 const d=vec(...b).sub(vec(...a)),l=d.length(),q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize());
 add(unitRod,mat,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,q);
}
function surface(tex,x,y,z,w,h,a=0,tilt=0,alpha=false){
 const mat=new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide});
 const p=new T.Mesh(sheet,mat);p.position.set(x,y,z);p.rotation.order='YXZ';p.rotation.set(tilt,a,0);p.scale.set(w,h,1);scene.add(p);return p
}
const glowTex=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 [1,.64,.34,.145,.05,0].forEach((a,i)=>g.addColorStop([0,.065,.16,.34,.62,1][i],'rgba(255,255,255,'+a+')'));
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
const sparks=[];
function glow(x,y,z,size,c=0xffb450){sparks.push([x,y,z,size,color(c)])}
function lights(){
 const g=new T.BufferGeometry(),pts=[],rgb=[],r=[];
 for(const a of sparks){pts.push(...a.slice(0,3));r.push(a[3]);rgb.push(...a[4].toArray())}
 for(const [name,v,k] of [['position',pts,3],['tint',rgb,3],['scale',r,1]])g.setAttribute(name,new T.Float32BufferAttribute(v,k));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tex:{value:glowTex},height:{value:1}},
 vertexShader:`attribute vec3 tint;attribute float scale;uniform float height;varying vec3 col;
 void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(height*scale/(-v.z),1.,220.);col=tint;}`,
 fragmentShader:`varying vec3 col;uniform sampler2D tex;void main(){gl_FragColor=vec4(col,texture2D(tex,gl_PointCoord).a);}`});
 const p=new T.Points(g,mat);p.renderOrder=5;scene.add(p);return mat
}
function sky(){
 const g=new T.SphereGeometry(237,48,32);
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;void main(){
 vec3 d=normalize(dir);float t=max(d.y,0.);
 vec3 sky=mix(vec3(.94,.58,.55),vec3(.39,.46,.74),smoothstep(.0,.19,t));
 sky=mix(sky,vec3(.035,.087,.24),smoothstep(.10,.60,t));
 sky+=vec3(.15,.077,.028)*pow(max(0.,dot(d,normalize(vec3(-.27,.05,-1.)))),12.);
 vec3 m=normalize(vec3(.19,.28,-1.));float a=distance(d,m);
 sky+=vec3(.38,.46,.56)*exp(-a*12.)+vec3(.97,.94,.88)*(1.-smoothstep(.026,.027,a));
 gl_FragColor=vec4(sky,1.);}`});
 const dome=new T.Mesh(g,m);dome.position.x=G.cx;dome.renderOrder=-5;scene.add(dome);
 const stars=[];for(let i=0;i<2200;i++){const a=rand()*6.28,h=.09+rand()*1.45;stars.push(G.cx+211*Math.cos(a)*Math.cos(h),211*Math.sin(h),211*Math.sin(a)*Math.cos(h))}
 const st=new T.BufferGeometry();st.setAttribute('position',new T.Float32BufferAttribute(stars,3));
 scene.add(new T.Points(st,new T.PointsMaterial({color:0xe1ecff,size:1.55,opacity:.68,transparent:true,sizeAttenuation:false,fog:false})));
 // Painted panoramic skyline with warm windows, aerials and snow laden firs.
 const town=texture(4096,512,(c,w,h)=>{
   c.translate(0,h);for(let i=-1;i<110;i++){
    const x=i*41,y=-70-rand()*133,l=38+rand()*42;
    c.fillStyle=['#354574','#514e78','#4c5682','#62638d'][i%4]||'#465481';c.fillRect(x,y,l,230);
    c.fillRect(x+12,y-8,20,10);c.fillRect(x+18,y-25,1.7,30);
    c.fillStyle='#9ea2be';c.fillRect(x,y,l,2);
    for(let b=5;b<l-4;b+=9)for(let r=y+9;r<0;r+=13){
      c.fillStyle=rand()<.33?['#ffbf81','#ffe7ad','#ffc976'][i%3]:'#263861';c.fillRect(x+b,r,4.5,6)
    }
   }
   for(let i=0;i<500;i++){
    const x=rand()*w,d=55+rand()*139;
    for(let k=0;k<6;k++){
     const y=-d+k*d*.13,r=d*(.049+k*.022);
     c.beginPath();c.moveTo(x,y);c.lineTo(x-r,y+d*.31);c.lineTo(x+r,y+d*.31);c.closePath();
     c.fillStyle=i<230?'#253762':'#10264a';c.fill();
     c.strokeStyle='#99afd8';c.lineWidth=1.6;c.beginPath();c.moveTo(x-r,y+d*.31);c.lineTo(x,y);c.stroke()
    }
   }
 });
 town.wrapS=T.RepeatWrapping;town.repeat.x=2;
 const city=new T.Mesh(new T.CylinderGeometry(118,118,39,120,1,true),new T.MeshBasicMaterial({map:town,side:T.BackSide,alphaTest:.3,fog:false}));city.position.set(G.cx,18,0);scene.add(city)
}
sky();
const context={T,G,scene,renderer,camera,rand,vec,color,lit,flat,unitBox,unitRod,disc,sheet,add,box,ball,rod,glow,texture,surface,glowTex};
const updateSnow=makeRink(context);
const stadium=makeStand(context);
const equipment=makeGear(context);
const season=makeSeason(G),director=createDirector(context,season),lost=lostObjects(context,season);
const vacuumFleet=makeVacuumFleet(context);
flush();
const halos=lights();
let scale=1;
function resize(mult=scale){
 scale=mult;
 const w=document.body.clientWidth||innerWidth,h=document.body.clientHeight||innerHeight;
 const pr=Math.min(devicePixelRatio,1.65,Math.sqrt(1850000/(w*h)))*mult;
 renderer.setPixelRatio(pr);renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.fov=G.clamp(2*Math.atan(.92/camera.aspect)*180/Math.PI,55,80);camera.updateProjectionMatrix();halos.uniforms.height.value=h*pr*.95;
}
resize();window.addEventListener('arenaresize',()=>resize());
let wasDriving=false,eye=G.depth+1.6,frames=0,elapsed=0;
function draw(s,t,dt,mode,motion,sweeping,changed,clock=t,map,strength=0){
 const data=director.prepare(s,clock,mode,map);
 if(data.swapped)changed=true;
 s=data.model;
 const menu=mode==='menu',finish=mode==='end';
 let yaw=s.yaw,pitch=s.pitch;
 const driving=s.tractor.driving,ground=G.vehicle.feet(s);
 if(driving!==wasDriving)eye=ground+1.62;
 wasDriving=driving;
 eye+=(1.62+ground-eye)*Math.min(1,dt*11);
 if(driving){
  const boom=7.15,dx=-Math.sin(yaw),dz=Math.cos(yaw);
  const cx=s.x+dx*boom,cz=s.z+dz*boom;
  const target=ground+1.69;
  let y=target+boom*Math.tan(G.clamp(-s.pitch+.07,.28,.97));
  for(let i=2;i<=6;i++){
   const h=G.elevation(s,s.x+dx*i,s.z+dz*i);
   y=Math.max(y,target+(h+.85-target)*boom/i)
  }
  camera.position.set(cx,y,cz);pitch=-Math.atan2(y-target,boom)
 }else camera.position.set(s.x,eye+motion*.014*Math.sin(t*10),s.z);
 if(finish){camera.position.set(-71,11.8,45);yaw=.48;pitch=-.19}
 camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0);
 camera.fov=G.clamp(2*Math.atan(.92/camera.aspect)*180/Math.PI,55,80);camera.updateProjectionMatrix();
 const stage=director.shot(s,clock,mode);
 if(changed){updateSnow(s,changed===true?null:changed);stadium.set(s,changed===true?null:changed)}
 if(stage!==scene){renderer.clear();renderer.render(stage,camera);return}
 lost(s,map,t,mode);
 stadium.tick(t,dt,camera,s,sweeping);
 vacuumFleet(s,t,dt,camera,mode==='game');
 renderer.clear();renderer.render(scene,camera);
 if(!driving&&(mode==='game'||mode==='pause'))equipment(s,t,motion,sweeping,camera.aspect,dt,strength);
 if(mode==='game'&&dt>0&&frames<120){
  frames++;elapsed+=dt;
  if(frames===120&&elapsed>4.9&&scale===1)resize(.76)
 }
}
return {draw,puff:stadium.puff,camera,software:!!renderer.software}
}
