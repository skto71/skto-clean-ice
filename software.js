/*
 * Compatibility renderer for mobile in-app browsers without WebGL.
 * The same meshes, camera, textures, saves and interactions. Opaque triangles
 * are depth tested in a small software framebuffer with simpler lighting.
 */
function softwareArena(canvas){
 const T=THREE,ctx=canvas.getContext('2d',{alpha:false}),V=T.Vector3;
 const {max,min,cos,floor,pow}=Math;
 let w,h,ratio=1,pixels,depth,frame,focus,cam,eyeX,eyeY,eyeZ;
 let overview=false,overlay=false,opacity=1;
 const cache=new WeakMap(),images=new WeakMap(),temp=new T.Matrix4(),normal=new T.Matrix3(),vec=new V(),norm=new V();
 const tint=new T.Color(),base=new T.Matrix4(),vp=new T.Matrix4(),frustum=new T.Frustum();
 const pts=new Float32Array(40000);
 const pack=(r,g,b)=>0xff000000|min(255,r)|min(255,g)<<8|min(255,b)<<16;
 function image(map){
   if(!map)return null;
   let t=images.get(map);
   if(t&&t.version===map.version)return t;
   const c=map.image;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   t={w:c.width,h:c.height,data:new Uint32Array(d.buffer),u:map.repeat.x,v:map.repeat.y,version:map.version};
   images.set(map,t);return t
 }
 function prep(mesh){
   const geo=mesh.geometry,mat=mesh.material;
   const {position:p,uv,normal:n,color:col}=geo.attributes,idx=geo.index?.array;
   const array=[],count=mesh.isInstancedMesh?mesh.count:1;
   let pick=mat.isMeshPhongMaterial||mat.isMeshLambertMaterial;
   for(let j=0;j<count;j++){
    if(mesh.isInstancedMesh){
     mesh.getMatrixAt(j,temp);base.multiplyMatrices(mesh.matrixWorld,temp);if(mesh.instanceColor)mesh.getColorAt(j,tint);else tint.copy(mat.color)
    }else{base.copy(mesh.matrixWorld);tint.copy(mat.color||new T.Color(0xffffff))}
    normal.getNormalMatrix(base);
    const v=new Float32Array(p.count*5),colors=new Uint32Array(p.count);
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    const sph=geo.boundingSphere.clone().applyMatrix4(base);
    for(let i=0;i<p.count;i++){
     vec.fromBufferAttribute(p,i).applyMatrix4(base);
     const o=i*5;v[o]=vec.x;v[o+1]=vec.y;v[o+2]=vec.z;
     v[o+3]=uv?uv.getX(i):0;v[o+4]=uv?uv.getY(i):0;
     let light=1,blue=1,amber=0;
     if(pick){
      norm.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      const side=-.59*norm.x+.69*norm.y+.39*norm.z;
      const back=.36*norm.x+.4*norm.y-.68*norm.z;
      light=.53+.13*norm.y+.3*max(0,side)+.18*max(0,back);
      blue=.102+.085*max(0,back);
      amber=.32*max(0,1-Math.hypot(vec.x-4.1,vec.y-3,vec.z-3.5)/6);
     }
     const r=tint.r*(col?col.getX(i):1),g=tint.g*(col?col.getY(i):1),b=tint.b*(col?col.getZ(i):1);
     colors[i]=pack(255*pow(r,.4545)*(light+amber),255*pow(g,.4545)*(light+amber*.46+(pick?.063:0)),255*pow(b,.4545)*(pick?light+blue:1))
    }
    array.push({v,idx,colors,sph,count:p.count})
   }
   if(mesh.userData.caps){mesh.userData.cache=array;array.forEach((v,i)=>v.hide=mesh.userData.hidden[i])}cache.set(mesh,{version:p.version,array});return array
 }
 // Perspective correct triangle scan conversion. Reciprocal depth grows toward the viewer.
 function tri(x0,y0,z0,u0,v0,x1,y1,z1,u1,v1,x2,y2,z2,u2,v2,c,tex){
  const xStart=max(0,Math.ceil(min(x0,x1,x2))),xEnd=min(w-1,floor(max(x0,x1,x2)));
  const yStart=max(0,Math.ceil(min(y0,y1,y2))),yEnd=min(h-1,floor(max(y0,y1,y2)));
  if(xStart>xEnd||yStart>yEnd)return;
  const det=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(Math.abs(det)<.01)return;
  const ax=(y2-y0)/det,ay=(x0-x2)/det,bx=(y0-y1)/det,by=(x1-x0)/det;
  const dzA=z1-z0,dzB=z2-z0,dZ=dzA*ax+dzB*bx;
  let a0=(xStart-x0)*ax+(yStart-y0)*ay,b0=(xStart-x0)*bx+(yStart-y0)*by;
  u0*=z0;u1*=z1;u2*=z2;v0*=z0;v1*=z1;v2*=z2;
  for(let y=yStart;y<=yEnd;y++,a0+=ay,b0+=by){
   let a=a0,b=b0,iz=z0+a*dzA+b*dzB;
   for(let i=y*w+xStart,end=y*w+xEnd;i<=end;i++,a+=ax,b+=bx,iz+=dZ){
    if(iz<=depth[i]||a<-.00001||b<-.00001||a+b>1.00001)continue;
    if(tex){
     const u=((1-a-b)*u0+a*u1+b*u2)*tex.u/iz;
     const v=((1-a-b)*v0+a*v1+b*v2)*tex.v/iz;
     const tx=min(tex.w-1,floor((u-floor(u))*tex.w)),ty=min(tex.h-1,floor((1-(v-floor(v)))*tex.h));
     const cc=tex.data[ty*tex.w+tx];
     if((cc>>>24)<108)continue;
     pixels[i]=cc
    }else if(opacity<1){
     const under=pixels[i],other=1-opacity;
     pixels[i]=pack((under&255)*other+(c&255)*opacity,((under>>8)&255)*other+((c>>8)&255)*opacity,((under>>16)&255)*other+((c>>16)&255)*opacity)
    }else pixels[i]=c;
    depth[i]=iz;
   }
  }
 }
 function projectTriangle(a,b,c,shade,tex){
  const near=.038;
  if(pts[a+2]<near||pts[b+2]<near||pts[c+2]<near){
   if(pts[a+2]<near&&pts[b+2]<near&&pts[c+2]<near)return;
   const poly=[];
   let from=c;
   for(const to of [a,b,c]){
    const z1=pts[from+2],z2=pts[to+2];
    if((z1<near)!==(z2<near)){
     const q=(near-z1)/(z2-z1),v=[];
     for(let i=0;i<5;i++)v.push(pts[from+i]+q*(pts[to+i]-pts[from+i]));
     poly.push(v)
    }
    if(z2>=near)poly.push(Array.from(pts.subarray(to,to+5)));from=to
   }
   const proj=v=>[w/2+v[0]*focus/v[2],h/2-v[1]*focus/v[2],1/v[2],v[3],v[4]];
   for(let k=2;k<poly.length;k++)tri(...proj(poly[0]),...proj(poly[k-1]),...proj(poly[k]),shade,tex);
   return
  }
  const za=1/pts[a+2],zb=1/pts[b+2],zc=1/pts[c+2];
  tri(w/2+pts[a]*focus*za,h/2-pts[a+1]*focus*za,za,pts[a+3],pts[a+4],
      w/2+pts[b]*focus*zb,h/2-pts[b+1]*focus*zb,zb,pts[b+3],pts[b+4],
      w/2+pts[c]*focus*zc,h/2-pts[c+1]*focus*zc,zc,pts[c+3],pts[c+4],shade,tex)
 }
 function renderMesh(mesh){
  const geo=mesh.geometry,mat=mesh.material;
  if(mat.isShaderMaterial||mat.depthWrite===false||geo.attributes.position.count*5>=pts.length)return;
  opacity=mat.transparent?mat.opacity:1;
  const prev=cache.get(mesh);
  const array=!overlay&&!mesh.userData.mobile&&prev?.version===geo.attributes.position.version?prev.array:prep(mesh);
  const tex=image(mat.map);
  const m=cam.matrixWorldInverse.elements;
  for(const part of array){
   if(part.hide||!frustum.intersectsSphere(part.sph))continue;
   const {v,idx,colors,sph,count}=part;
   const dist=sph.center.distanceTo(cam.position);
   if(sph.radius*focus<dist*1.1||(mesh.userData.caps&&dist>35)||(dist>37&&sph.radius<.85))continue;
   const fog=overlay||!mat.fog?0:min(.67,dist*dist*(overview?.000009:.00028));
   for(let j=0;j<count*5;j+=5){
    const x=v[j],y=v[j+1],z=v[j+2];
    pts[j]=m[0]*x+m[4]*y+m[8]*z+m[12];pts[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13];pts[j+2]=-(m[2]*x+m[6]*y+m[10]*z+m[14]);pts[j+3]=v[j+3];pts[j+4]=v[j+4]
   }
   for(let j=0,len=idx?idx.length:count;j<len;j+=3){
    const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2;
    let shade=colors[a];
    if(fog>.01)shade=pack((shade&255)*(1-fog)+137*fog,((shade>>8)&255)*(1-fog)+153*fog,((shade>>16)&255)*(1-fog)+204*fog);
    projectTriangle(a*5,b*5,c*5,shade,tex)
   }
  }
 }
 function background(){
  const m=cam.matrixWorld.elements,px=m[0]/focus,pz=m[2]/focus;
  const moon=new V(.19,.28,-1).transformDirection(cam.matrixWorldInverse);
  const mx=w/2-focus*moon.x/moon.z,my=h/2+focus*moon.y/moon.z;
  for(let j=0;j<h;j++){
   const ny=(h*.5-j)/focus,dy=ny*m[5]-m[9],d=-eyeY/dy;
   let x=eyeX+(ny*m[4]-m[8]-.5*w*px)*d,z=eyeZ+(ny*m[6]-m[10]-.5*w*pz)*d;
   if(d<0||d>(overview?358:95)){
    const f=min(1,max(0,dy*4.6)),b=min(1,max(0,(dy-.18)*2.1));
    const col=pack(244-136*f-91*b,151-26*f-88*b,161+41*f-101*b);
    pixels.fill(col,j*w,(j+1)*w);
    if(moon.z<-.1&&Math.abs(j-my)<focus*.16)for(let i=max(0,floor(mx-focus*.16));i<min(w,mx+focus*.16);i++){
     const a=((i-mx)**2+(j-my)**2)/(focus*focus);
     if(a<.00076)pixels[j*w+i]=0xfffffaff;
     else{const add=51*Math.exp(-a*174);pixels[j*w+i]=pack((col&255)+add,((col>>8)&255)+add,((col>>16)&255)+add)}
    }
   }else{
    depth.fill(1/d,j*w,(j+1)*w);
    for(let i=0;i<w;i++,x+=px*d,z+=pz*d){
     const bend=Math.abs(z)-36.63,r=bend>0?Math.sqrt((x+39)**2+bend*bend):Math.abs(x+39),ice=(r<=42.3);
     const line=overview?.19:.06;
     const band=Math.abs(r-38.8)<line||Math.abs(r-41.95)<line||Math.abs(r-35.7)<line;
     const stripe=Math.abs(z+2.25)<.048;
     const iceNoise=(overview?3:12)*cos(x*2+cos(z))+(overview?1:6)*cos(x+z*2)+((i*3983 ^ j*37) & 7);
     const cool=iceNoise+min(d,12)*2;
     pixels[j*w+i]=!ice?(r>66.5&&overview?0xff794c34:0xffeadac6):band?0xfffaf7ed:stripe?0xff5442cc:pack(77+cool,127+cool,171+cool);
    }
   }
  }
 }
 function spark(mesh){
  const {position:p,scale:s,tint:t}=mesh.geometry.attributes,m=cam.matrixWorldInverse.elements;
  for(let k=0;k<min(p.count,mesh.geometry.drawRange.count);k++){
   const x=p.getX(k),y=p.getY(k),z=p.getZ(k),d=-(x*m[2]+y*m[6]+z*m[10]+m[14]);
   if(d<.07)continue;
   const a=floor(w/2+(x*m[0]+y*m[4]+z*m[8]+m[12])*focus/d),b=floor(h/2-(x*m[1]+y*m[5]+z*m[9]+m[13])*focus/d);
   if(a<0||a>=w||b<0||b>=h)continue;
   if(depth[b*w+a]>1/d+.12/(d*d))continue;
   if(!s){
     pixels[b*w+a]=0xffffeee1;
     if(mesh.userData.storm&&d<105&&a>0&&b>0){
      pixels[b*w+a-1]=0xffffeee1;
      if(d<70)pixels[(b-1)*w+a-1]=0xffece0d6
     }
     continue
    }
   const r=min(94,max(2,s.getX(k)*focus*.49/d));
   for(let j=max(0,Math.ceil(b-r));j<=min(h-1,b+r);j++){
    for(let i=max(0,Math.ceil(a-r));i<=min(w-1,a+r);i++){
     const q=((a-i)**2+(b-j)**2)/(r*r);
     if(q>1)continue;
     const val=207*(1-q)/(1+41*q),c=pixels[j*w+i];
     pixels[j*w+i]=pack((c&255)+val*t.getX(k),((c>>8)&255)+val*t.getY(k),((c>>16)&255)+val*t.getZ(k))
    }
   }
  }
 }
 return {
  software:true,capabilities:{getMaxAnisotropy:()=>1},
  setPixelRatio(r){ratio=r},
  setSize(x,y){const k=min(ratio,Math.sqrt(579000/(x*y)));w=canvas.width=floor(x*k);h=canvas.height=floor(y*k);frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)},
  clear(){overlay=false;depth.fill(0)},clearDepth(){overlay=true;depth.fill(0)},
  render(scene,camera){
   cam=camera;scene.updateMatrixWorld();cam.updateMatrixWorld();
   focus=cam.projectionMatrix.elements[5]*h*.5;eyeX=cam.position.x;eyeY=cam.position.y;eyeZ=cam.position.z;
   vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
   overview=!!scene.userData.overview;
   if(!overlay){if(scene.userData.preview){
    for(let row=0;row<h;row++){
     const k=1-row/h;
     pixels.fill(pack(21+16*k,47+29*k,77+39*k),row*w,(row+1)*w)
    }
   }else if(scene.userData.indoor)pixels.fill(0xff352130);else background()}
   scene.traverseVisible(mesh=>{if(mesh.isMesh)renderMesh(mesh)});
   scene.traverseVisible(mesh=>{if(mesh.isPoints)spark(mesh)});
   ctx.putImageData(frame,0,0)
  }
 }
}
