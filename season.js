// Run progress, persistent unlocks and seven project references.
function makeSeason(G){
 const items=[
 {
  "id": "diary",
  "project": "Дневник конькобежца",
  "url": "https://skto71.github.io/skto-dnevnik-/",
  "mark": "ДНЕВНИК",
  "type": "wall"
 },
 {
  "id": "calc",
  "project": "Расчёты СКТО",
  "url": "https://skto71.github.io/skto-calculators/",
  "mark": "Σ СКТО",
  "type": "wall"
 },
 {
  "id": "chrono",
  "project": "Секундомер СКТО",
  "url": "https://skto71.github.io/skto-stopwatch/",
  "mark": "00:01",
  "type": "wall"
 },
 {
  "id": "docs",
  "project": "Документы тренера",
  "url": "https://skto71.github.io/skto-coach-documents/",
  "mark": "ДОСЬЕ",
  "type": "wall"
 },
 {
  "id": "draw",
  "project": "Жеребьёвка СКТО",
  "url": "https://skto71.github.io/skto-draw/",
  "mark": "СТАРТ №",
  "type": "wall"
 },
 {
  "id": "play",
  "project": "СКТО Play",
  "url": "https://skto71.github.io/skto-play/",
  "mark": "PLAY",
  "type": "wall"
 },
 {
  "id": "lap",
  "project": "СКТО | Бесконечный круг",
  "url": "https://skto71.github.io/skto-infinite-ice/",
  "mark": "∞ КРУГ",
  "type": "wall"
 },
 {
  "id": "telegram",
  "project": "СКТО в Telegram",
  "url": "https://t.me/skto71",
  "mark": "TG",
  "type": "card",
  "line": "Телеграм СКТО. А я-то думал, кто мне всю ночь слал снежинки."
 },
 {
  "id": "vk",
  "project": "СКТО во ВКонтакте",
  "url": "https://vk.ru/skatinguniontula",
  "mark": "ВК",
  "type": "card",
  "line": "Группа СКТО! Сейчас выложу фото сугроба. Пусть оценят объём работы."
 },
 {
  "id": "rink",
  "project": "Каток «Заречье»",
  "url": "https://vk.ru/skrzarechye",
  "mark": "ТУЛА",
  "type": "card",
  "line": "Родное «Заречье»! На фото вон даже лёд видно. Буду знать, до чего копать."
 },
 {
  "id": "recipe",
  "project": "Полинин рецепт котлет",
  "mark": "Котлеты",
  "line": "Евгений Валерьевич по этому рецепту одну вещь делает безупречно. Просит добавки.",
  "type": "keepsake"
 },
 {
  "id": "watch",
  "project": "Секундомер MicroLazer",
  "mark": "Секундомер",
  "line": "Вот он, секундомер Евгения Валерьевича! А я-то думал, тренер дал нам отдохнуть.",
  "type": "keepsake"
 },
 {
  "id": "protein",
  "project": "Банка протеина",
  "mark": "Протеин",
  "line": "Евгений Валерьевич опять в зал собрался. А у меня тут целый стадион тренажёров. Бери лопату!",
  "type": "keepsake"
 },
 {
  "id": "grain",
  "project": "Мишина гречка",
  "mark": "Гречка",
  "line": "Миша сказал, без гречки на сборы не поедет. Похоже, гречка без Миши тоже.",
  "type": "keepsake"
 },
 {
  "id": "ballet",
  "project": "Полинины балетки",
  "mark": "Балетки",
  "line": "Так вот что Полина у бортика репетировала! А я стоял, ждал, когда она на круг поедет.",
  "type": "keepsake"
 },
 {
  "id": "tea",
  "project": "Женин чай",
  "mark": "Чай",
  "line": "У Жени в расписании между завтраком и обедом три чаепития. Одно, говорит, разминочное.",
  "type": "keepsake"
 },
 {
  "id": "speech",
  "project": "Курсы красноречия",
  "mark": "Красноречие",
  "line": "Настя одним взглядом объяснила мне первое занятие. А я, между прочим, всё понял!",
  "type": "keepsake"
 },
 {
  "id": "pressure",
  "project": "Надин тонометр",
  "mark": "Тонометр",
  "line": "Наде восемнадцать, а уже как моя бабушка. Пока не убедится, что у всех всё хорошо, чай пить не сядет.",
  "type": "keepsake"
 },
 {
  "id": "checks",
  "project": "Сонина чековая книжка",
  "mark": "Чеки",
  "line": "Соня бы и на этот снег скидку выпросила. Хотя я бы ей его и так весь отдал.",
  "type": "keepsake"
 },
 {
  "id": "nails",
  "project": "Вероникин набор для маникюра",
  "mark": "Маникюр",
  "line": "У Вероники даже пилка с блёстками. Мне бы такую для лопаты. Пусть тоже будет нарядная!",
  "type": "keepsake"
 },
 {
  "id": "mop",
  "project": "Швабра со знаком вопроса",
  "mark": "Швабра",
  "line": "Полинина швабра всё-таки нашла цель… Бедная Надя, опять технику показывать! Швабра-то от любопытства согнулась.",
  "type": "keepsake"
 },
 {
  "id": "fish",
  "project": "Никина подушка-карась",
  "mark": "Карась",
  "line": "Карась на льду! Ника его на каждые сборы берёт. С таким стажем пора ему разряд давать.",
  "type": "keepsake"
 },
 {
  "id": "energy",
  "project": "Связка энергетиков",
  "mark": "Энергетики",
  "line": "Вероника сказала, что взяла с собой запас бодрости. Я думал, она про хорошее настроение!",
  "type": "keepsake"
 },
 {
  "id": "kolomna",
  "project": "Вместе в Коломне",
  "mark": "Коломна",
  "line": "Эх, Коломна! Рад за ребят, в таком славном месте побывали. У MicroLazer вон даже очки улыбаются!",
  "type": "keepsake"
 }
];
 const mask=127,all=(1<<(items.length-7))-1;
 function init(s){
  if(!s.journal)s.journal={seed:Math.floor(Math.random()*4294967296),walls:0,buried:0,plus:false,scene:s.paid===G.total?'complete':'play'};
  return s.journal
 }
 function layout(s){
  let seed=init(s).seed;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // One mark per zone, shuffled so no two runs require the same itinerary.
  const order=items.slice(0,7).map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const walls=[];
  order.forEach((id,i)=>{
   const sec=G.sectors[Math.floor((i+.12+.76*rand())*G.sectors.length/order.length)];
   const p=G.location(sec,66.43,2.4);
   walls[id]={...p,y:12.68,sec:sec.name}
  });
  // Keep the 0.7 card ids and all prior unlocks. Append the new lost property.
  const j=s.journal;
  j.scanner=!!j.scanner;j.scanning=!!(j.scanner&&j.scanning&&!s.tractor.driving&&!G.robots.held(s));
  const count=items.length-7,ids=(j.nodes||[]).slice(0,count);
  const old=i=>G.nodes[ids[i]]?.amount>0;
  if(ids.length!==count||items.slice(7).some((_,i)=>!old(i))){
   const chosen=new Set(ids.filter(id=>G.nodes[id]?.amount));
   const stands=new Set();
   function standGroup(start,end,qty){
    const missing=[];
    for(let i=start;i<end;i++){
     if(!old(i))missing.push(i);else if(ids[i]>=G.ground)qty--
    }
    while(missing.length&&qty-->0)stands.add(missing.splice(Math.floor(rand()*missing.length),1)[0])
   }
   standGroup(0,3,1);standGroup(3,count,5);
   const blocks=[G.garage,G.lower,G.home,G.rack];
   const floor=[],seats=[];
   for(const n of G.nodes){
    if(n.id<G.ground){
     if(n.kind==='Лёд'&&blocks.every(b=>G.distance(n,b)>7))floor.push(n)
    }else if(n.row>=8&&!n.apron&&(n.sec!=='А1'||n.row>14))seats.push(n)
   }
   // A previous run may already be clear. Leave new objects visible in such sectors.
   const pools=[floor,seats].map(pool=>[pool.filter(n=>n.amount>s.clean[n.id]),pool]);
   for(let i=0;i<count;i++){
    if(old(i))continue;
    const [covered,allNodes]=pools[+stands.has(i)];
    const pool=covered.length>count?covered:allNodes;
    let best=null,spread=-1;
    for(let k=0;k<88;k++){
     const n=pool[Math.floor(rand()*pool.length)];if(chosen.has(n.id))continue;
     let gap=Infinity;for(const id of chosen)gap=Math.min(gap,G.distance(n,G.nodes[id]));
     if(gap>spread){spread=gap;best=n}
     if(spread>=17)break
    }
    best??=allNodes.find(n=>!chosen.has(n.id));chosen.add(best.id);ids[i]=best.id
   }
   j.nodes=ids
  }
  const buried=ids.map(id=>G.nodes[id]);
  if(!j.layers||j.layers.length!==count){
   j.layers=buried.map((n,i)=>j.layers?.[i]??(n.id>=G.ground?n.amount:
    Math.min(n.amount,Math.max(s.clean[n.id]+1,Math.floor(n.amount*(.34+.63*rand()))))))
  }
  return {walls,buried}
 }
 function discover(s,map){
  const j=s.journal,out=[];
  if(!s.tractor.driving)map.walls.forEach((p,i)=>{
   if(!(j.walls>>i&1)&&G.distance(s,p)<2.65&&G.tier(s.x,s.z)>=20){
    j.walls|=1<<i;out.push({i,kind:'wall',award:(j.walls&mask)===mask})
   }
  });
  return out
 }
 const price=620,radius=15;
 function inHand(s){return !!(s.journal.scanner&&s.journal.scanning&&!s.tractor.driving&&!G.robots.held(s))}
 function buy(s){
  if(!G.facingRack(s)||s.journal.scanner||G.coins(s)<price||s.tractor.driving||G.robots.held(s))return false;
  s.spent+=price;s.journal.scanner=s.journal.scanning=true;return true
 }
 function exposed(s,n,i){return s.clean[n.id]>=s.journal.layers[i]&&!(n.id>=G.ground&&G.covered(s,n))}
 function nearby(s,map){
  const j=s.journal;
  let nearest=Infinity,pick=-1,reach=2.15;
  const scan=inHand(s),feet=G.vehicle.feet(s);
  if(!s.tractor.driving&&!G.robots.held(s))for(let i=0;i<map.buried.length;i++){
   if(j.buried&(1<<i))continue;
   const n=map.buried[i],d=G.distance(s,n);
   if(d>(scan?radius:reach))continue;
   const open=exposed(s,n,i);
   const y=open?G.height(s,n):n.id>=G.ground?n.y:G.depth-(G.depth-n.y)*j.layers[i]/n.amount;
   const gap=Math.hypot(d,feet-y);
   if(open&&gap<=reach){pick=i;reach=gap}
   if(scan&&gap<=radius)nearest=Math.min(nearest,gap)
  }
  const strength=Number.isFinite(nearest)?.08+.92*(1-nearest/radius):0;
  return {pick,strength,period:1.55-1.29*strength,volume:.007+.036*strength}
 }
 function pickup(s,map){
  const i=nearby(s,map).pick;if(i<0)return null;
  const j=s.journal;j.buried|=1<<i;j.latest=i+7;
  return {i:i+7,kind:'buried',award:j.buried===all}
 }
 // Settle cargo once when the last patch disappears, regardless of who cleared it.
 function finish(s){
  if(s.journal.scene!=='play'||G.done(s)!==G.total)return false;
  s.paid+=s.carry+s.tractor.load+G.aboard(s);
  s.carry=s.tractor.load=0;
  s.drones=s.drones.filter(d=>!d.retiring);
  for(const d of s.drones){d.cargo=0;d.goal=-1;d.phase='wait'}
  s.journal.scene='outro';s.journal.at=0;
  return true
 }
 function snapshot(s){
  return {scanner:!!s.journal.scanner,owned:s.owned,toolMask:G.inventory(s),level:s.level,kits:s.kits.map(o=>({...o})),upgrades:{...s.upgrades},tuning:s.tuning.map(o=>({...o})),
   flames:s.tractor.flames,robots:s.robots.length,drones:s.drones.filter(d=>!d.retiring).map(({worker,gen,burner})=>({worker,gen,burner})),
   walls:s.journal.walls,buried:s.journal.buried}
 }
 function start(inherit){
  const s=G.start(),j=init(s);j.scene='intro';s.x=10.75;s.yaw=-1.37;s.pitch=-.31;
  if(!inherit)return s;
  const data=JSON.parse(JSON.stringify(inherit));
  const {owned,level,kits,upgrades,tuning,flames,robots,drones}=data;
  Object.assign(s,{owned,level,kits,upgrades,tuning});
  if(data.toolMask!==undefined)s.toolMask=data.toolMask;
  Object.assign(j,{plus:true,scanner:!!data.scanner});
  if(owned===G.TRACTOR){
   s.thaw=3;s.tractor.flames=flames;
   for(const n of G.garage.pad){s.clean[n.id]=n.amount;s.paid+=n.amount}
   s.spent=s.paid
  }
  s.robots=Array.from({length:robots},()=>({mode:'bag',t:0}));
  s.drones=drones.map(d=>({...d,x:G.home.x,z:G.home.z,retiring:false,cargo:0,t:0,phase:'wait',goal:-1,used:0}));
  return G.restore(G.serialize(s))
 }
 return {items,mask,all,init,layout,discover,exposed,nearby,pickup,price,radius,inHand,buy,finish,snapshot,start}
}
if(typeof module!=='undefined')module.exports=makeSeason;
