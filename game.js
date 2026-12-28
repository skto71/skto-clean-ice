(async function(){
'use strict';
const by=id=>document.getElementById(id);
const world=by('world'),start=by('start'),action=by('action'),stick=by('stick'),guide=by('guide');
const G=IceSim,R=G.robots,V=G.vehicle,saveKey='skto.clean-ice.bowl.v6',oldKey='skto.clean-ice.bowl.v5';
let state,storable=true,muted=true;
try{
 state=G.restore(localStorage.getItem(saveKey));
 if(!state){
  state=G.restore(localStorage.getItem(oldKey))||G.restore(localStorage.getItem('skto.clean-ice.bowl.v4'))||G.restore(localStorage.getItem('skto.clean-ice.bowl.v3'))||G.restore(localStorage.getItem('skto.clean-ice.bowl.v2'));
  if(state)localStorage.setItem(saveKey,G.serialize(state))
 }
 muted=(localStorage.getItem(saveKey+'.sound')??localStorage.getItem(oldKey+'.sound')??localStorage.getItem('skto.clean-ice.bowl.v4.sound')??localStorage.getItem('skto.clean-ice.bowl.v3.sound')??localStorage.getItem('skto.clean-ice.bowl.v2.sound'))!=='1'
}catch{storable=false}
const restored=!!state;state=state||G.start();
const Season=makeSeason(G),profileKey='skto.clean-ice.story.1';
let map=Season.layout(state),profile={walls:0,buried:0,watched:false},menuTime=1.2,filmTime=0;
try{Object.assign(profile,JSON.parse(localStorage.getItem(profileKey)))}catch{}
function saveProfile(){
 try{localStorage.setItem(profileKey,JSON.stringify(profile))}catch{storable=false}
}
if(restored){
 profile.walls|=state.journal.walls;profile.buried|=state.journal.buried;
 if(state.paid===G.total&&!profile.plus)profile.plus=Season.snapshot(state);
 saveProfile()
}
const initialText=by('story').innerHTML;
let mode='menu',active=false,dirty=true,needsSave=restored,nextSave=0,limit=0,elapsed=0;
let messageTime=0,nextBrush=0,lastFoot=0,lastScoop=0,lastHud='',lastTime=0,lastHint=0;
let vx=0,vy=0,rx=0,ry=0,look,visited=restored;
const cameraStick=by('cameraStick'),pointers=new Map(), portrait=matchMedia('(orientation:portrait)');
let thawing=false,previousMenu='menu';
const controls=createControls(()=>{previousMenu=mode;setMode('layout')},()=>setMode(previousMenu));
let changes=new Set(),goal=null,atGarage=G.open(state,G.garage),atLower=G.open(state,G.lower),cutWait=0,tab=0,nearest,searchTime=0;
function pct(s){
 const done=G.done(s);
 if(!done||done===G.total)return done?'100%':'0%';
 const digits=done<G.total*.001?4:2,k=10**digits;
 return (Math.floor(done*100*k/G.total)/k).toFixed(digits).replace('.',',')+'%'
}
window.addEventListener('arenaresize',orientation);
function orientation(){
 clearInput();save();if(portrait.matches){active=false;audio.enable(false)}
 else if(mode!=='pause'&&!portrait.matches)audio.enable(!muted)
}
window.addEventListener('resize',orientation);
portrait.addEventListener?.('change',orientation);
window.addEventListener('orientationchange',orientation);
document.addEventListener('touchmove',e=>{if(!e.target.closest('#list, #controls input, .panel, .pages, .shelf, #detail')&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});

const keys=new Set(),audio=createAudio(),touch=matchMedia('(pointer:coarse)').matches;
const hint=touch?'Слева ходьба, справа обзор. Нажми «Убирать» один раз.':'WASD — идти, тяни мышью — обзор, пробел — уборка';
const manual=touch?'Левый стик — движение. Правый стик — обзор. Нажми «Убирать» один раз и иди вдоль снега.':'WASD или стрелки — идти. Удерживай кнопку мыши и тяни для обзора. Пробел — включить уборку. E — осмотреть стойку или выгрузить, F — мастерская, T — трактор, Q — искатель, E — подобрать вещь.';
function save(){
 if(!storable||!needsSave)return;
 try{localStorage.setItem(saveKey,G.serialize(state));needsSave=false}
 catch{storable=false;toast('Браузер заблокировал сохранение',4)}
}
function sound(on){
 muted=!audio.enable(on);
 by('soundBtn').firstChild.firstChild.setAttribute('href',muted?'#mute':'#sound');
 by('soundBtn').setAttribute('aria-label',muted?'Включить звук':'Выключить звук');
 try{localStorage.setItem(saveKey+'.sound',muted?'0':'1')}catch{}
}
function toast(text,secs=2.3){
 by('toast').textContent=text;messageTime=elapsed+secs;
 if(text)by('help').textContent=''
}
function clearInput(){
 thawing=false;keys.clear();vx=vy=rx=ry=0;look=null;pointers.clear();stick.firstChild.style.transform=cameraStick.firstChild.style.transform='';
}
function setMode(m){
 if(m!=='game')audio.stopPulse();
 mode=m;document.body.dataset.mode=m;clearInput();active=false;lastHud='';
 by('status').textContent=storable?'Прогресс сохраняется в этом браузере.':'Сохранения в браузере заблокированы.';
 by('manual').textContent=manual+' Относи снег к оранжевому приёмнику.';
 start.lastChild.textContent=visited?(state.journal.scene==='complete'?'Осмотреть арену':state.journal.scene==='outro'?'Досмотреть финал':state.journal.scene==='intro'?'Продолжить вступление':'Продолжить'):'Новая игра';
 if(m!=='game')save();
 if(m==='menu'){
  by('fresh').hidden=!visited;by('plus').hidden=!profile.plus;
  if(visited)by('story').textContent=(state.journal.plus?'Новая игра +':'Вечерняя смена в «Заречье»')+' · '+pct(state)+' арены расчищено';
  else by('story').innerHTML=initialText
 }
 if(m==='menu'&&!muted)audio.enable(true);if(m==='menu'){by('found').hidden=true;findTime=0;notices.length=0}
 if(m==='pause'||m==='closed')audio.enable(false);
 if(m==='game'){visited=true;audio.enable(!muted);if(state.paid===G.total)toast('Стадион готов. Открой паузу, чтобы вернуться в меню.')}
}
function startFilm(which){
 if(state.journal.scene!==which)return;
 filmTime=state.journal.at||0;
 by('skip').hidden=which==='intro'&&!profile.watched;
 paintCue(by,null);audio.enable(!muted);setMode(which);
 lastTime=performance.now()
}
function finishFilm(){
 const intro=mode==='intro';
 if(intro)profile.watched=true;
 state.journal.scene=intro?'play':'complete';state.journal.at=0;needsSave=true;save();
 saveProfile();paintCue(by,null);by('dawn').style.opacity='0';dirty=true;
 if(intro){
  by('fade').style.opacity='0';setMode('game');lastHint=elapsed+10;lastScoop=elapsed;
  toast(storable?(state.journal.plus?'Опять намело. Хорошо хоть технику далеко не убрал!':G.lines[0]):'Сохранения отключены в этом браузере',4.3)
 }else{menuTime=0;setMode('menu')}
}
function completeRun(){
 if(!Season.finish(state))return;
 profile.plus=Season.snapshot(state);saveProfile();needsSave=true;startFilm('outro')
}
function newRun(plus){
 if(portrait.matches)return;
 if(touch)IceScreen.begin();
 let fresh;
 try{fresh=Season.start(plus?profile.plus:null)}catch{fresh=null}
 if(!fresh){setMode('menu');by('story').textContent='Не удалось перенести улучшения. Прошлая игра сохранена.';return}
 state=fresh;visited=true;map=Season.layout(state);
 cutWait=limit=searchTime=0;nearest=goal=null;atGarage=G.open(state,G.garage);atLower=false;
 changes.clear();findTime=0;by('found').hidden=true;needsSave=dirty=true;toast('');startFilm('intro')
}
function confirmNew(plus){
 by('restartTitle').textContent=plus?'Новая игра +':'Новая игра';
 by('restartInfo').textContent='Текущая смена будет заменена. '+(plus?'Инструменты, трактор, помощники и улучшения перенесутся из пройденной игры. Монеты обнулятся.':'Начнёшь с варежек и пустого ведра.')+' Находки сохранятся, тайники сменят места.';
 by('confirmRun').onclick=()=>newRun(plus);
 setMode('confirm')
}
function begin(){
 if(portrait.matches)return;
 if(!visited){newRun(false);return}
 if(touch)IceScreen.begin();
 const part=state.journal.scene;
 if(part==='intro'||part==='outro'){startFilm(part);return}
 setMode('game');lastHint=elapsed+10;
 if(!storable)toast('Сохранения отключены в этом браузере',3);
 if(!muted)audio.tone(440,.62)
}
function robotFinish(msg){
 goal=null;thawing=active=false;lastHint=0;lastHud='';
 if(R.held(state))state.journal.scanning=false;
 if(R.held(state))state.pitch=Math.min(-.5,state.pitch);
 needsSave=true;save();setMode('game');toast(msg,4.2)
}
function handleRobot(){
 if(mode!=='game')return;
 if(R.held(state)){R.pack(state);robotFinish('Робот в инвентаре. Открой «Помощники», чтобы достать.')}
 else if(R.pickup(state))robotFinish('Нашёлся, путешественник! Куда поедем дальше?')
}
by('robotAction').onclick=handleRobot;
function locateTractor(){
 if(!V.owned(state))return;
 if(state.tractor.driving){useVehicle();return}
 if(R.pack(state)){needsSave=true;save()}
 goal=state.tractor;setMode('game');toast('Иди к метке и нажми «Сесть в трактор».',3)
}
function useVehicle(){
 if(mode!=='game'&&mode!=='shop')return;
 const leaving=state.tractor.driving;
 if(!(leaving?V.exit(state):V.enter(state))){
  if(leaving)toast('Для выхода нужно больше места. Отъедь от стены.');
  return
 }
 state.journal.scanning=false;goal=null;nearest=null;cutWait=limit=0;lastScoop=elapsed;
 setMode('game');needsSave=true;save();
 toast(leaving?'Трактор останется здесь. Найти его можно в мастерской.':
  touch?'Левый стик — газ и поворот. Правый — обзор.':'W/S — ход, A/D — поворот. Пробел — уборка, T — выйти.',3.6)
}
by('vehicleAction').onclick=useVehicle;
function toggle(){
 if(mode!=='game')return;
 lastHint=0;thawing=false;
 if(takeFind())return;
 if(Season.inHand(state)){changeScanner();return}
 if(state.paid===G.total){setMode('end');return}
 if(R.held(state)){
  const p=R.placement(state);
  if(!p.ok){toast(p.reason,1.7);return}
  if(R.put(state)){
   const sec=G.sectors[p.sec].name;
   audio.tone(733,.56);robotFinish('Сектор '+sec+' · робот убирает сам. Подойди, чтобы поднять.')
  }
  return
 }
 if(!G.melts(state)&&G.load(state)>=G.capacity(state)||G.done(state)===G.total){
   if(G.zone(state)&&G.load(state))drop();else if(G.load(state)){goal=G.target(state);toast('Следуй к золотому указателю')}else if(state.tractor.driving&&state.carry)toast('Выйди из трактора и сдай личный запас снега.');
   else if(state.tractor.load)locateTractor();else toast('Дождись доставок дронов');
   return
 }
 active=!active;lastScoop=elapsed;lastHud=''
}
function drop(){
 if(mode!=='game')return;
 const inc=G.unload(state);if(!inc)return;
 active=false;audio.rustle(.62,.54,.32);audio.tone(659,.84,.088,.18);audio.tone(880,.81,.062,.28);
 needsSave=true;save();if(goal===G.home||goal===G.lower||goal===V.depot)goal=null;
 if(state.paid===G.total){
   [440,554,659,880].forEach((n,i)=>audio.tone(n,2,.075,.36+i*.16));completeRun()
 }else toast('Снег принят   +'+inc+' '+(inc%100>=11&&inc%100<=14?'монет':inc%10===1?'монета':inc%10>=2&&inc%10<=4?'монеты':'монет'),1.9)
}
by('soundBtn').onclick=()=>sound(muted);
by('pauseBtn').onclick=()=>setMode('pause');by('resume').onclick=()=>setMode('game');
by('back').onclick=()=>{setMode('menu');audio.enable(!muted)};
by('drop').onclick=drop;
by('thaw').onclick=()=>{
 if(mode!=='game'||Season.inHand(state)||!G.canThaw(state))return;
 active=false;thawing=!thawing;
 if(thawing){
  state.yaw=Math.atan2(V.bay.front-.16-state.x,state.z-G.garage.z);
  state.pitch=Math.atan2(1.44-G.elevation(state,state.x,state.z)-1.62,Math.hypot(V.bay.front-.16-state.x,state.z-G.garage.z))
 }
};
by('again').onclick=by('cancelRun').onclick=()=>setMode('menu');
by('fresh').onclick=()=>confirmNew(false);
by('plus').onclick=()=>confirmNew(true);
by('skip').onclick=()=>{if(mode==='outro'||mode==='intro'&&profile.watched)finishFilm()};
by('exit').onclick=()=>{
 setMode('closed');
 if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
 if(window.opener)window.close()
};
by('returnMenu').onclick=()=>{setMode('menu');audio.enable(!muted)};
let beforeAlbum;
by('myAlbum').onclick=by('pauseAlbum').onclick=()=>{
 beforeAlbum=mode;setMode('album');renderAlbum(by,Season,state.journal,profile)
};
by('closeAlbum').onclick=()=>setMode(beforeAlbum);
by('view').onclick=()=>setMode('game');
action.onclick=toggle;
start.onclick=begin;
window.addEventListener('keydown',e=>{
 if(portrait.matches||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){if(mode==='album'){const zoom=by('detail').querySelector('.large');if(zoom)zoom.click();else setMode(beforeAlbum);return}if(mode==='confirm'){setMode('menu');return}if(mode==='layout'){controls.exit();return}if(mode==='shop')closeShop();else if(mode==='pause')setMode('game');else if(mode==='game')setMode('pause');return}
 if(mode==='shop'&&(tab===0||tab===2)&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();const dir=e.code==='ArrowRight'?1:-1;
  if(tab===2)helperShop.turn(state,dir);else turnSlot(dir);return
 }
 if(mode!=='game')return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.code==='KeyQ'){changeScanner();return}
 if(e.code==='KeyT'){useVehicle();return}
 if(e.code==='Space')toggle();if(e.code==='KeyE'){if(takeFind())return;if(R.held(state)||R.nearby(state))handleRobot();else if(G.facingRack(state))openRack();else if(V.close(state))useVehicle();else drop()}if(e.code==='KeyF')openShop();keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function bindStick(el,camera){
 function position(e){
  if(e.cancelable)e.preventDefault();
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  const d=Math.hypot(x,y),amount=G.clamp((d-.04)/.28,0,1)**(camera?1:100/controls.prefs.moveSense),ax=d?x/d*amount:0,ay=d?y/d*amount:0;
  if(camera){rx=ax*Math.abs(ax);ry=ay*Math.abs(ay)}else{vx=ax;vy=-ay}
  el.firstChild.style.transform='translate('+ax*64+'%,'+ay*64+'%)'
 }
 el.onpointerdown=e=>{
  if(mode!=='game'||pointers.has(el)||portrait.matches)return;
  pointers.set(el,e.pointerId);el.setPointerCapture(e.pointerId);position(e)
 };
 el.onpointermove=e=>{if(pointers.get(el)===e.pointerId)position(e)};
 el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{
  if(pointers.get(el)!==e.pointerId)return;
  if(camera)rx=ry=0;else vx=vy=0;
  pointers.delete(el);el.firstChild.style.transform=''
 }
}
bindStick(stick,false);bindStick(cameraStick,true);
world.onpointerdown=e=>{
 if(mode!=='game'||look||e.pointerType!=='mouse'||portrait.matches)return;
 look={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};world.setPointerCapture(e.pointerId)
};
world.onpointermove=e=>{
 if(!look||look.id!==e.pointerId)return;
 look.travel+=Math.hypot(e.clientX-look.x,e.clientY-look.y);
 const scale=Math.min(.008,3.8/document.body.clientWidth)*controls.prefs.lookSense/100;
 state.yaw+=(e.clientX-look.x)*scale;
 state.pitch=G.clamp(state.pitch-(e.clientY-look.y)*scale*.78,-1.46,1.11);
 look.x=e.clientX;look.y=e.clientY;needsSave=true
};
world.onlostpointercapture=world.onpointercancel=e=>{if(look?.id===e.pointerId)look=null};
world.onpointerup=e=>{
 const tap=look?.id===e.pointerId?look.travel<7:e.pointerType!=='mouse';
 if(look?.id===e.pointerId)look=null;
 if(!tap||mode!=='game'||!G.facingRack(state))return;
 const r=world.getBoundingClientRect();
 if(Math.abs(e.clientX-r.left-r.width/2)<r.height*.38&&Math.abs(e.clientY-r.top-r.height/2)<r.height*.4)openRack()
};
window.addEventListener('blur',()=>{clearInput();save()});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(mode==='game')setMode('pause');save();audio.enable(false)}
 else if(mode!=='pause'&&!portrait.matches)audio.enable(!muted)
});
function drawGuide(p,base){
 guide.hidden=!p;if(!p)return;
 const dx=p.x-state.x,dz=p.z-state.z,d=Math.hypot(dx,dz);
 const angle=Math.atan2(dx,-dz)-state.yaw;
 const signed=Math.atan2(Math.sin(angle),Math.cos(angle));
 guide.style.left=G.clamp(50+signed*41,innerWidth<600?23:14,innerWidth<600?77:86)+'%';
 guide.style.top=Math.abs(signed)<.4?'37%':'43%';
 guide.firstChild.style.transform='rotate('+signed+'rad)';
 guide.classList.toggle('target',!base);
 guide.lastChild.textContent=(p.name||p.kind)+' · '+Math.max(.1,d).toFixed(1).replace('.',',')+' м'
}
let rackMode=false,slot=0,rackHelpers=false,shopLine='';
function closeShop(){
 if(R.held(state)){state.pitch=Math.min(-.5,state.pitch);needsSave=true;save()}
 setMode('game');
 if(shopLine)toast(shopLine,5);
 shopLine=''
}
function purchaseDone(line=''){
 if(line)shopLine=line;
 paid();shop()
}
const helperShop=createHelperShop({
 paid:purchaseDone,refresh:()=>shop(),finish:robotFinish,
 find:()=>{rackHelpers=true;findRack()},
 locate:b=>{
  const packed=R.pack(state);if(packed){needsSave=true;save()}
  goal=b;setMode('game');
  toast(packed?'Робот убран в инвентарь. Ищи бирюзовый огонёк на трибуне.':'Ищи бирюзовый огонёк. Подойди, чтобы поднять.',3)
 }
});
function enterShop(rack){
 if(mode!=='game'||(rack&&(R.held(state)||!G.facingRack(state))))return;
 rackMode=rack;shopLine='';
 if(rack)goal=null;
 const offer=G.nextTool(state,true),next=G.nextTool(state);
 slot=rack?(offer>=0?offer:next>=0?next:state.level):state.level;
 by('shop').classList.toggle('inspect',rack);
 by('shopTitle').textContent=rack?'Стойка':'Мастерская';
 tab=state.tractor.driving?4:rack&&rackHelpers?2:0;
 helperShop.open(state);
 if(rack)rackHelpers=false;
 setMode('shop');shop(true)
}
const openShop=()=>enterShop(false),openRack=()=>enterShop(true);
function turnSlot(dir){
 const ids=rackMode?G.tools.map((_,i)=>i):G.handTools(state);
 slot=ids[(ids.indexOf(slot)+ids.length+dir)%ids.length];
 shop(true)
}
function paid(){
 needsSave=true;save();audio.tone(620,.53);audio.tone(835,.7,.08,.105)
}
function findRack(){
 if(state.tractor.driving){toast('Сначала выйди из трактора');setMode('game');return}
 if(R.pack(state)){needsSave=true;save();toast('Робот убран в инвентарь. Иди к стойке у выхода А1.',4)}
 else toast('У выхода А1 посмотри на стойку и нажми «Осмотреть стойку».',4);
 goal=G.rack;setMode('game')
}
function useTool(purchase){
 if(mode!=='shop'||tab!==0)return;
 if(purchase){
  if(!rackMode||!G.buy(state,'tool',slot))return;
  if(slot===G.TRACTOR)goal=state.tractor;
  else if(state.level===slot){state.journal.scanning=false;cutWait=limit=0}
  purchaseDone(G.lines[slot]);return
 }
 if(!G.equip(state,slot))return;
 state.journal.scanning=false;needsSave=true;save();cutWait=limit=0;
 setMode('game');toast(G.tools[slot][0]+' в работе',1.75)
}
by('shopBtn').onclick=openShop;
by('inspectRack').onclick=openRack;
by('closeShop').onclick=closeShop;
const tabs=Array.from(by('tabs').children);
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;helperShop.cancel();shop(true)});
const rackTabs=Array.from(by('rackTabs').children);
rackTabs.forEach((b,i)=>b.onclick=()=>{tab=[0,2,5][i];helperShop.cancel();shop(true)});
function shop(reset=false){
 const s=state,list=by('list'),number=n=>Number(n.toFixed(2)).toLocaleString('ru-RU'),scroll=list.scrollTop;
 tabs[4].hidden=!V.owned(s);
 tabs.forEach((b,i)=>b.classList.toggle('selected',i===tab));
 list.replaceChildren();by('balance').textContent=G.coins(s).toLocaleString('ru-RU');
 rackTabs.forEach((b,i)=>b.classList.toggle('selected',tab===[0,2,5][i]));
 by('shop').classList.toggle('equipment',tab===0||tab===2||tab===4);
 if(tab===5){showScanner(list,s);list.scrollTop=reset?0:scroll;return}
 if(tab===2){
  helperShop.show(list,s,rackMode);list.scrollTop=reset?0:scroll;return
 }
 if(tab===0||tab===4){
  const selected=tab===4?G.TRACTOR:slot;
  renderToolPane(list,s,selected,rackMode,{
   locate:locateTractor,
   turn:turnSlot,find:findRack,take:()=>useTool(false),buy:()=>useTool(true),
   upgrade:key=>{
    if(rackMode||!(key==='flames'?V.install(s):G.buy(s,key,selected)))return;
    paid();shop()
   }
  });
  list.scrollTop=reset?0:scroll;
  return
 }
 function item(title,description,label,run,price=false){
  const line=document.createElement('div'),detail=document.createElement('div'),header=document.createElement('b'),copy=document.createElement('small'),btn=document.createElement('button');
  line.className='item';header.textContent=title;copy.textContent=description;detail.append(header,copy);
  btn.textContent=label;if(price)btn.insertAdjacentHTML('beforeend','<svg><use href="#coin"/></svg>');
  btn.disabled=!run;btn.onclick=run||null;line.append(detail,btn);list.append(line)
 }
 function offer(k,title,info){
   const cost=G.price(s,k),level=s.upgrades[k],max=!Number.isFinite(cost);
   const locked=G.blocked(s,k);
   const can=!max&&!locked&&G.coins(s)>=cost&&s.paid!==G.total;
   item(title+(level!==undefined?' · '+level+'/'+G.maxRank(k):''),
    locked||info,
    max?'Максимум':cost,can?()=>{
     if(!G.buy(s,k))return;
     paid();
     shop()
    }:null,!max)
 }
 function upgrade(k,title,unit,fn){
   const val=fn(s),next=fn({...s,upgrades:{...s.upgrades,[k]:s.upgrades[k]+1}});
   offer(k,title,number(val)+(Number.isFinite(G.price(s,k))?' → '+number(next):'')+' '+unit)
 }
 let footer='';
 if(tab===1){
   upgrade('bin','Вместимость рюкзака','ед. снега',G.binSize);
   upgrade('walk','Скорость ходьбы','м/с',G.velocity);
   footer='Рюкзак '+G.binSize(s)+' + '+G.tools[G.working(s)][0]+' '+G.bonus(s)+' = '+G.capacity(s)+' ед. снега.'
 }else{
   const count=G.done(s);
   item('Заречье · 24 ряда',count.toLocaleString('ru-RU')+' из '+G.total.toLocaleString('ru-RU')+' ед. снега собрано.',pct(s),null);
   item('Стойка инструментов','У выхода А1, напротив приёмника.','Маршрут',findRack);
   if(V.owned(s))item('Трактор',s.tractor.driving?'За рулём. Ездит по льду.':'В бункере '+s.tractor.load+' ед.',s.tractor.driving?'Выйти':'Найти',locateTractor);
   for(const p of [s.tractor.driving?V.depot:G.home,G.garage,G.lower]){
    const left=p.pad?.reduce((a,n)=>a+n.amount-s.clean[n.id],0)||0;
    item(p===V.depot?p.name:p===G.home?'Выход · ряд 8':p===G.garage?'Гараж с трактором':'Нижний приёмник',left?'Над объектом ещё '+left+' ед. снега. Копай вокруг метки.':p===G.garage?(s.owned===G.TRACTOR?'Приём снега у ворот со стороны льда.':s.thaw===3?'Замок открыт. Купи ключи на стойке у выхода А1.':'Замок замёрз. Нужен огнемёт с нагревом 3-го уровня.'):'Можно сдавать снег.','Маршрут',()=>{goal=p;setMode('game')})
   }
   item('Ближайший снег','Укажет пропущенное место, включая кресла и ступени.','Найти',()=>{goal=G.near(s,s,false,s.tractor.driving);setMode('game')});
   if(goal)item('Текущий маршрут',goal.mode==='run'?'Робот-пылесос':goal===s.tractor?'Трактор':goal.name||goal.kind,'Убрать',()=>{goal=null;shop()});
   footer='Золотая метка ведёт к сдаче, голубая — к выбранной цели.'
 }
 by('economy').textContent=footer;list.scrollTop=reset?0:scroll
}
let signal={strength:0,pick:-1};
function hud(){
 const s=state,at=G.zone(s),driving=s.tractor.driving,carry=G.load(s),done=G.done(s),finished=s.paid===G.total,full=!G.melts(s)&&carry>=G.capacity(s);
 const base=full||done===G.total&&carry>0;
 const seeking=Season.inHand(s),canTake=signal.pick>=0;
 const sw=by('scanner');sw.hidden=!s.journal.scanner||driving||!!R.held(s);
 sw.classList.toggle('selected',seeking);sw.setAttribute('aria-pressed',String(seeking));
 if(goal&&goal.id!==undefined&&s.clean[goal.id]===goal.amount)goal=null;
 const inHand=R.held(s),place=inHand&&R.placement(s),around=!inHand&&R.nearby(s);
 const byRack=!inHand&&G.facingRack(s);
 const vehicleButton=by('vehicleAction'),carNear=V.close(s);
 vehicleButton.hidden=!driving&&!carNear;
 const driveLabel=driving?'Выйти':'Сесть в трактор';
 if(vehicleButton.textContent!==driveLabel)vehicleButton.textContent=driveLabel;
 by('game').classList.toggle('driving',driving);
 if(goal===s.tractor&&carNear)goal=null;
 if(!driving&&s.tractor.load&&done===G.total&&!carry)goal=s.tractor;
 const robotButton=by('robotAction');
 robotButton.hidden=!(inHand||around);
 const label=inHand?'В инвентарь':'Поднять робота';
 if(!robotButton.hidden&&robotButton.textContent!==label)robotButton.textContent=label;
 if(goal?.mode&&(!s.robots.includes(goal)||goal.mode!=='run'||goal===around))goal=null;
 by('inspectRack').hidden=!byRack;
 by('inspectRack').classList.toggle('aboveDrop',!!(at&&carry));
 // Don't keep directing players back to cheaper tools they intentionally skipped.
 const offer=G.nextTool(s,true),affordable=offer>s.owned&&!finished;
 if(goal===G.rack){if(byRack)goal=null}
 else if(goal===G.garage&&G.open(s,G.garage)){
   if(G.canThaw(s)||s.thaw>=3&&G.distance(s,V.depot)<2)goal=null
 }else if(goal&&G.distance(goal,s)<1.9&&goal.name&&G.open(s,goal))goal=null;
 let find=(!active&&elapsed-lastScoop>7&&done>0)||(active&&elapsed-lastScoop>1.8);
 if(find&&elapsed>searchTime){
   searchTime=elapsed+.8;nearest=driving?G.near(s,s,true,true)||G.near(s,s,false,true):G.near(s,s,true)||G.near(s)
 }
 const target=seeking||canTake?null:inHand||byRack||around||carNear?null:goal?.mode==='run'||goal===s.tractor?goal:base?(at?null:G.target(s)):goal||(affordable&&!active&&at?G.rack:null)||(find&&(!nearest||G.distance(s,nearest)>1.65)?nearest:null);
 if(target?.pad&&!G.open(s,target)){
   const remaining=target.pad.filter(n=>s.clean[n.id]<n.amount);
   const closest=remaining.sort((a,b)=>G.distance(s,a)-G.distance(s,b))[0];
   drawGuide({...closest,name:target.name},false)
 }else if(target?.mode==='run')drawGuide({...target,name:'Робот'},false);
 else if(target===G.garage)drawGuide({...V.depot,name:s.thaw>=3?'Гараж':'Замок'},false);
 else if(target===s.tractor)drawGuide({...s.tractor,name:'Трактор'},false);
 else drawGuide(target,base||target===G.home);
 if(elapsed>messageTime)by('toast').textContent='';
 by('help').textContent=elapsed>messageTime&&elapsed<lastHint&&!inHand&&!around&&!byRack&&!carry&&!done&&!active?(touch?'Слева ходьба, справа обзор. Нажми «Убирать».':hint):'';
 const here=G.tier(s.x,s.z),layer=G.elevation(s,s.x,s.z)-Math.max(0,here<0?0:.44+here*.47);
 const ground=V.onTop(s)&&layer<=V.bay.roof?'Крыша гаража':here>=0&&layer<.24?'Ряд '+(here+1):'Снег '+Math.max(0,layer).toFixed(1).replace('.',',')+' м';
 const byGate=!seeking&&!inHand&&!around&&G.canThaw(s);
 by('thaw').hidden=!byGate;
 by('thaw').textContent=thawing?'Нагрев · '+Math.floor(s.thaw*100/3)+'%':'Отогреть замок';
 by('base').hidden=vehicleButton.hidden&&(!!inHand||!!around||!byGate&&(!at||!carry));by('drop').hidden=!at||!carry;
 const text=canTake?'Находка рядом':seeking?(signal.strength?'Сигнал · '+Math.ceil(signal.strength*5)+' / 5':'Искатель всякого · 15 м'):finished?'Арена готова':inHand?(place.ok?'Сектор '+G.sectors[place.sec].name+' · можно ставить':place.reason):around?'Робот · '+G.sectors[around.sec].name:thawing?'Отогреваю замок…':base&&at?'Сдай снег':full?(driving?'Бункер полон':'Ведро полное'):done===G.total?(carry?'Сдай остаток':s.tractor.load?'Сдай снег из трактора':s.carry?'Выйди и сдай снег':'Дроны в пути'):driving?(s.tractor.flames?'Трактор · огнемёты':'Бункер · '+carry+' / '+G.capacity(s)):active&&elapsed-lastScoop>1.8?'Подойди к снегу или повернись':goal?.pad&&!G.open(s,goal)&&G.distance(s,goal)<4.4?'Копай у метки · '+goal.pad.reduce((a,n)=>a+n.amount-s.clean[n.id],0)+' ед.':byRack?'Стойка · А1':goal===G.rack?'Посмотри на стойку у А1':affordable&&!active?'На стойке · '+G.tools[offer][0]:!done?'Начни у лестницы':ground+'  ·  '+G.tools[s.level][0];
 const id=[canTake,seeking,done,carry,s.level,at,active,text,G.coins(s),s.drones.length,!!inHand,!!around,byRack,R.active(s)].join();
 if(lastHud===id)return;lastHud=id;
 by('percent').textContent=pct(s);by('progress').style.width=100*done/G.total+'%';
 by('load').textContent=driving&&s.tractor.flames?'Нагрев':carry+' / '+G.capacity(s);by('level').style.width=100*carry/G.capacity(s)+'%';
 by('level').style.background=full?'#ffbf5b':'#82deff';by('cash').textContent=G.coins(s);
 by('prompt').textContent=text;const returning=s.drones.filter(d=>d.retiring).length;
 by('fleet').textContent=[s.drones.length?'Дроны '+(s.drones.length-returning)+(returning?' · смена −'+returning:'')+' · груз '+G.aboard(s):'',R.active(s)?'Роботы '+R.active(s):''].filter(Boolean).join('  ·  ');
 by('drop').textContent=driving?'Разгрузить':'Сдать снег';
 by('inspectRack').classList.toggle('ready',affordable);
 by('aim').classList.toggle('on',active);action.classList.toggle('on',active||thawing);
 action.classList.toggle('canPlace',!!place?.ok);action.classList.toggle('noPlace',!!inHand&&!place.ok);
 action.classList.toggle('pickup',canTake);
 action.lastChild.textContent=canTake?'Подобрать':seeking?'Спрятать':finished?'Итоги':inHand?'Ставить':active?'Стоп':base&&at?'Сдать':base?'К базе':G.melts(s)?'Топить':'Убирать';
 action.firstChild.firstChild.setAttribute('href',canTake?'#gift':seeking?'#lens':inHand?'#botSymbol':base?'#bucket':'#flake')
}
function hit(n,mini=false){
 if(mini&&elapsed>nextBrush){nextBrush=elapsed+.45;audio.air('mini',G.distance(state,n))}
 changes.add(n.id);arena.puff({...n,y:G.height(state,n)});
 needsSave=true
}
let findTime=0,nextPulse=0;
const notices=[];
function storeFind(s,event){
 const j=s.journal;
 j.latest=event.i;profile.walls|=j.walls;profile.buried|=j.buried;saveProfile();
 needsSave=true;save();audio.tone(620,.44,.038);audio.tone(827,.54,.026,.13);
 if(findTime>0)notices.push(event);else announceFind(event)
}
function announceFind(event){
 const item=Season.items[event.i],wall=event.kind==='wall';
 const notice=by('found'),title=document.createElement('b'),copy=document.createElement('span');
 title.textContent=(event.award?(wall?'★ Знаток арены':'★ Все '+(Season.items.length-7)+' находок'):wall?'Граффити':'Нашёл!')+' · '+item.project;
 copy.textContent=wall?'Ссылка добавлена в «Находки»':item.line;
 notice.classList.toggle('quip',!wall);notice.replaceChildren(title,copy);
 notice.hidden=false;findTime=wall?5:12
}
function takeFind(){
 if(mode!=='game')return false;
 const event=Season.pickup(state,map);if(!event)return false;
 active=thawing=false;goal=null;lastHud='';storeFind(state,event);return true
}
function changeScanner(){
 if(!['game','shop'].includes(mode)||!state.journal.scanner||state.tractor.driving||R.held(state))return;
 state.journal.scanning=!state.journal.scanning;
 active=thawing=false;goal=null;nextPulse=0;lastScoop=elapsed;lastHud='';
 if(!state.journal.scanning)audio.stopPulse();
 needsSave=true;save();setMode('game')
}
by('scanner').onclick=changeScanner;
function showScanner(list,s){
 const owns=s.journal.scanner,blocked=owns&&R.held(s)||s.tractor.driving;
 const pane=document.createElement('div');pane.className='finderPane';
 pane.innerHTML='<div class="detectorArt"><svg><use href="#lens"/></svg><strong>15 м</strong></div><div><h3>Искатель всякого</h3><p>Чем ближе вещь, тем чаще и громче сигнал. Шкала работает и без звука.</p><p>Достань прибор, найди место и убери снег. Подойди пешком и нажми «Подобрать».</p><button class="cta"></button></div>';
 const button=pane.querySelector('button');
 button.textContent=blocked?s.tractor.driving?'Выйди из трактора':'Сначала убери робота':owns?Season.inHand(s)?'В инвентарь':'Взять в руки':rackMode?'Купить · '+Season.price+' монет':'Найти стойку';
 button.disabled=!!blocked||!owns&&rackMode&&G.coins(s)<Season.price;
 button.onclick=()=>{
  if(owns){changeScanner();return}
  if(!rackMode){rackHelpers=false;findRack();return}
  if(!Season.buy(s))return;
  R.pack(s);
  if(s.journal.scene==='complete'){profile.plus=Season.snapshot(s);saveProfile()}
  nextPulse=0;goal=null;
  purchaseDone('Искатель всякого! Ключи бы мне ещё от дома нашёл…')
 };
 list.append(pane);by('economy').textContent='Только в руках · Без улучшений · Ищет вещи и QR-карточки'
}
function searchTick(s,dt){
 if(findTime>0&&(findTime-=dt)<=0){
  if(notices.length)announceFind(notices.shift());else by('found').hidden=true
 }
 for(const event of Season.discover(s,map))storeFind(s,event);
 const result=Season.nearby(s,map);
 if(result.strength){
  if(elapsed>=nextPulse){audio.pulse(result.volume);nextPulse=elapsed+result.period}
  else nextPulse=Math.min(nextPulse,elapsed+result.period)
 }else{nextPulse=0;audio.stopPulse()}
 return result
}
function update(dt){
 const s=state,press=(...codes)=>Number(codes.some(c=>keys.has(c)));
 if(rx||ry){
   const scale=controls.prefs.lookSense/100;
   s.yaw+=rx*dt*2.32*scale;s.pitch=G.clamp(s.pitch-ry*dt*1.63*scale,-1.43,1.02);needsSave=true
 }
 const forward=vy+press('KeyW','ArrowUp')-press('KeyS','ArrowDown'),side=vx+press('KeyD','ArrowRight')-press('KeyA','ArrowLeft');
 const motion=Math.min(1,Math.hypot(forward,side));
 if(motion>.045){
  const speed=active&&elapsed-lastScoop<.85?(.29+.069*G.working(s)):1;
  G.move(s,forward,side,dt*speed);needsSave=true;
  if(!s.tractor.driving&&elapsed-lastFoot>.42){audio.rustle(.46,.13,.075);lastFoot=elapsed}
 }
 if(thawing){
  if(!G.thawLock(s,dt))thawing=false;
  else{
   needsSave=true;lastScoop=elapsed;
   if(elapsed>nextBrush){nextBrush=elapsed+.24;audio.air('torch')}
   if(s.thaw>=3){
    thawing=false;goal=null;audio.tone(740,.8);
    toast('Щёлкнул! За ключами от трактора — к стойке у выхода А1.',5);save()
   }
  }
 }
 // Carry the fraction of a frame past the deadline so upgrades feel consistent at 30 and 60 fps.
 cutWait=active&&cutWait>0?cutWait-dt:Math.max(0,cutWait-dt);
 if(active){
  if(cutWait<=0){
    const allowance=limit+G.volume(s);
    const swept=G.scoop(s,allowance);
    if(swept.length){
     cutWait+=G.interval(s);limit=allowance%1;
     for(let j=0;j<swept.length;j++){
      const id=swept[j];if(j<12)hit(G.nodes[id]);else changes.add(id)
     }
     lastScoop=elapsed;
     if(G.melts(s))audio.air(G.working(s)>=G.TORCH?'torch':'dryer');
     else audio.rustle(s.level?1.35:1,.27,s.level>=G.COMBINE?.06:.11);
     if(!G.melts(s)&&G.load(s)>=G.capacity(s)||G.done(s)===G.total){
       active=false;audio.tone(587,.61);audio.tone(784,.68,.054,.14);save()
     }
    }else cutWait=.105
  }
 }
 if(G.droneTick(s,dt,hit))needsSave=true;
 if(R.tick(s,dt,hit))needsSave=true;
 signal=searchTick(s,dt);
 if(!atGarage&&G.open(s,G.garage)){atGarage=true;toast('Ворота откопаны. Замок во льду! Нужен огнемёт с нагревом 3-го уровня.',4)}
 if(!atLower&&G.open(s,G.lower)){atLower=true;toast('Нижний приёмник откопан. Здесь можно сдавать снег.',4)}
 if(s.journal.scene==='play'&&G.done(s)===G.total)completeRun();
 if(needsSave&&elapsed>nextSave){nextSave=elapsed+1.25;save()}
 hud();return motion
}
let arena;
function frame(now){
 const dt=Math.max(.001,Math.min(.1,(now-lastTime)/1000));
 if(portrait.matches||document.hidden){lastTime=now;requestAnimationFrame(frame);return}
 if(mode==='menu'&&now-lastTime<38&&!dirty){requestAnimationFrame(frame);return}
 const step=Math.max(0,Math.min(.4,(now-lastTime)/1000));
 lastTime=now;elapsed+=dt;
 if(mode==='intro'||mode==='outro'){
  const duration=mode==='intro'?56.6:22;
  filmTime+=step;
  if(filmTime>=duration)finishFilm();
  else{
   const cue=filmCue(mode,filmTime);
   paintCue(by,cue);audio.film(mode,filmTime,cue);
   state.journal.at=filmTime;needsSave=true;
   if(elapsed>=nextSave){nextSave=elapsed+1.6;save()}
  }
 }else if(mode!=='pause'&&mode!=='closed')audio.tick();
 if(mode==='menu')menuTime+=step;
 const motion=mode==='game'?update(dt):0;
 if(['game','menu','intro','outro','end'].includes(mode)||dirty){
   arena.draw(state,elapsed,dt,mode,motion,thawing||active&&elapsed-lastScoop<.34,dirty||(changes.size?changes:null),mode==='menu'?menuTime:filmTime,map,signal.strength);
   dirty=false;changes.clear()
 }
 requestAnimationFrame(frame)
}
try{
 await Promise.all([document.fonts.load('700 36px Oswald','А1 СКТО'),document.fonts.ready,teamPhoto.decode()]).catch(()=>{});
 arena=createArena(world);setMode('menu');
 if(!muted){by('soundBtn').firstChild.firstChild.setAttribute('href','#sound');by('soundBtn').setAttribute('aria-label','Выключить звук')}

 world.addEventListener('webglcontextlost',e=>{e.preventDefault();save();by('error').hidden=false});
 world.addEventListener('webglcontextrestored',()=>location.reload());
 frame(performance.now());start.disabled=false;
}catch(e){console.error(e.stack||e);by('error').hidden=false}
})();
