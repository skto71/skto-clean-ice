'use strict';
// A single set of meshes for the snow, inventory thumbnails and the inspection turntable.
const keepModels=new Map();
// A bundled data URI keeps canvas reads available even when opened from file://.
const teamPhoto=new Image();
teamPhoto.src=kolomnaPhoto;
function makeKeepsake(i){
 if(keepModels.has(i))return keepModels.get(i).clone();
 const T=THREE,pi=Math.PI,group=new T.Group(),root=new T.Group();root.add(group);
 let parent=group;
 const navy=0x152941,steel=0xc6d6e5,cream=0xffecd0,gold=0xffbd4b,red=0xe03c3a,white=0xf5f8ee,blue=0x2479ae,rose=0xef8199;
 const mat=c=>c.isMaterial?c:new T.MeshPhongMaterial({color:c,side:T.DoubleSide,shininess:27});
 function shape(g,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.userData.mobile=true;parent.add(m);return m
 }
 const box=(c,x,y,z,w,h,d)=>shape(new T.BoxGeometry(),c,x,y,z,w,h,d);
 const oval=(c,x,y,z,w,h,d)=>shape(new T.SphereGeometry(1,20,14),c,x,y,z,w,h,d);
 const barrel=(c,x,y,z,r,h,r2=r)=>shape(new T.CylinderGeometry(r,r2,h,32),c,x,y,z);
 const hoop=(c,x,y,z,r,w)=>shape(new T.TorusGeometry(r,w,8,36),c,x,y,z);
 const cord=(c,r,...verts)=>shape(new T.TubeGeometry(new T.CatmullRomCurve3(verts.map(p=>new T.Vector3(...p))),Math.max(14,verts.length*4),r,7,false),c,0,0,0);
 function ink(w,h,paint){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.textAlign='center';c.textBaseline='middle';
  const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const text=(s,y,size,color='#172847',x=w/2,max=w*.88)=>{
   c.font='700 '+size+'px Oswald, sans-serif';c.fillStyle=color;c.fillText(s,x,y,max)
  };
  const dot=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()};
  paint(c,fill,text,dot);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.3})
 }
 const print=(c,x,y,z,w,h)=>shape(new T.PlaneGeometry(),c,x,y,z,w,h);
 function label(large,small,bg,fg,accent){
  return ink(384,384,(c,f,t,d)=>{
   f(bg,0,0,384,384);f(accent,0,0,384,12);f(accent,0,372,384,12);
   for(let j=0;j<3;j++){c.save();c.translate(154+29*j,46);c.transform(1,0,-.52,1,0,0);f(accent,0,0,22,32);c.restore()}
   t('С К Т О    /    Т У Л А',111,22,fg);t(large,198,85,fg);
   f(accent,57,253,270,5);t(small,307,33,fg)
  })
 }
 if(i<10){
  const col=[blue,0x214ec6,0x146866][i-7];
  box(col,0,0,0,1.43,1.88,.085);box(white,0,.065,.044,1.34,1.61,.012);
  const q=iceCodes[i-7],k=8;
  print(ink(q.length*k,q.length*k,(c,f)=>{
   f('white',0,0,c.canvas.width,c.canvas.height);
   q.forEach((v,y)=>[...v].forEach((a,x)=>{if(+a)f('black',x*k,y*k,k,k)}))
  }),0,.09,.055,1.32,1.32);
  print(ink(380,74,(c,f,t)=>t(['СКТО   /   TG','СКТО   /   ВК','ЗАРЕЧЬЕ'][i-7],35,46,'white')),0,-.829,.054,1.23,.205);
  print(label('СКТО','ТУЛА   •   71','#152444','white','#e94a32'),0,0,-.045,1.355,1.79).rotation.y=pi
 }else if(i===10){
  // A folded page, pencil, kitchen stains and a plate of cutlets.
  box(0xe4c89e,0,-.01,-.037,1.41,1.78,.033).rotation.z=.074;
  box(cream,0,0,0,1.41,1.78,.032);
  print(ink(512,640,(c,f,t,d)=>{
   f('#fff1cf',0,0,512,640);
   for(let y=21;y<640;y+=26)f('#e7cda5',0,y,512,1);
   f('#eda599',37,0,2,640);t('Полинины котлеты',62,52,'#9b3e31');
   d('#77a69c',256,233,128);d('#fcfcdf',256,233,114);
   for(const [x,y,a] of [[207,199,-.5],[298,195,.4],[257,282,.15]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(1,.68);d('#9a4921',0,0,57);d('#d57b30',0,-4,52);
    for(let n=0;n<6;n++)d('#934519',Math.cos(n)*33,Math.sin(n)*23,5);c.restore()
   }
   t('Мясо, лук, хлеб, соль',409,36);t('Слепить и обжарить',464,34);
   t('Е. В. — двойную порцию!',552,34,'#bd4937');f('#cb5038',105,583,313,5)
  }),0,0,.019,1.39,1.76);
  barrel(gold,.64,.04,.055,.048,1.54).rotation.z=-.16;
  barrel(0x513321,.5,-.793,.055,.004,.161,.048).rotation.z=pi-.16;
  barrel(red,.769,.84,.05,.05,.117).rotation.z=-.16
 }else if(i===11){
  cord(red,.024,[-.17,.77,0],[-.44,1.02,-.18],[-.12,1.38,-.16],[.73,1.22,-.15],[1.01,.36,-.18],[.79,-.56,-.1],[.18,.79,0]);
  barrel(navy,0,0,0,.794,.34).rotation.x=pi/2;
  hoop(steel,0,0,.173,.703,.049);
  for(const a of [-1,0,1])barrel(a?red:gold,.55*a,a?.68:.851,0,.124,.173).rotation.z=-a*.64;
  print(ink(464,464,(c,f,t,d)=>{
   d('#18273b',232,232,231);
   for(let k=0;k<60;k++){c.save();c.translate(232,232);c.rotate(k*pi/30);f(k%5?'#bdd6f3':'#ffb32f',-3,-219,6,k%5?11:25);c.restore()}
   t('MicroLazer',128,44,'#e0f0ff');f('#a5d9ba',65,177,334,120);t('00:37.14',235,76,'#102b31');t('ЛУЧШИЙ КРУГ',343,34,'#ffc056')
  }),0,0,.179,1.37,1.37);
  hoop(0x334258,0,0,-.166,.52,.025)
 }else if(i===12){
  barrel(navy,0,-.13,0,.65,1.33);barrel(navy,0,.62,0,.49,.18,.65);
  barrel(red,0,.836,0,.571,.249);barrel(steel,0,.717,0,.583,.04);
  for(let k=0;k<24;k++)barrel(0xb62b30,.571*Math.cos(k*pi/12),.849,.571*Math.sin(k*pi/12),.018,.16);
  shape(new T.CylinderGeometry(.655,.655,1.06,36,1,true,-1.23,2.46),label('ПРОТЕИН','СИЛА   /   900 г','#174267','#faf4cf','#f34329'),0,-.105,0);
  hoop(0x3f5069,0,-.751,0,.62,.045).rotation.x=pi/2
 }else if(i===13||i===15){
  const tea=i===15,col=tea?0x1b7267:0xb55a24;
  box(col,0,0,0,1.25,1.63,.65);
  print(tea?label('ЧАЙ','ВЕЧЕРНИЙ СБОР','#185145','#fff4ba','#ffc764'):label('ГРЕЧКА','МИШИН ЗАПАС','#fbe6ae','#6e2d17','#e95428'),0,.16,.331,1.18,1.21);
  if(tea){
   box(gold,0,.737,0,1.27,.065,.67);
   cord(cream,.011,[.29,.82,0],[.57,.79,.38],[.59,.41,.42],[.73,.21,.42]);
   box(cream,.754,.115,.423,.216,.233,.014).rotation.z=.16;
   for(let a of [-1,1])oval(0x98c65d,.135*a,-.606,.34,.15,.064,.03).rotation.z=.41*a;
   box(0x83a96b,0,-.625,.342,.019,.283,.01)
  }else{
   for(let a of [-1,1])box(0xe4ac52,0,.846*a,0,1.36,.1,.414);
   for(let k=0;k<45;k++)oval(k%3?0xe4a265:0x794025,(k%15-7)*.077,-.69+.08*Math.floor(k/15),.342,.045,.036,.027).rotation.z=k
  }
  for(let a of [-1,1])box(gold,0,.625*a,-.332,1.06,.021,.015)
 }else if(i===14){
  for(const a of [-1,1]){
   const shoe=new T.Group();group.add(shoe);parent=shoe;shoe.position.x=a*.337;shoe.rotation.z=-a*.163;
   oval(0xad5862,0,-.047,-.103,.285,.854,.135);oval(rose,0,-.025,0,.299,.861,.207);
   oval(0xb24e72,0,.154,.105,.225,.549,.11);oval(0x703854,0,.185,.117,.189,.467,.112);
   box(0xffc7cf,0,.29,.238,.57,.078,.026).rotation.z=.99*a;
   box(0xfaa3b0,0,.29,.254,.57,.082,.022).rotation.z=-.99*a;
   for(const d of [-1,1])oval(0xffcbbc,.098*d,-.408,.202,.107,.041,.045).rotation.z=.36*d;
   cord(0xffb5cc,.029,[a*.21,.65,0],[a*.31,1.01,0],[a*.064,1.22,-.08],[-a*.17,.75,-.018])
  }
 }else if(i===16||i===18){
  const check=i===18,w=check?1.95:1.41,h=check?1.12:1.85,d=check?.14:.314,c=check?0x1b6453:0x73335a;
  box(c,0,0,-d/2,w,h,.064);box(cream,.013,0,0,w-.075,h-.113,d);
  box(c,-w/2,0,0,.113,h,d+.062);box(c,0,0,d/2,w,h,.064);
  print(check?ink(640,350,(ctx,f,t)=>{
   f('#f4ebc9',0,0,640,350);f('#c7dacc',0,0,73,350);t('ЧЕКОВАЯ КНИЖКА',49,44,'#215342',350);
   for(let k=0;k<10;k++)f('#679988',81,k*36,3,23);
   t('София   /   № 0001',132,40,'#345241',350);
   f('#285344',113,187,448,3);t('К ОПЛАТЕ     0 ₽  00 КОП.',239,37,'#194d37',350);
   t('СОГЛАСОВАНО',310,24,'#ae452e',429)
  }):label('КРАСНОРЕЧИЕ','КУРС ДЛЯ НАСТИ','#6b2e55','#ffe9b6','#f79962'),.026,0,d/2+.037,w-.168,h-.136);
  for(let y of [-.38,.38])box(gold,-w/2,y,0,.12,.038,d+.07);
  if(!check)box(gold,.43,-.92,0,.171,.293,.026)
 }else if(i===17){
  box(0xb3c3d6,.18,0,0,1.37,1.61,.58);box(white,.18,.02,.28,1.36,1.53,.1);
  print(ink(320,270,(c,f,t)=>{f('#addacb',0,0,320,270);t('120',82,103);t('80',187,90);t('♥  71',245,32,'#ac4349')}),.18,.193,.339,1.085,.879);
  for(let a of [-1,0,1])barrel(a?blue:0x39a399,.19+a*.37,-.493,.35,a?.103:.172,.094).rotation.x=pi/2;
  barrel(0x345278,-1.06,.144,-.061,.429,1.27);barrel(navy,-1.06,.781,-.061,.323,.037);
  barrel(steel,-1.06,.27,-.061,.433,.11);
  cord(navy,.05,[-1.11,-.39,.12],[-.94,-.961,.21],[-.45,-1,.21],[-.51,-.14,0])
 }else if(i===19){
  box(0x962855,0,0,0,1.85,1.31,.27);box(0xf37c9b,0,0,.13,1.7,1.19,.079);
  box(0xffb1b5,0,.026,.188,1.69,.176,.04);
  for(let a of [-1,1]){
   hoop(steel,-.443+a*.114,-.34,.285,.104,.026);
   box(steel,-.43+a*.05,.09,.277,.047,.728,.044).rotation.z=.197*a
  }
  box(gold,-.43,.04,.33,.064,.064,.035);
  oval(0xffd2ce,.016,.068,.252,.098,.459,.058);
  for(let a of [0,1]){
   const x=.333+a*.294;box(a?0xc22148:0x823465,x,-.156,.289,.242,.413,.18);
   barrel(navy,x,.221,.29,.091,.352);box(white,x,-.085,.386,.134,.116,.016)
  }
  for(const d of [-1,1])box(gold,d*.694,.637,.04,.193,.075,.09)
 }else if(i===20){
  cord(0xffbc62,.055,[0,-.73,0],[0,.055,0],[.062,.236,0],[.368,.476,0],[.329,.865,0],[-.101,.996,0],[-.38,.759,0],[-.38,.582,0]);
  barrel(red,-.38,.57,0,.07,.159);barrel(blue,0,-.753,0,.118,.24);box(0x24639a,0,-.856,0,1.11,.131,.316);
  for(let k=-8;k<=8;k++)cord(k%2?0x8ce1d7:0x49bad0,.041,[k*.061,-.89,.097],[k*.062,-.966,.094],[k*.07,-1.034,.138],[k*.074,-1.052+.02*Math.sin(k),.197])
 }else if(i===21){
  oval(0xe5a34d,-.168,0,0,.895,.542,.314);
  for(let a of [-1,1]){
   oval(0xc86a32,.776,a*.158,0,.368,.165,.141).rotation.z=.62*a;
   oval(0xdf7638,-.012,a*.431,0,.325,.182,.108).rotation.z=-a*.094;
   oval(cream,-.678,.097,a*.245,.136,.136,.054);
   oval(navy,-.693,.102,a*.303,.071,.077,.022);oval(white,-.714,.121,a*.322,.022,.022,.011);
   for(let k=0;k<12;k++){
    const x=(k%4)*.173-.268,y=(Math.floor(k/4)-1)*.177;
    const z=.31*Math.sqrt(1-((x+.168)/.895)**2-(y/.542)**2);
    cord(cream,.009,[x-.02,y+.07,z*a],[x+.038,y,z*a],[x-.02,y-.052,z*a])
   }
   oval(0xf4913d,-.225,-.13,a*.304,.256,.106,.064).rotation.z=-.33
  }
  for(let k=-1;k<=1;k+=2)oval(0xd05642,-1.02,-.073+.037*k,0,.08,.037,.094)
 }else if(i===22){
  for(const a of [-1,0,1]){
   const x=a*.588,z=a?0:.15;
   barrel(steel,x,0,z,.301,1.36);barrel(navy,x,0,z,.308,1.208);
   for(let k of [-1,1])hoop(steel,x,k*.686,z,.253,.023).rotation.x=pi/2;
   hoop(navy,x,.70,z,.081,.017).rotation.x=pi/2;
   shape(new T.CylinderGeometry(.312,.312,1.15,24,1,true,-1.24,2.48),ink(220,380,(c,f,t)=>{
    f('#171b3d',0,0,220,380);const color=['#f76560','#8df5be','#ed93e0'][a+1];
    f(color,0,0,220,12);f(color,0,359,220,19);t('ЗАРЯД',61,53,color);
    c.fillStyle=color;c.beginPath();for(const [x,y] of [[93,117],[166,117],[109,191],[176,191],[57,307],[98,227],[38,227]])c.lineTo(x,y);c.fill()
   }),x,0,z)
  }
 }else if(i===23){
  // Printed keepsake with a narrow border and a note on the reverse.
  box(0xe4cda6,0,0,0,1.58,1.14,.026);
  print(ink(1580,1140,(c,f,t)=>{
   f('#fff9ec',0,0,1580,1140);
   c.drawImage(teamPhoto,40,37,1500,1000);
   c.font='italic 700 52px Manrope, sans-serif';c.fillStyle='#243b5a';
   c.fillText('Коломна',790,1086);
   c.fillStyle='#cb433e';c.font='54px sans-serif';c.fillText('♥',954,1086)
  }),0,0,.014,1.58,1.14);
  print(ink(948,684,(c,f,t)=>{
   f('#fff4d9',0,0,948,684);
   f('#e6d5bd',36,46,876,4);f('#e6d5bd',36,631,876,4);
   c.translate(474,341);c.rotate(-.048);
   c.fillStyle='#245280';c.font='italic 700 48px Manrope, sans-serif';
   c.fillText('Смотрителю нашего катка',0,-105,820);
   c.fillText('С теплом из Коломны!',0,-31,815);
   c.font='italic 700 36px Manrope, sans-serif';c.fillStyle='#a43834';
   c.fillText('Саша, Алиса, Мей Мей и MicroLazer',0,109,811)
  }),0,0,-.014,1.58,1.14).rotation.y=pi
 }
 const bounds=new T.Box3().setFromObject(group),size=bounds.getSize(new T.Vector3());
 group.position.copy(bounds.getCenter(new T.Vector3())).negate();
 const span=Math.max(size.x,size.y,size.z);root.scale.setScalar(1/span);root.userData.height=size.y/span;
 keepModels.set(i,root);return root.clone()
}

