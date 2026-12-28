// Inline enamel badges share a single set of highlights, outlines and metallic finishes.
function toolArt(id){
 const images=[
  '<g transform="rotate(-20 46 64)"><path fill="url(#redPaint)" d="M24 80V43C24 10 66 8 66 41V54C78 32 91 51 77 68L64 86Z"/><rect x="21" y="77" width="47" height="19" rx="6" fill="url(#bluePaint)"/><path d="M25 84H63M43 37V62M32 43L54 56M32 56L54 43" stroke="#fff1d2" fill="none"/></g><g transform="translate(149 0) scale(-1 1) rotate(-17 44 58)"><path fill="url(#redPaint)" d="M24 80V43C24 10 66 8 66 41V54C78 32 91 51 77 68L64 86Z"/><rect x="21" y="77" width="47" height="19" rx="6" fill="url(#bluePaint)"/><path d="M25 84H63M43 37V62M32 43L54 56M32 56L54 43" stroke="#fff1d2" fill="none"/></g>',
  '<g transform="rotate(43 72 56)"><path d="M68 57H76L81 101Q72 115 63 101Z" fill="#ed921e"/><ellipse cx="72" cy="33" rx="21" ry="31" fill="url(#metal)"/><ellipse cx="72" cy="33" rx="14" ry="23" fill="url(#steel)" stroke="white" stroke-width="2"/><path d="M69 68L68 95" stroke="#ffdf81"/></g>',
  '<path d="M58 67L96 14L110 14L108 23L101 23L71 72Z" fill="url(#metal)"/><path d="M75 41L94 10Q98 5 105 13L86 46Z" fill="url(#bluePaint)"/><path fill="url(#metal)" d="M25 62Q25 102 59 102Q91 102 92 62Z"/><ellipse cx="58.5" cy="62" rx="33.5" ry="13" fill="url(#steel)" stroke="#d7efff"/><path d="M36 80Q39 89 47 91" stroke="white" fill="none"/>',
  '<g transform="rotate(35 72 55)"><rect x="67" y="9" width="10" height="61" rx="3" fill="#eead59"/><rect x="64" y="1" width="16" height="30" rx="5" fill="url(#redPaint)"/><path d="M46 53H98L107 103H37Z" fill="url(#redPaint)"/><path d="M47 54L50 90H94L97 54" fill="none" stroke="#97213a"/><path d="M38 96H106V103H38Z" fill="url(#metal)"/><path d="M60 75Q74 76 85 65L82 73L60 79Z" fill="#ffdd99" stroke="none"/></g>',
  '<path d="M28 34L39 91Q70 108 105 91L116 34Z" fill="url(#bluePaint)"/><path d="M29 36Q72 60 115 36M39 87Q72 103 105 87" stroke="#c3e6fb" fill="none"/><ellipse cx="72" cy="31" rx="44" ry="13" fill="url(#steel)" stroke="#c3e6fb" stroke-width="5"/><path d="M34 53C38 -5 109 -5 110 53" stroke="#eee" fill="none" stroke-width="4"/><path d="M51 58L54 80" stroke="#ffffff85"/>',
  '<path d="M85 76L109 21H132M73 61L98 8H122" stroke="#91b4ca" stroke-width="7" fill="none"/><circle cx="97" cy="79" r="20" fill="#182a42" stroke="#627990" stroke-width="6"/><circle cx="97" cy="79" r="8" fill="#ffa12b"/><rect x="40" y="37" width="59" height="38" rx="6" fill="url(#redPaint)"/><path d="M37 48V18H20V8H51V48" fill="url(#bluePaint)"/><path fill="url(#redPaint)" d="M10 95V65Q10 51 24 51H72Q84 54 84 70V95Z"/><path d="M13 90V65H69V90Z" fill="#192d49"/><path d="M15 81H68M20 70L31 89M38 70L49 89M55 70L66 89" stroke="#92b1cb" fill="none"/><path d="M7 96H87" stroke="#d5eafe" stroke-width="5"/>',
  '<g transform="rotate(12 75 55)"><path d="M77 45L95 45L107 95Q106 102 83 99L75 61Z" fill="#263951"/><rect x="65" y="56" width="14" height="13" rx="4" fill="#fc4539"/><rect x="39" y="17" width="90" height="44" rx="15" fill="url(#goldPaint)"/><path d="M8 26H43V51H8Z" fill="url(#metal)"/><path d="M8 27V49" stroke="#fa692a" stroke-width="6"/><path d="M49 22V56M56 22V56M63 22V56" stroke="#654834"/><path d="M92 29H115M92 37H115M92 45H115" stroke="#303b4f"/></g>',
  '<path d="M92 60L113 70L116 97H96Z" fill="#22364c"/><rect x="83" y="20" width="52" height="51" rx="13" fill="url(#redPaint)"/><path d="M92 21V12H118V21M99 48H122M99 39H122" stroke="#b6cede" fill="none"/><path d="M39 44L94 44V61H39Z" fill="url(#metal)"/><path d="M41 39H66V66H41Z" fill="#273c53"/><path d="M48 44V61M55 44V61" stroke="#c2d7e8"/><path d="M39 44Q31 25 8 25Q17 32 9 44Q0 62 23 72L41 58Z" fill="url(#goldPaint)" stroke="#ff7638"/><path d="M40 55L22 45L24 57Z" fill="#fff1a5" stroke="none"/>',
  '<path d="M52 72L59 19H108L120 73Z" fill="url(#goldPaint)"/><path d="M61 49L65 23H99L107 49Z" fill="url(#bluePaint)"/><path d="M82 23V50" stroke="#112539"/><rect x="52" y="11" width="61" height="10" rx="4" fill="url(#redPaint)"/><path d="M29 84V46H64L87 64V84Z" fill="url(#goldPaint)"/><circle cx="99" cy="77" r="24" fill="#152636" stroke="#485970" stroke-width="6"/><circle cx="99" cy="77" r="10" fill="#fcb138"/><circle cx="47" cy="83" r="17" fill="#152636" stroke="#485970" stroke-width="5"/><circle cx="47" cy="83" r="6" fill="#fcb138"/><path d="M5 98L24 60H35L26 98Z" fill="url(#redPaint)"/><path d="M38 55H51" stroke="#fff1ab" stroke-width="6"/>'
 ];
 const palette={metal:['#fff','#88a9c5'],steel:['#244569','#a0c9de'],redPaint:['#ff7662','#b21c2c'],goldPaint:['#ffca53','#ec6c17'],bluePaint:['#7edaff','#22538f']};
 const gradients=Object.entries(palette).map(([name,[a,b]])=>'<linearGradient id="'+name+'" x2="0.28" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('');
 return '<svg class="gearArt" viewBox="0 0 144 112" aria-hidden="true"><defs>'+gradients+'</defs><g stroke="#0a1a2e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+images[id]+'</g></svg>'
}

function renderToolPane(list,s,id,atRack,actions){
 const G=IceSim,number=x=>Number(x.toFixed(2)).toLocaleString('ru-RU');
 const coin='<svg aria-hidden="true"><use href="#coin"/></svg>';
 const car=id===G.TRACTOR,ids=atRack?G.tools.map((_,i)=>i):G.handTools(s),count=ids.length,unit=G.preview(s,id);
 const [name,price]=G.tools[id],bought=G.owns(s,id),equipped=!s.tractor.driving&&id===s.level&&!G.robots.held(s)&&!s.journal?.scanning;
 const canTake=bought&&!equipped&&G.canEquip(s,id);
 const cap=G.capacity(unit),rate=1/G.interval(unit),size=G.volume(unit);
 const available=G.coins(s);
 const arrow=(direction)=>'<button class="cycle" aria-label="'+(direction<0?'Предыдущий':'Следующий')+' инструмент" data-shift="'+direction+'" '+(count===1?'disabled':'')+'><svg viewBox="0 0 24 24"><path d="'+(direction<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg></button>';
 const selection=car&&!atRack?'<div class="gearSelect"><div class="index">'+(s.tractor.driving?'За рулём':'На стоянке')+'</div>'+toolArt(id)+'<h3>Трактор</h3><button class="take">'+(s.tractor.driving?'Выйти':'Найти трактор')+'</button></div>':'<div class="gearSelect"><div class="index">'+(ids.indexOf(id)+1)+' / '+count+'</div><div class="carousel">'+arrow(-1)+toolArt(id)+arrow(1)+'</div><h3>'+name+'</h3>'+
  (!atRack?'<button class="take" '+(!canTake?'disabled':'')+'>'+(s.tractor.driving?'Сначала выйди':equipped?'✓ В руках':canTake?'Взять':'Сначала сдай снег')+'</button>':'')+'</div>';
 let html,footer;
 if(atRack){
  let reason=bought?'':G.blocked(s,'tool',id);
  if(!bought&&s.paid===G.total)reason='Смена завершена.';
  const hints=['Собирай понемногу и сдавай снег у выхода.','Работает быстрее варежек.','Черпай снег порциями, как суп.','Красный совок с металлической кромкой.','Черпай снег ведром. Вместимость растёт на 24 ед.','Откроет покупку курьеров и сборщиков.','Топит снег. Оплата приходит сразу.','На 3-м уровне нагрева отогревает замок.',bought?'Машина остаётся там, где ты вышел.':'Купи ключи и садись в кабину у гаража.'];
  const buyNow=!bought&&!reason&&available>=price;
  const stats=[['За секунду',number(rate*size)+' ед.'],[car?'За проход':'За взмах',number(size)+' ед.'],['Захват',number(G.reach(unit)*2)+' м'],[car?'База + бункер':'Рюкзак + инструмент',G.binSize(s)+' + '+G.bonus(unit)+' = '+cap]];
  html='<section class="rackInfo"><div class="statusLine">'+(equipped?'В руках':bought?'Куплено':reason?'Заблокировано':'Можно открыть')+'</div><div class="specs">'+stats.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')+'</div><p>'+(reason||hints[id])+'</p>'+
   '<button class="purchase" '+(!canTake&&!buyNow&&!(car&&bought)?'disabled':'')+'>'+(bought?(car?'Найти трактор':equipped?'✓ Уже в руках':canTake?'Взять':'Сначала сдай снег'):(reason?'Цена ':car?'Ключи · ':'Купить ')+number(price)+coin)+'</button></section>';
  footer=!bought&&s.carry>cap?'Груз останется у тебя. Чтобы взять новый инструмент, сначала сдай снег.':!bought&&!reason&&available<price?'До покупки осталось собрать '+number(price-available)+' ед. снега.':'';
 }else{
  const variants=[
    ['rate','Скорость',car?'цикл./с':'взм./с',k=>G.stat(id,'rate',k)],
    ['size','Объём','ед.',k=>G.stat(id,'size',k,s.upgrades.heat)],
    ['area','Захват','м',k=>G.stat(id,'area',k)]];
  if(id===G.TORCH)variants.push(['heat','Нагрев','%',k=>k*9]);
  const fire=car?'<div class="branch"><div class="trait"><b>Огнемёты</b><small>Без разгрузки</small></div><div class="rail"><i class="'+(s.tractor.flames?'filled':'next')+'">'+(s.tractor.flames?'✓':'1')+'</i></div><button class="rankUp" data-skill="flames" '+(s.tractor.flames||available<G.vehicle.fee||s.paid===G.total?'disabled':'')+'>'+(s.tractor.flames?'Готово':number(G.vehicle.fee)+coin)+'</button></div>':'';
  html='<div class="branches'+(car||id===G.TORCH?' heatPanel':'')+'">'+variants.map(v=>gearBranch(s,id,...v)).join('')+fire+'</div>';
  footer=car?(s.tractor.flames?'Снег тает сразу. Монеты зачисляются на месте.':'Сдавай снег у гаража или нижнего приёмника.') :G.nextTool(s)<0?'Все инструменты куплены.':id===G.TORCH?'Для замка нужен нагрев 3/4.':'Новые инструменты на стойке у выхода А1.';
 }
 list.innerHTML='<div class="gearPane">'+selection+html+'</div>';
 const find=list.parentNode.querySelector('#economy');
 find.replaceChildren();
 if(footer){const span=document.createElement('span');span.textContent=footer;find.append(span)}
 if(!atRack&&G.nextTool(s)>=0){
  const route=document.createElement('button');route.className='rackRoute';route.textContent='К стойке →';route.onclick=actions.find;find.append(route)
 }
 list.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>actions.turn(+b.dataset.shift));
 list.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>actions.upgrade(b.dataset.skill));
 const take=list.querySelector('.take,.purchase');
 take.onclick=()=>bought&&car?actions.locate():bought?actions.take():actions.buy();
}

function gearBranch(s,id,k,label,units,value){
 const G=IceSim,available=G.coins(s),number=x=>Number(x.toFixed(2)).toLocaleString('ru-RU');
 const coin='<svg aria-hidden="true"><use href="#coin"/></svg>';
   const level=G.rank(s,k,id),max=G.maxRank(k),cost=G.price(s,k,id),complete=level===max;
   const nodes=Array.from({length:max},(_,i)=>'<i class="'+(i<level?'filled':i===level?'next':'')+'">'+(i<level?'✓':i+1)+'</i>').join('');
   return '<div class="branch"><div class="trait"><b>'+label+' <em>'+level+'/'+max+'</em></b><small>'+number(value(level))+(complete?'':' → '+number(value(level+1)))+' '+units+'</small></div><div class="rail" aria-hidden="true">'+nodes+'</div><button class="rankUp" data-skill="'+k+'" aria-label="Улучшить — '+label+', '+(complete?'максимум':cost+' монет')+'" '+(complete||available<cost||s.paid===G.total?'disabled':'')+'>'+(complete?'Макс.':number(cost)+coin)+'</button></div>'
}
