// Interior set. The phone has a front LCD, opaque shell, and a separate camera on its back.
function makeLodge(v,hero){
 const {T,texture,unitBox,disc}=v,pi=Math.PI,room=new T.Scene(),lap=createLapGuest();
 room.background=new T.Color(0x291e34);room.userData.indoor=true;
 const {sin,cos}=Math,mat=new Map();
 function group(p=room){const g=new T.Group();p.add(g);return g}
 function mesh(p,g,c,x,y,z,w,h,d){
  if(typeof c==='number'){
   if(!mat.has(c))mat.set(c,new T.MeshPhongMaterial({color:c,shininess:9}));
   c=mat.get(c)
  }
  const m=new T.Mesh(g,c);m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 const wood=0x9d5434,rail=0x532e2b,cocoa=0x412634,wall=0xd89868,night=0x22334b,gold=0xf29637;
 const b=(...a)=>mesh(room,unitBox,...a),puff=(...a)=>mesh(room,disc,...a),flat=c=>new T.MeshBasicMaterial({color:c});
 function picture(p,map,x,y,z,w,h,ang=0){
  const m=mesh(p,v.sheet,new T.MeshBasicMaterial({map}),x,y,z,w,h,1);m.rotation.y=ang;return m
 }
 const sky=new T.HemisphereLight(0xffe6cc,0xa39cb3,1.38);room.add(sky);
 const lamp=new T.PointLight(0xffac54,12,5,1.8);lamp.position.set(-1.3,1.9,-.35);room.add(lamp);
 const fill=new T.DirectionalLight(0xffedd7,1.64);fill.position.set(1,4,4);room.add(fill);
 const hallLight=new T.PointLight(0xade8ff,12,6);hallLight.position.set(1,2.4,-2.62);room.add(hallLight);
 // Timber floor, green lower panels, inset entrance and hall.
 for(let i=0;i<32;i++)b([0x945d3d,0x885538,0x814c38][i%3],.1,-.078,3.8-.256*i,13,.15,.25);
 b(wall,-1.34,1.73,-2.16,3.92,3.5,.15);b(wall,3.35,1.73,-2.16,1.34,3.5,.15);
 b(wood,1.65,2.98,-2.16,2.12,.93,.16);b(0x356367,.2,1.68,-4.23,16,3.48,.13);
 b(0xa6c9bf,0,1.98,-4.1,16,1.74,.13);
 b(night,0,1.12,-4.03,16,.061,.14);
 for(let i=-3;i<5;i++){
  const x=i*1.82;
  b(0x194358,x,1.04,-4.012,.92,2.08,.12);b(0x63a2ac,x,1.57,-3.94,.63,.57,.047);
  b(flat(0xffebad),x,2.37,-3.95,.59,.109,.14);b(gold,x+.27,.96,-3.919,.108,.041,.07)
 }
 for(const x of [.61,2.68])b(rail,x,1.26,-2.075,.15,2.58,.26);
 b(rail,1.65,2.53,-2.075,2.19,.18,.26);
 for(let i=0;i<19;i++)b(i%2?0x376066:0x385b61,.425-.213*i,.51,-2.037,.203,1.04,.09);
 b(rail,-1.33,1.03,-1.98,3.85,.108,.13);b(wall,3.86,1.7,.67,.12,3.5,5.63);
 b(0xd5996f,-3.19,1.7,.6,.11,3.52,5.68);b(0xc1896c,.15,1.72,3.51,7.53,3.51,.12);
 b(0x504048,0,3.39,0,14,.14,9);
 const pane=texture(440,292,()=>{});picture(room,pane,-1.46,2.105,-2.02,2.04,1.37);
 for(const x of [-2.49,-1.46,-.43])b(rail,x,2.1,-1.98,.071,1.51,.12);
 for(const y of [1.38,2.83])b(rail,-1.46,y,-1.98,2.23,.09,.15);
 b(wood,-1.46,1.36,-1.91,2.36,.096,.34);
 for(let i=-12;i<=12;i++){
  const x=i*.102,y=2.91-.28*cos(i*.128);
  if(i<12)b(rail,-1.46+x,y,-1.85,.12,.021,.022).rotation.z=.34*sin(.128*i);
  if(!(i%2))puff(flat(i%4?0xffba57:0xffe199),-1.46+x,y-.052,-1.85,.042,.058,.042)
 }
 // Reading lamp, rug, padded chair, low table, enamel cup.
 b(rail,-1.08,.67,-.34,.04,1.41,.04);b(cocoa,-1.08,.04,-.34,.49,.068,.49);
 mesh(room,new T.CylinderGeometry(.185,.333,.39,18),flat(0xffcc79),-1.08,1.59,-.34,1,1,1);
 for(let i=0;i<6;i++)b([0x6f252e,0xc28357,0x215060][i%3],-.04,.006+i*.003,.44,2.95-i*.12,.008,2.82-i*.12);
 const leather=0x80362c;
 b(rail,0,.24,-.05,1.1,.38,.99);b(leather,0,.76,-.424,1.14,1.19,.236).rotation.x=-.14;
 puff(0xb24e32,0,.45,-.03,.633,.175,.587);
 for(const a of [-1,1]){
  b(leather,a*.528,.523,-.02,.216,.6,1.013);
  puff(0xa8432c,a*.538,.823,-.013,.152,.093,.611);
  puff(leather,a*.536,.65,.467,.15,.251,.077);
  for(const d of [-1,1])b(rail,.752*a,.233,1.067+.238*d,.085,.45,.089)
 }
 b(rail,0,.43,1.058,1.85,.103,.75);b(wood,0,.486,1.056,1.88,.038,.752);
 mesh(room,new T.CylinderGeometry(.089,.077,.164,14),0xebe4c2,-.641,.591,1.067,1,1,1);
 puff(0x673826,-.641,.674,1.067,.079,.004,.079);
 mesh(room,new T.TorusGeometry(.051,.012,6,14),0xe8cda3,-.549,.6,1.066,1,1,1);
 // Television opposite the armchair, warm news ticker.
 const tv=group();tv.position.set(-2.39,1.326,.31);tv.rotation.y=1.32;
 const tvScreen=texture(512,288,()=>{});picture(tv,tvScreen,0,0,.088,1.39,.79);
 mesh(tv,unitBox,night,0,0,0,1.52,.94,.158);
 b(rail,-2.461,.37,.31,.53,.74,1.86);
 for(let k=0;k<8;k++)b([night,wood,0x295a65,gold][k%4],-2.153,.29,.734-k*.182,.166,.49,.156);
 b(wood,-2.42,.78,.31,.773,.084,1.93);
 // Bunk with a folded checked blanket and cushion.
 b(rail,2.58,.235,1.243,1.57,.412,2.91);
 b(0xe4c6a0,2.58,.467,1.244,1.55,.238,2.88);
 b(0x3c7883,2.58,.593,.855,1.59,.08,2.12);
 for(let j=0;j<10;j++)b(j%3?0x6fa5a3:0xf0b77e,2.58,.637,-.101+j*.2,1.6,.01,.057);
 puff(0xffe5bf,2.58,.67,2.11,.652,.196,.396);
 b(wood,2.58,.62,2.661,1.67,1.21,.096);
 for(let i=0;i<8;i++)b(0xb76a4b,1.92+i*.189,.777,2.594,.147,.792,.077);
 // Contact shade on the blanket as the caretaker settles.
 const shade=mesh(room,disc,0x345260,2.58,.65,1.015,.423,.014,1.015);
 shade.userData.mobile=true;
 const print=texture(640,384,(c,w,h)=>{
  c.fillStyle='#192e49';c.fillRect(0,0,w,h);c.fillStyle='#ff754b';
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(315,244,232+i*17,64+i*16,-.21,0,pi*2);c.strokeStyle='#ffdfb2';c.lineWidth=7;c.stroke()}
  c.font='italic 700 75px Oswald';c.fillText('ТУЛА  /  71',47,100)
 });
 picture(room,print,3.78,1.845,1.233,1.89,1.182,-pi/2);
 // A private instance of 1.8.1. Taps call the original economy and drive the original rig.
 const phone=group(),screen=texture(300,552,()=>{}),glass=picture(phone,screen,0,0,-.013,.143,.264,pi);
 mesh(phone,unitBox,0x111728,0,0,0,.16,.286,.025);
 mesh(phone,unitBox,0x475779,.046,.109,.014,.042,.043,.012);
 phone.traverse(m=>m.userData.mobile=true);
 const guest=lap.actor(3),micro=lap.F.rig(guest,true);
 const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const bg=cv(300,438),body=cv(258,408),driver=lap.F.softDriver(body);
 lap.studio.paint(bg.getContext('2d'),300,438);
 const team=[0,1,2,3].map(i=>guestWalker(T,lap,i));team.forEach(g=>room.add(g.root));
 let game,clicks,last,day;
 const finger=mesh(room,disc,0xf1ad62,.165,1.044,.48,.024,.044,.024);
 finger.userData.mobile=true;finger.rotation.z=-.49;
 function setup(morning){
  if(day===morning)return;
  day=morning;
  const c=pane.image.getContext('2d'),g=c.createLinearGradient(0,0,0,290);
  g.addColorStop(0,day?'#756394':'#0a1e45');g.addColorStop(1,day?'#ffd391':'#4274b5');
  c.fillStyle=g;c.fillRect(0,0,440,292);
  for(let i=0;i<12;i++){
   const x=i*39,y=130+62*sin(36*i);
   c.fillStyle='#203452';c.fillRect(x,y,36,202);c.fillStyle='#ffd598';
   for(let j=0;j<9;j++)if(sin(i+j)>.12)c.fillRect(x+6+13*(j%2),y+j*17+10,7,9)
  }
  c.fillStyle='#fff';for(let i=0;i<74;i++)c.fillRect(i*73%440,i*43%292,3,3);
  pane.needsUpdate=true;
  const d=tvScreen.image.getContext('2d');d.fillStyle='#1b3c70';d.fillRect(0,0,512,288);
  d.fillStyle='#de4438';d.fillRect(0,0,512,59);d.fillStyle='#fff';d.font='700 36px Oswald';d.fillText('ТУЛА   /   ПОГОДА',22,43);
  d.font='700 72px Oswald';d.fillText(day?'−12°':'−8°',270,183);
  d.font='700 26px Manrope';d.fillText(day?'СНЕГОПАД К ОБЕДУ':'ШТОРМОВОЕ ПРЕДУПРЕЖДЕНИЕ',20,266);
  d.strokeStyle='#c2edff';d.lineWidth=9;
  for(let i=0;i<6;i++){d.save();d.translate(124,149);d.rotate(i*pi/3);d.beginPath();d.moveTo(0,0);d.lineTo(0,70);d.moveTo(-22,30);d.lineTo(0,49);d.lineTo(22,30);d.stroke();d.restore()}
  tvScreen.needsUpdate=true;fill.color.setHex(day?0xffc399:0xffede0);
  sky.intensity=day?1.88:1.32
 }
 function play(t){
  if(!game||t<last){game=lap.E.newState();game.skater=guest;clicks=0;last=-5}
  const target=Math.max(0,Math.min(16,Math.floor((t-7.37)/.55)+1));
  while(clicks<target){lap.E.click(game,'tula');clicks++}
  const phase=((t-7.37)/.55+12)%1;
  if(t-last>.083){
   last=t;const c=screen.image.getContext('2d');
   lap.F.animate(micro,t,.085+.15*sin(t*2),'adjust',.5+.45*sin(t*1.8));driver.draw(micro,.207,2.12);
   c.fillStyle='#0c1527';c.fillRect(0,0,300,552);c.drawImage(bg,0,48);c.drawImage(body,21,68);
   c.textAlign='center';c.fillStyle='white';c.font='bold 25px Manrope';c.fillText('MicroLazer',90,34);
   c.fillStyle='#ffdc70';c.font='bold 30px Manrope';c.fillText(game.bal.fmt()+' ОЛ',229,34);
   c.fillStyle=phase<.26?'#ffa43b':'#f54437';c.fillRect(12,489,276,51);
   c.fillStyle='white';c.font='bold 28px Manrope';c.fillText('Оттолкнуться',150,524);
   if(phase<.66&&clicks){c.fillStyle='#ffe4a0';c.font='bold 34px Manrope';c.fillText('+1',237,432-100*phase)}
   screen.needsUpdate=true
  }
  return target&&target<16?Math.max(0,cos(phase*pi*2))**3:0
 }
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},m=(a,b,u)=>a+(b-a)*u;
 function stage(t,final,look){
  setup(final);if(hero.root.parent!==room)room.add(hero.root);phone.visible=true;shade.visible=final&&t>4.65;
  const root=hero.root;
  root.rotation.set(0,0,0);
  team.forEach(g=>g.root.visible=!final&&t>=16.85&&t<25.1);
  if(!final){
   const down=ease((t-24.7)/1.27),place=ease((t-25.65)/1.55),turn=ease((t-17.4)/2.86);
   const tap=t<17?play(t):0;
   finger.visible=t<17;finger.position.set(.213-.021*tap,1.04,.472+.049*tap);
   root.position.set(0,.622,0);
   hero.pose(t,{seat:1,feet:1-down,lean:-.096+.28*place-.19*ease((t-27.2)/1.24),
    turn:-.06+1.18*turn,nod:.345-.427*turn,talk:+(t>27&&t<29.4),
    armsTo:[[m(.025,-.391,down),m(.477,.075,down),m(.596,.335,down)],[m(.307,.414,place),m(.368,-.032,place),m(.575,.785,place)]]});
   phone.position.set(m(.159,.41,place),m(1.134,.526,place)+.11*sin(pi*place),m(.602,.975,place));
   phone.rotation.x=m(.49,-pi/2,place);
   if(t<17)hero.body.rotation.y=.083;
   else hero.body.rotation.y=.47*turn;
   const shift=t-17;
   team.forEach(({root,update},i)=>{
    if(!root.visible)return;
    const ml=i===3,x=ml?-1.49+Math.min(shift,3.04)*1.44-1.26*ease((shift-3.04)/1.23):1.47-.95*i+shift*1.46;
    root.position.set(x,0,ml?-3.15+1.045*ease((shift-3.2)/1.38):-3.37+(i%2)*.31);
    update(t,ml?pi/2-1.9*ease((shift-2.88)/.78)-.22*ease((shift-3.81)/.7):pi/2,
     ml?1-ease((shift-3.6)/.83):1,shift*8+i,ml?Math.min(1,Math.max(0,(shift-4.1)/2)):0)
   });
   if(t<11.95){
    const u=ease((t-6)/5.95),a=m(1.12,-.264,u);
    look(m(2.56,.84,u)*cos(a)-.12,1.51+.19*u,m(2.64,1.23,u)*sin(a),-.59+.53*u,1.13,.05,47)
   }else if(t<17){
    const u=ease((t-11.95)/1.43);
    look(m(.646,.222,u),m(1.65,1.399,u),m(-.32,.293,u),.159,1.134,.602,m(40,45,u))
   }else if(t<25.06){
    const u=ease((t-19.17)/3.35);
    look(1.37,1.26,1.04-.64*u,1.62,1.14+.085*u,-2.43,40-8*u)
   }else{
    const u=ease((t-25)/4.94);
    look(1.89-.56*u,1.21+.23*u,2.24-.6*u,.101,1.004+.17*u,.18,43)
   }
  }else{
   finger.visible=false;hero.body.rotation.y=0;
   const enter=ease(t/3.96),fall=ease((t-4.09)/1.29),sleep=ease((t-5.3)/1.12);
   shade.scale.x=.424*fall;shade.scale.z=.974*fall;phone.position.set(.41,.526,.975);phone.rotation.x=-pi/2;
   root.position.set(1.6+.95*enter,.87+.025*fall+.136*sin(fall*pi)-.048*sleep,-2.93+2.55*enter+1.456*fall);
   root.rotation.set(1.464*fall,.34*(1-enter),-.066*sleep);
   hero.pose(t,{walk:sin(enter*pi)**.48,step:enter*13,lean:.118*(1-fall),nod:.18-.19*fall,turn:-1.35*sleep,sleep,
    armsTo:fall>0?[[-.52,.34*fall,.14],[.48,.53*fall,.17]]:null});
   if(t<4)look(1.17,1.43,2.36,1.78+.49*enter,1.02,-1.63+.94*enter,49);
   else if(t<8)look(.39,1.72,1.26,2.52,.95,.47+.51*fall,49);
   else if(t<13.28)look(-.16,1.31,1.22,-2.39,1.35,.31,38);
   else look(1.22,1.2+.22*ease((t-13.28)/4),2.33,2.53,.975,1.68,38)
  }
  return room
 }
 return {stage,room,photo:lap.studio.photo}
}