// The visible mesh follows the surface even if a helper clears the rest of the snow.
function lostObjects({T,G,scene,camera},season){
 const shown=[];
 const glint=new T.MeshBasicMaterial({color:0xffd760});
 function make(i){
  const group=new T.Group(),model=makeKeepsake(i+7),spark=new T.Group();
  const ray=new T.OctahedronGeometry(1);
  for(const a of [0,Math.PI/2]){
   const m=new T.Mesh(ray,glint);m.scale.set(.025,.098,.025);m.rotation.z=a;
   m.userData.mobile=true;spark.add(m)
  }
  group.add(model,spark);scene.add(group);
  return {group,model,spark,scale:model.scale.x}
 }
 return (s,map,t,mode)=>{
  for(let k=0;k<map.buried.length;k++){
   const n=map.buried[k],dx=camera.position.x-n.x,dz=camera.position.z-n.z;
   if(mode!=='game'||s.journal.buried&1<<k||dx*dx+dz*dz>400||!season.exposed(s,n,k)){
    if(shown[k])shown[k].group.visible=false;
    continue
   }
   const {group,model,spark,scale}=shown[k]||(shown[k]=make(k));
   const width=n.id>=G.ground?.43:.62;
   group.visible=true;group.position.set(n.x,G.height(s,n)+.05,n.z);
   group.rotation.y=Math.atan2(dx,dz);model.scale.setScalar(scale*width);
   model.position.y=model.userData.height*width*.5;
   model.rotation.x=k<3?-.34:-.08;
   spark.position.y=model.position.y*2+.17+.03*Math.sin(t*2.7+k);
   spark.rotation.y=t*1.7;spark.scale.setScalar(.85+.25*Math.sin(t*3))
  }
 }
}

