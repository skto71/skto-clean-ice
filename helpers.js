// The rack offers purchases. In the workshop the same selectors only manage owned units.
function helperIcon(id,gen=1){
 const shell=id===0?'#62d4ff':id===1?'#ff9a42':'#64e4ca';
 const body=id===2?
 '<ellipse cx="50" cy="51" rx="43" ry="16" fill="#13243b"/><path d="M7 36v13a43 18 0 0 0 86 0V36" fill="url(#rim)"/><ellipse cx="50" cy="35" rx="43" ry="20" fill="#edf6ff"/><ellipse cx="50" cy="35" rx="34" ry="14" fill="#172c49"/><path d="M26 41q24 12 48 0" fill="none" stroke="#4fe2b9"/><rect x="39" y="23" width="22" height="13" rx="6" fill="#69ecdb"/><ellipse cx="50" cy="24" rx="10" ry="4" fill="#dbfff6"/><path d="M40 60h20" stroke="#0a314c" stroke-width="5"/>':
 '<path d="M12 17l76 36M88 17L12 53" stroke="#10213a" stroke-width="9"/><path d="M12 17l76 36M88 17L12 53" stroke="#afc7dc" stroke-width="4"/>'+
 [0,1,2,3].map(i=>'<ellipse cx="'+(i%2?85:15)+'" cy="'+(i<2?16:51)+'" rx="14" ry="6" fill="#293d59" stroke="#89a2c2"/>').join('')+
 (id===0?'<rect x="35" y="39" width="30" height="25" rx="3" fill="#dbeaf8"/><path d="M50 42v22" stroke="#548ba9" stroke-width="4"/>':'<path d="M36 40v18l-7 6h42l-7-6V40" fill="#ed6a36"/><path d="M29 63h42" stroke="#bdd2df" stroke-width="5"/>')+
 '<path d="M24 26L37 14h26l13 12-4 18H28Z" fill="'+shell+'"/><rect x="31" y="26" width="38" height="14" rx="7" fill="#152843"/>'+
 Array.from({length:gen},(_,i)=>'<circle cx="'+(50+(i-(gen-1)*.5)*10)+'" cy="33" r="3" fill="#dbfffb" stroke="none"/>').join('');
 return '<svg class="helperIcon" viewBox="0 0 100 73" aria-hidden="true"><defs><linearGradient id="rim"><stop stop-color="#318d90"/><stop offset=".55" stop-color="#71ebcf"/><stop offset="1" stop-color="#2aa093"/></linearGradient></defs><g stroke="#0a1f37" stroke-width="2.4">'+body+'</g></svg>'
}
function createHelperShop(actions){
 const G=IceSim,R=G.robots,names=['Курьер','Сборщик','Робот-пылесос'];
 const num=n=>Number(n.toFixed(2)).toLocaleString('ru-RU'),coin='<svg aria-hidden="true"><use href="#coin"/></svg>';
 let id=0,gen=1,confirm=0,cursor=0;
 function select(s,i){
  id=i;gen=i===2?1:G.generation(s,!!i)||1;confirm=0
 }
 function show(list,s,rack){
  const balance=G.coins(s),worker=id===1,bots=s.drones.filter(d=>d.worker===worker&&!d.retiring);
  const info=G.droneOffer(s,worker,gen),stock=R.stored(s),holding=!!R.held(s);
  const card=names.map((name,i)=>{
   const count=i===2?s.robots.length:G.count(s,!!i);
   const v=i===2?0:rack&&i===id?gen:G.generation(s,!!i)||1;
   return '<button aria-label="'+name+'" data-type="'+i+'" aria-pressed="'+(i===id)+'">'+helperIcon(i,v)+'<div>'+name+'<small>'+(i===2?count+' / '+R.limit:count?'Пок. '+(G.generation(s,!!i))+' · '+count+' шт.':'Нет в парке')+'</small></div></button>'
  }).join('');
  const buy=(text,disabled=false,key='buy')=>'<button class="purchase" data-do="'+key+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
  const hint=t=>'<p>'+t+'</p>';
  const note=list.parentNode.querySelector('#economy');
  let right='',footer='',branch=false;
  const desc=worker?'Сам ищет снег по всему стадиону и отвозит на базу.':'Забирает около четверти запаса и сдаёт на базе.';
  if(id===2){
   const count=R.active(s);
   const full=s.robots.length>=R.limit;
   const locked=full||balance<R.price||s.paid===G.total;
   right='<strong>Только трибуны · до '+R.limit+' шт.</strong>'+
    hint(rack?'Сам чистит кресла и ступени. Монеты поступают сразу. Закончив сектор, ищет свободный или помогает соседям.':
     'В инвентаре '+stock+' · на трибунах '+count+(holding?' · в руках 1':'')+'. Можно поднять рядом с собой. Улучшений нет.')+
    hint('Зелёный силуэт — можно поставить. Красный — выбери другое место.');
   if(rack)right+=buy(full?'Достигнут предел':(holding?'В инвентарь · ':'Купить ')+R.price+coin,locked);
   else right+='<div class="robotButtons">'+buy(s.tractor.driving?'Сначала выйди':holding?'В инвентарь':'Взять в руки',s.tractor.driving||!holding&&!stock,'hand')+buy('Найти на трибуне',!count,'locate')+'</div>';
   footer=rack&&holding?'Один в руках · в инвентаре '+stock+'. Следующий попадёт в инвентарь.':'Убирает по 1 ед. за 3,6 с. На базу не возвращается.'
  }else if(rack){
   const {reason,cost,fee,replace}=info;
   const offered=!reason&&balance>=cost&&!fee;
   const change=replace&&!reason;
   const warning=(worker?'Сборщики':'Курьеры')+' · '+replace+' → 1. '+
    (replace===1?'Старый дрон завершит рейс и вернётся':'Старые дроны завершат рейсы и вернутся')+' на базу. '+
    (worker?'Курьеры':'Сборщики')+' продолжат работу.';
   const retro=worker&&bots.some(d=>d.burner);
   if(confirm){
    right='<strong class="amber">Купить один дрон вместо всей группы?</strong>'+hint(warning)+
     hint('Улучшения двигателя и отсека сохранятся.'+(retro?' Установленные мини-огнемёты уйдут со старыми дронами.':''))
     +'<div class="robotButtons">'+buy('Отмена',false,'cancel')+buy('Заменить · '+num(cost)+coin,!offered)+'</div>'
   }else{
    right='<div class="models">'+G.droneModels.map((label,i)=>'<button data-gen="'+(i+1)+'" aria-pressed="'+(i+1===gen)+'">'+(i+1)+' · '+label+'</button>').join('')+'</div>'+
     '<div class="speedLine"><b>'+num(G.flight(s,worker,gen))+' м/с</b><b>'+G.cargo(s,worker,gen)+' ед. за рейс</b>'+(worker?'<b>'+num(G.aircrew.digTime(gen))+' с/ед.</b>':'')+'</div>'+
     hint(reason||(fee?'Открытие оплачивается один раз. Дрон отдельно — '+num(cost)+' монет.':change?warning:desc));
    if(fee&&!reason){
     right+=buy('Открыть поколение '+gen+' · '+num(fee)+coin,balance<fee,'unlock')
    }else if(change||reason){
     right+=buy((reason?'Цена · ':'Сменить поколение · ')+num(cost)+coin,!offered)
    }else{
     right+='<div class="fleetBuy">'+[1,5,10].map(n=>buy((n===1?'Купить':'×'+n)+' · '+num(cost*n)+coin,balance<cost*n,n===1?'buy':'buy'+n)).join('')+'</div>'
    }
   }
   if(!reason)footer=fee?'Открытие не меняет состав парка.':num(cost)+' монет за дрон · без ограничения количества.';
   if(!reason&&balance<(fee||cost))footer='Не хватает '+num((fee||cost)-balance)+' монет.'
  }else if(!bots.length){
   right='<strong>'+names[id]+'</strong>'+hint(desc)+hint(s.owned<G.COMBINE?'Нужен комбайн, фен или огнемёт.':'На стойке можно выбрать любое поколение.');
  }else{
   branch=true;
   const k=G.kit(s,worker),v=bots[0].gen;
   right=gearBranch(s,worker,'motor','Двигатель','м/с',l=>G.flight(s,worker,v)+.24*(l-k.motor))+
    gearBranch(s,worker,'hold','Отсек','ед.',l=>G.cargo({...s,kits:s.kits.map((o,i)=>i===+worker?{...o,hold:l}:o)},worker,v));
   if(worker){
    const waiting=bots.filter(G.needsBurner).length,price=G.burnerPrice(s),locked=G.burnerLock(s);
    const count=(bots.length-waiting)+' / '+bots.length;
    const batch=[1,5,10,'all'].map(n=>{
     const qty=n==='all'?waiting:n,total=qty*price;
     const label=n==='all'?'Все · '+qty:'×'+n;
     return '<button class="fitBatch" data-fit="'+n+'" aria-label="Установить огнемёты, '+qty+' шт. за '+total+' монет" '+
       (locked||qty>waiting||total>balance?'disabled':'')+'><b>'+label+'</b><small>'+num(total)+coin+'</small></button>'
    }).join('');
    right+='<div class="branch burner"><div class="trait"><b>Мини-огнемёт</b><small>Установлено '+count+'</small></div>'+
     (waiting?'<div class="batch">'+batch+'</div>':'<strong class="allDone">✓ Оснащены все</strong>')+'</div>';
    footer=!waiting?'Сборщики топят снег на месте.':locked||'Цена за всю партию. Огнемёты получат только сборщики без них.'
   }else
    footer=s.owned===G.TRACTOR?'С трактором двигатель и отсек дешевле на 75%.':'Отсек растёт вместе с вместимостью инвентаря.'
  }
  list.innerHTML='<div class="gearPane helpers'+(branch?' linked':'')+'"><div class="helperTypes">'+card+'</div><div class="'+(branch?'branches':'rackInfo')+'">'+right+'</div></div>';
  note.replaceChildren();
  if(!rack||footer){
   const msg=document.createElement('span');msg.textContent=footer||'Новые помощники на стойке у выхода А1.';note.append(msg)
  }
  if(!rack){
   const go=document.createElement('button');go.className='rackRoute';go.textContent='К стойке →';go.onclick=actions.find;note.append(go)
  }
  function finish(msg){actions.finish(msg)}
  list.querySelectorAll('button').forEach(button=>button.onclick=()=>{
   if(button.disabled)return;
   const a=button.dataset;
   if(a.type!==undefined){select(s,+a.type);actions.refresh();return}
   if(a.gen){gen=+a.gen;confirm=0;actions.refresh();return}
   if(a.do==='cancel'){confirm=0;actions.refresh();return}
   if(a.do==='unlock'&&rack&&id!==2){
    if(G.unlockDrone(s,worker,gen))actions.paid();
    return
   }
   if(rack&&['buy','buy5','buy10'].includes(a.do)){
    if(id===2){
     if(!R.buy(s,true))return;
     s.journal.scanning=false;
     actions.paid(s.robots.length===1?'Серьёзно? Он и снег убирает? А я дома с него носки снимал.':holding?'':'Ну, дружок, выбирай себе трибуну.');return
    }
    if(info.replace&&!confirm){confirm=info.replace;actions.refresh();return}
    const amount=a.do==='buy'?1:Number(a.do.slice(3));
    if(!G.buyDrone(s,worker,gen,confirm,amount))return;
    const replaced=confirm;confirm=0;
    actions.paid(replaced?'Новый дрон на месте. Прежняя смена сдаёт последний рейс.':worker?'Ишь, сам копает. А я уж думал, до весны один тут буду.':'Эй, летучий, ведро-то верни! А за помощь спасибо.');return
   }
   if(rack)return;
   if(a.do==='hand'){
    if(holding?R.pack(s):R.take(s))finish(holding?'Робот в инвентаре':'Выбери место на трибуне.');
    return
   }
   if(a.do==='locate'){
    const running=s.robots.filter(b=>b.mode==='run');
    if(running.length)actions.locate(running[cursor++%running.length]);return
   }
   if(a.fit&&worker){
    if(G.installBurners(s,a.fit==='all'?'all':+a.fit))actions.paid('Маленький, а греет. Ещё бы чай заваривал.');
    return
   }
   if(a.skill&&G.buy(s,a.skill,worker))actions.paid()
  })
 }
 return {show,select,turn(s,dir){select(s,(id+3+dir)%3);actions.refresh()},cancel(){confirm=0},open(s){select(s,id)}}
}
