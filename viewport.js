// Follow the visible rectangle even when the host changes its bars without a window resize.
const IceScreen=(()=>{
 const view=window.visualViewport,doc=document.documentElement,body=document.body;
 const full=document.getElementById('full'),pause=document.getElementById('pauseFull'),notice=document.getElementById('screenNotice');
 let handle=0,timer=0,skipAuto=false;
 const active=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const request=doc.requestFullscreen||doc.webkitRequestFullscreen;
 const supported=()=>request&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true);
 function fit(){
  handle=0;
  const w=Math.round(Math.min(innerWidth,view?.width||innerWidth)),h=Math.round(Math.min(innerHeight,view?.height||innerHeight));
  if(!w||!h)return;
  const x=Math.round(view?.offsetLeft||0),y=Math.round(view?.offsetTop||0);
  const old=body.style;
  if(old.width===w+'px'&&old.height===h+'px'&&old.left===x+'px'&&old.top===y+'px')return;
  Object.assign(old,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
  old.setProperty('--u',h/100+'px');
  body.classList.toggle('compact',h<370);
  body.classList.toggle('low',h<290);
  window.dispatchEvent(new Event('arenaresize'))
 }
 function schedule(){if(!handle)handle=requestAnimationFrame(fit)}
 function sync(){
  const label=active()?'Выйти из полного экрана':'На весь экран';
  full.setAttribute('aria-label',label);full.title=label;pause.textContent=label;
  schedule()
 }
 async function screenMode(auto){
  try{
   if(active()){
    if(auto)return;
    skipAuto=true;
    await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   }else{
    if(!supported())throw Error('fullscreen');
    await request.call(doc);
    skipAuto=false
   }
   sync()
  }catch{
   if(!auto){
    notice.textContent='Просмотрщик не разрешил полный экран. Открой ссылку в браузере телефона.';
    notice.hidden=false;clearTimeout(timer);timer=setTimeout(()=>notice.hidden=true,4400)
   }
  }
 }
 async function begin(){
  if(!skipAuto&&supported())await screenMode(true);
  try{await screen.orientation?.lock?.('landscape')}catch{}
 }
 full.onclick=pause.onclick=()=>screenMode(false);
 window.addEventListener('resize',schedule);window.addEventListener('pageshow',schedule);
 view?.addEventListener('resize',schedule);view?.addEventListener('scroll',schedule);
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);
 fit();sync();return {begin}
})();