// Draw on demand. No additional WebGL context is needed while the arena is paused.
function turntable(i,thumb=false){
 const canvas=document.createElement('canvas'),r=softwareArena(canvas);
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,thumb?1.13:1.55,.05,12);
 const model=makeKeepsake(i);scene.add(model);scene.userData.preview=true;
 const photo=i===23;
 camera.position.z=thumb?2.16:2.1;
 r.setSize(thumb?136:photo?930:620,thumb?120:photo?600:400);
 const initialX=photo?0:.14,initialY=photo?0:-.23;
 let x=initialX,y=initialY;
 const draw=()=>{
  if(photo)camera.position.z=thumb?1.56:1.215+.52*Math.abs(Math.sin(x))+.38*Math.abs(Math.sin(y));
  model.rotation.set(x,y,0,'XYZ');r.clear();r.render(scene,camera)
 };
 draw();
 if(thumb)return canvas;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Вращай находку пальцем или стрелками. Двойное нажатие вернёт исходный вид.');
 let finger=null,mx,my,queued=false;
 const update=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}};
 canvas.onpointerdown=e=>{
  if(finger!==null)return;
  finger=e.pointerId;canvas.setPointerCapture(finger);mx=e.clientX;my=e.clientY;e.preventDefault()
 };
 canvas.onpointermove=e=>{
  if(finger!==e.pointerId)return;
  const scale=Math.PI/Math.max(100,canvas.clientHeight);
  y+=(e.clientX-mx)*scale;x+=(e.clientY-my)*scale;
  mx=e.clientX;my=e.clientY;update()
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(finger===e.pointerId)finger=null};
 canvas.ondblclick=()=>{x=initialX;y=initialY;update()};
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;e.preventDefault();
  x+=(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.20;
  y+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.20;update()
 };
 return canvas
}
