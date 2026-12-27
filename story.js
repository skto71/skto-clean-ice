'use strict';
const openingLines=[
 [7.53,10.85,'Вести Тулы','На город надвигается сильная метель…'],
 [18.68,19.86,'MicroLazer','Ща сек'],
 [20.8,25.04,'MicroLazer','Слушай, наш каток походу завалило. Да там немного. Лучше бы убрать.'],
 [27.05,29.67,'Смотритель','Ладно, ща пойду гляну.'],
 [37.5,39.85,'Смотритель','Ну да, тут не немного…'],
 [40.22,41.08,'Смотритель','Тут ДО…'],
 [41.08,42.22,'MicroLazer','До свидания!'],
 [42.42,43.72,'Смотритель','До свидания.'],
 [43.92,48.72,'MicroLazer','А, ещё! Наши вещи метелью по всему стадиону раскидало. Поищи их, ладно?'],
 [51.28,54.89,'Смотритель','Ладно, раньше начнём, раньше закончим.']
];
const endingLines=[
 [12,15.46,'Вести Тулы','К обеду Тулу снова накроет снегопад.'],
 [15.49,19.58,'Вести Тулы','А тем, кто только что закончил уборку, желаем доброго утра!']
];
function filmCue(mode,t){
 return (mode==='intro'?openingLines:endingLines).find(([start,end])=>t>=start&&t<end)
}
function paintCue(by,cue){
 const el=by('bubble');
 el.hidden=!cue;
 if(cue&&el.lastChild.textContent!==cue[3]){
  el.dataset.who=el.firstChild.textContent=cue[2];el.lastChild.textContent=cue[3]
 }
}
function renderAlbum(by,Season,j,profile){
 const descriptions=['Записывай результаты и отслеживай спортивный прогресс.','Калькуляторы для конькобежцев и тренеров.','Электронный секундомер для тренировок и соревнований.','Собери документы спортсменов в одном месте на телефоне.','Запиши стартовую информацию и отправь её команде.','Техника, правила и обучающие игры.','Загляни в гости к MicroLazer и всей команде.'];
 const info=by('detail'),shelf=by('objects'),nav=by('categories');
 const add=(tag,txt='',parent=info)=>{const el=document.createElement(tag);el.textContent=txt;parent.append(el);return el};
 const groups=[
  {name:'Вещи',start:10,end:Season.items.length,hint:'Девять вещей на льду, пять на трибунах. Помощники могут расчистить снег, но подбор за тобой.'},
  {name:'Карточки',start:7,end:10,hint:'Две карточки на льду, одна на трибунах. Нажми на QR-код, чтобы увеличить его.'},
  {name:'Граффити',start:0,end:7,hint:j.walls===Season.mask?'★ Знаток арены · Найдены все семь граффити!':'Подойди к рисункам над верхним рядом. За все семь получишь звание «Знаток арены».'}
 ];
 const ids=g=>Array.from({length:g.end-g.start},(_,i)=>g.start+i);
 const has=(i,p)=>!!(i<7?p.walls&1<<i:p.buried&1<<(i-7));
 const here=i=>has(i,j),seen=i=>here(i)||has(i,profile);
 const order=groups.flatMap(ids);
 const recent=order.find(i=>i===j.latest&&here(i))??order.find(here)??order.find(seen);
 nav.replaceChildren();
 function page(g,preferred){
  const list=ids(g),buttons=new Map();
  for(const entry of groups)entry.button.classList.toggle('selected',entry===g);
  shelf.replaceChildren();shelf.dataset.kind=Season.items[g.start].type;
  by('clue').textContent=g.hint;
  function show(i,rotateCard=false){
   const entry=Season.items[i],card=i>=7&&i<10;
   buttons.forEach((b,id)=>b.classList.toggle('selected',id===i));info.replaceChildren();
   add('b',entry.project);
   if(!here(i))add('small','Из прошлой смены').className='past';
   if(i>=10||rotateCard){
    const stage=add('div');stage.className='turntable';stage.append(turntable(i));
    const zoom=add('button','⤢',stage);zoom.setAttribute('aria-label','Развернуть модель');
    zoom.onclick=()=>{
     const big=stage.classList.toggle('expanded');
     zoom.classList.toggle('large',big);zoom.textContent=big?'✕':'⤢';
     zoom.setAttribute('aria-label',big?'Свернуть модель':'Развернуть модель')
    }
   }else if(card){
   const code=iceCodes[i-7],tile=10,w=code.length*tile,c=document.createElement('canvas');
   const zoom=add('button','');zoom.className='qr';zoom.append(c);
   zoom.setAttribute('aria-label','Увеличить QR-код');
   zoom.onclick=()=>{
    const large=zoom.classList.toggle('large');
    zoom.setAttribute('aria-label',large?'Свернуть QR-код':'Увеличить QR-код')
   };
   c.width=c.height=w;c.setAttribute('aria-label','QR-код · '+entry.project);
   const p=c.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,w,w);p.fillStyle='#000';
   code.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='1')p.fillRect(x*tile,y*tile,tile,tile)});
   }
   add('small',i>=7?entry.line:descriptions[i]).className='quote';
   if(i>=10){add('small',entry.id==='kolomna'?'Переверни снимок пальцем. На обороте есть записка.':'Проведи пальцем, чтобы повернуть').className='spinTip';return}
   const links=add('div');links.className='links';
   if(card)add('button',rotateCard?'QR-код':'Вращать',links).onclick=()=>show(i,!rotateCard);
   const a=add('a',card?i===7?'В Telegram':'Открыть ВК':'Открыть проект',links);
   a.href=entry.url;a.rel='noopener noreferrer';a.target='_blank'
  }
  for(const i of list){
   const entry=Season.items[i],el=add('button','',shelf);buttons.set(i,el);
   el.disabled=!seen(i);
   if(el.disabled){
    el.textContent='?';el.setAttribute('aria-label','Не найдено · '+(i-g.start+1));continue
   }
   el.setAttribute('aria-label',entry.project);el.title=entry.project;
   if(i>=7)el.append(turntable(i,true));else el.textContent=entry.mark;
   if(here(i))add('span','✓',el);
   el.onclick=()=>show(i)
  }
  const i=preferred??list.find(here)??list.find(seen);
  if(i!==undefined){show(i);return}
  info.replaceChildren();
  add('b',g.start===0?'Смотри на стены':'Искатель всякого');
  add('small',g.start===0?'На бортах над трибунами спрятаны ссылки на проекты СКТО. Здесь откроются найденные тобой рисунки.':
   'Прибор на стойке стоит '+Season.price+' монет. Возьми его в руки. В радиусе 15 м он подаст сигнал. Чем ближе находка, тем чаще он звучит.');
  if(g.start!==0)add('small','Убери снег, подойди к находке пешком и нажми «Подобрать».')
 }
 for(const g of groups){
  g.button=add('button',g.name,nav);
  add('span',ids(g).filter(here).length+'/'+ids(g).length,g.button);
  g.button.onclick=()=>page(g)
 }
 page(groups.find(g=>ids(g).includes(recent))||groups[0],recent)
}
if(typeof module!=='undefined')module.exports={filmCue,renderAlbum};
