function makeRink({T,G,renderer,scene,rand,color,box,ball,texture,surface,flat}){
const {sin,cos}=Math;
const scratches=texture(1024,1024,(c,w,h)=>{
 c.fillStyle='#8099c4';c.fillRect(0,0,w,h);
 for(let i=0;i<5800;i++){
   c.strokeStyle='rgba(232,250,255,'+(.03+rand()*.36)+')';c.lineWidth=.2+rand()*.94;
   c.beginPath();const a=rand()*6.28;
   c.arc(rand()*w,rand()*h,40+rand()*520,a,a+rand()*.85);c.stroke()
 }
 const pixels=c.getImageData(0,0,w,h);
 for(let i=0;i<pixels.data.length;i+=4){const d=rand()*22-11;for(let j=0;j<3;j++)pixels.data[i+j]+=d}
 c.putImageData(pixels,0,0)
});
scratches.wrapS=scratches.wrapT=T.RepeatWrapping;
const ice=new T.Mesh(new T.PlaneGeometry(154,220),new T.ShaderMaterial({
 extensions:{derivatives:true},uniforms:{tex:{value:scratches},mist:{value:.00044}},
 vertexShader:`varying vec3 loc;void main(){loc=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);}`,
 fragmentShader:`varying vec3 loc;uniform sampler2D tex;uniform float mist;
 float band(float a,float b){return 1.-smoothstep(b,b+max(fwidth(a),.004),abs(a));}
 void main(){
  vec2 p=loc.xz;vec3 v=normalize(cameraPosition-loc);
  float d=distance(loc,cameraPosition);
  float lane=length(vec2(p.x+39.,max(abs(p.y)-36.63,0.)));
  vec3 scratch=texture2D(tex,p*.19).rgb;
  vec3 ice=mix(vec3(.29,.50,.70),vec3(.50,.73,.85),.5+.45*sin(p.x*3.+cos(p.y*.82)));
  ice=mix(ice,vec3(.9,.95,1.),max(band(lane-41.95,.046),max(band(lane-38.8,.048),band(lane-35.7,.04))));
  ice=mix(ice,vec3(.81,.17,.24),band(p.y+2.25,.04)*step(35.7,lane)*step(lane,42.));
  ice+=.48*(scratch.b-.57)+vec3(.05,.07,.07)*cos(p.y*2.);
  vec3 r=reflect(-v,vec3(0.,1.,0.));r.xz+=.035*(scratch.xy-vec2(.23,.31));
  float fres=pow(1.-v.y,2.);
  ice=mix(ice,vec3(.38,.47,.74),.7*fres);
  for(int j=0;j<5;j++){
    vec3 l=normalize(vec3(4.,4.7,float(j)*7.-15.)-loc);
    float h=max(dot(r,l),0.);
    ice+=vec3(.58,.34,.12)*(pow(h,32.)*.36+pow(h,360.)*.88);
  }
  ice+=vec3(.19,.28,.35)*pow(max(0.,dot(r,normalize(vec3(-.2,.35,-1.)))),15.);
  float fog=1.-exp(-mist*d*d);
  gl_FragColor=vec4(mix(ice,vec3(.52,.61,.8),fog),1.);
 }`}));
ice.onBeforeRender=()=>{ice.material.uniforms.mist.value=scene.userData.overview?scene.fog.density**2:.00044};
ice.rotation.x=-Math.PI*.5;ice.position.x=G.cx;scene.add(ice);

// One continuous blanket. Small patches share border samples and only dirty patches rebuild.
// A small repeated grain map adds detail to the snow without more terrain vertices.
const grain=renderer.software?null:texture(256,256,(c,w,h)=>{
 const pixels=c.createImageData(w,h);
 for(let j=0;j<w*h;j++){
  const i=j*4,t=rand(),v=Math.round(219+23*rand()+(t>.974?13:0));
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255
 }
 c.putImageData(pixels,0,0)
});
if(grain){grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(6,7)}
const snowMaterial=new T.MeshPhongMaterial({map:grain,vertexColors:true,side:T.DoubleSide,shininess:27,specular:0x273650});
const links=Array.from({length:G.ground},()=>[]),patches=[],dirty=new Set();
for(let j=0;j<G.nz;j+=24)for(let i=0;i<G.nx;i+=15){
 const w=15,h=24,geo=new T.PlaneGeometry(w*G.spacing,h*G.spacing,w,h);
 geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position;
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 geo.setAttribute('color',colors);
 const mesh=new T.Mesh(geo,snowMaterial);
 mesh.position.set(G.cx+G.spacing*(i+(w-G.nx)/2),0,G.spacing*(j+(h-G.nz)/2));
 scene.add(mesh);
 const ids=[];
 const patch=s=>{
  for(let l=0;l<ids.length;l++){
    const id=ids[l],n=G.nodes[id],v=s.clean[id],h=G.height(s,n),left=n.amount-v;
    if(!n.amount){pos.setY(l,G.radius(n.x,n.z)<51.95?G.depth-.065:-.17);colors.setXYZ(l,.46,.59,.79);continue}
    const y=left?h:-.07;
    pos.setY(l,y);
    const a=sin(n.x*.75+n.z*.45)*.035+cos(n.z*.83)*.04+sin(n.x*8+n.z*33)*.018;
    const pool=Math.max(0,1-Math.hypot(n.x-9,n.z-1)/7);
    const shade=(.95+a)*(.68+.32*h/G.depth)*(1-.11*Math.min(1,v/2));
    colors.setXYZ(l,(.65+.54*pool)*shade,(.78+.17*pool)*shade,(.99-.29*pool)*shade)
  }
  pos.needsUpdate=colors.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 };
 for(let z=0;z<=h;z++)for(let x=0;x<=w;x++){
  const id=(z+j)*(G.nx+1)+i+x;ids.push(id);links[id].push(patch)
 }
 patches.push(patch)
}
return function update(s,changes){
 if(!changes){for(const p of patches)p(s);return}
 for(const i of changes)if(i<G.ground)for(const p of links[i])dirty.add(p);
 dirty.forEach(p=>p(s));dirty.clear()
}
}
