// Time in seconds. Every shot shares the same camera and rendering context.
function createDirector(v,Season){
 const {T,G,scene,camera,texture,surface}=v,pi=Math.PI;
 const {sin,cos,max,min}=Math;
 const hero=makeWorker(v),cameraAt=(x,y,z,tx,ty,tz,fov=52)=>{
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);
  camera.fov=fov+max(0,1.68-camera.aspect)*24;camera.updateProjectionMatrix()
 };
 const gate=t=>G.clamp(t,0,1),ease=t=>gate(t)**2*(3-2*gate(t)),lerp=(a,b,u)=>a+(b-a)*u;
 const fresh=Season.start(),clean=G.start();clean.paid=G.total;clean.clean=Uint8Array.from(G.nodes,n=>n.amount);
 let lodge,farewell,prior,layout,marks=[];
 const flakes=new Float32Array(1800*3),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(flakes,3));
 const storm=new T.Points(geometry,new T.PointsMaterial({color:0xffffff,size:.151,opacity:.9,transparent:true,depthWrite:false}));
 storm.frustumCulled=false;storm.userData.storm=true;scene.add(storm);
 const dawn=document.getElementById('dawn'),fade=document.getElementById('fade');
 function graffiti(map){
  if(map===layout)return;
  layout=map;
  map.walls.forEach((p,i)=>{
   if(!marks[i]){
    const image=texture(440,228,(c,w,h)=>{
     const color=['#79edff','#ffbf53','#ff7374','#89eff2','#ffe19d','#96ffc9','#ff948c'][i];
     c.translate(w*.5,h*.5);c.rotate(-.083);
     for(let j=0;j<68;j++){
      c.fillStyle=j%3?color:'#e4eeff';c.beginPath();c.arc(sin(j*34)*182,cos(j*49)*76,1+j%4,0,6.29);c.fill()
     }
     c.font='italic 700 85px Oswald';c.lineJoin='round';c.lineWidth=17;
     c.textAlign='center';c.strokeStyle='#101332';c.strokeText(Season.items[i].mark,0,22,337);
     c.fillStyle=color;c.fillText(Season.items[i].mark,0,22,337);
     c.fillStyle='#ff5443';c.beginPath();c.moveTo(-168,49);c.lineTo(175,35);c.lineTo(-122,63);c.fill()
    });
    marks[i]=surface(image,0,0,0,1.43,.74,0,0,true);
    marks[i].userData.mobile=true;marks[i].material.depthWrite=true;marks[i].material.alphaTest=.2
   }
   marks[i].position.set(p.x,p.y,p.z);marks[i].rotation.y=-pi/2-p.a
  })
 }
 function panorama(t){
  const u=(t%42)/10.5,k=Math.floor(u),f=u-k;
  fade.style.opacity=String(Math.max(0,1-11*Math.min(f,1-f)));
  if(k===0)cameraAt(3.2-4*f,5.48+.65*f,10+6*f,10.48,5.25,-2.16,52);
  if(k===1)cameraAt(-75+29*f,11+1.4*f,54,-38,3,-26,53);
  if(k===2)cameraAt(-23+18*f,8+4*f,-48,-21,4,10,49);
  if(k===3)cameraAt(-56-13*f,12-5*f,-7-20*f,-2,6,-3,47)
 }
 function shot(s,t,mode){
  const opening=mode==='intro',ending=mode==='outro',cinema=opening||ending;
  const overview=opening&&t<6||ending&&t<4;
  const inside=opening&&t>=6&&t<30||ending&&t>=4;
  scene.userData.overview=overview||mode==='menu';
  scene.fog.density=overview?.0021:mode==='menu'?.007:.0128;
  hero.root.visible=false;storm.visible=false;
  if(farewell)farewell.root.visible=false;
  dawn.style.opacity=ending&&t<4?'1':'0';
  if(mode==='menu')panorama(t);
  else if(!cinema)fade.style.opacity='0';
  else{
   const a=opening?max(1-t/1.16,1-Math.abs(t-30)/.23):max(1-t/.68,1-Math.abs(t-4)/.38,(t-19.5)/2.5);
   fade.style.opacity=gate(a);
   if(overview){
    const u=t/(opening?6:4);
    if(opening){
     cameraAt(-81+9*u,12.4-3.1*u,42-16*u,-25,2.4,-5,57);
     storm.visible=true;
     const count=Math.floor(45+1740*(t/6)**2);
     for(let j=0;j<count;j++){
      flakes[j*3]=-98+(j*73.13+1.81*t*t)%139;
      flakes[j*3+1]=.2+(j*29.57+106-6.3*t)%28;
      flakes[j*3+2]=-80+(j*21.139+t*3+1.37*t*t)%152
     }
     geometry.setDrawRange(0,count);geometry.attributes.position.needsUpdate=true
    }else cameraAt(-73+15*u,11-3*u,58-14*u,-22,2,-12,53)
   }else if(inside){
    lodge||=makeLodge(v,hero);
    hero.root.visible=true;return lodge.stage(ending?t-4:t,ending,cameraAt)
   }else if(opening){
    const time=t;t-=Math.min(6.6,Math.max(0,t-43.9));
    if(hero.root.parent!==scene)scene.add(hero.root);
    const u=ease((t-30)/3.88),step=u*14,breathe=sin(3*time)*.006;
    hero.root.visible=t<49.62;hero.root.position.set(12.29-1.54*u,G.depth+.887+breathe,0);
    hero.root.rotation.set(0,-pi/2,0);hero.body.rotation.y=.27*(ease((time-41.5)/1.07)-ease((time-49.53)/.92));
    hero.pose(time,{step,walk:sin(pi*u)**.5,ponder:ease((t-33)/1.44),turn:.043*sin(1.74*time)+1.03*(ease((time-41.4)/.83)-ease((time-49.53)/.92)),nod:-.08+.108*sin(time*1.25)+.245*sin(pi*gate((t-44)/1.28)),talk:+(t>37&&t<41||t>42&&t<43||t>44.7&&t<47.85)});
    if(t<34)cameraAt(9.25-.77*u,5.23,-3.93+.68*u,11.99-1.48*u,4.87,0,42);
    else if(t<37.4){const a=ease((t-34)/3.4);cameraAt(12.2-15*a,5.78+6.1*a,1.12+5*a,-22,4.44,-6-30*a,54+7*a)}
    else if(time>=41.08&&time<50.5){
     // A reverse angle from the rink. The departing skater crosses the frame behind the keeper.
     if(!farewell){farewell=guestWalker(T,createLapGuest(),3);scene.add(farewell.root)}
     const leave=ease((time-48.12)/2.38),wave=gate((time-41.08)/2.33);
     farewell.root.visible=true;
     farewell.root.position.set(10.21-1.67*leave,G.depth+.026,2.66+6.15*leave);
     farewell.update(time,-2.95+2.82*ease((time-47.86)/.94),ease((time-48.13)/.46),leave*32,wave);
     cameraAt(7.43,5.08,-1.27+.89*leave,10.43,4.87,1.36+1.36*leave,38)
    }
    else if(t<44){const u=(t-37.4)/6.6;cameraAt(8.81+.45*u,5.32,-1.15+.22*u,10.68,5.255,0,32)}
    else{
     const u=ease((t-46.1)/3.9);
     const x=lerp(12.38,10.75,u) +.27*sin(pi*u),y=lerp(5.89,5.35,u),z=lerp(-1.22,0,u)-.43*sin(pi*u);
     const a=lerp(-1.85,s.yaw,u),p=lerp(-.138,s.pitch,u);
     cameraAt(x,y,z,x+sin(a),y+Math.tan(p),z-cos(a),lerp(45,55,u));
     hero.root.visible=u<.68
    }
   }
  }
  return scene
 }
 function prepare(s,t,mode,map){
  if(map)graffiti(map);
  const model=mode==='intro'?(t<6?clean:fresh):s;
  const swapped=prior!==model;prior=model;
  return {model,swapped}
 }
 return {shot,prepare}
}
