function createControls(onEnter,onExit){
 const el=id=>document.getElementById(id),clamp=IceSim.clamp;
 const defaults={moveSize:100,lookSize:112,moveSense:100,lookSense:125,moveX:0,moveY:0,lookX:0,lookY:0};
 const prefs={...defaults},key='skto.clean-ice.controls.v1';
 let editing=false;
 const sliders=Array.from(document.querySelectorAll('#controls input'));
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data)for(const k in defaults)if(Number.isFinite(data[k]))prefs[k]=clamp(data[k],-1,200)
 }catch{}
 function layout(){
  if(document.body.clientWidth<=document.body.clientHeight)return;
  const w=document.body.clientWidth,h=document.body.clientHeight;
  const inset=parseFloat(getComputedStyle(el('tools')).right)||16;
  const base=clamp(Math.min(h*.27,w*.16),84,151);
  for(const name of ['move','look']){
   const right=name==='look',stick=el(right?'cameraStick':'stick');
   const d=Math.min(h*.37,w*.193,base*prefs[name+'Size']/100);
   const x=clamp(Math.max(w*.05,inset)+w*prefs[name+'X'],Math.max(12,inset*.78),Math.max(inset,w*.33-d));
   const y=clamp(Math.max(24,h*.094)+h*prefs[name+'Y'],Math.max(18,h*.052),Math.max(22,h*.51-d));
   const edge=right?'right':'left';
   Object.assign(stick.style,{width:d+'px',height:d+'px',bottom:y+'px',[edge]:x+'px'});
   if(right){
    const button=el('action'),sz=clamp(Math.min(h*.19,w*.124),62,108);
    Object.assign(button.style,{width:sz+'px',right:(x+d+w*.014)+'px',bottom:Math.min(h*.66-sz,Math.max(y+d*.58,h*.31))+'px'})
   }
  }
 }
 function update(){
  for(const slider of sliders){
    slider.value=prefs[slider.id];prefs[slider.id]=+slider.value;
    slider.nextElementSibling.textContent=slider.value+'%'
  }
  layout()
 }
 for(const slider of sliders)slider.oninput=()=>{prefs[slider.id]=+slider.value;update()};
 for(const name of ['move','look']){
  const right=name==='look',stick=el(right?'cameraStick':'stick');
  let drag;
  stick.addEventListener('pointerdown',e=>{
   if(!editing||drag)return;
   e.preventDefault();stick.setPointerCapture(e.pointerId);
   const r=stick.getBoundingClientRect();
   drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.bottom}
  });
  stick.addEventListener('pointermove',e=>{
   if(!editing||drag?.id!==e.pointerId)return;
   const w=document.body.clientWidth,h=document.body.clientHeight;
   const inset=parseFloat(getComputedStyle(el('tools')).right)||16;
   const origin=document.body.getBoundingClientRect();
   const start=e.clientX-origin.left-drag.x,offset=right?w-start-stick.offsetWidth:start;
   prefs[name+'X']=clamp((offset-Math.max(w*.05,inset))/w,-.04,.23);
   prefs[name+'Y']=clamp((h-e.clientY+origin.top+drag.y-Math.max(24,h*.094))/h,-.06,.27);
   layout()
  });
  for(const evt of ['lostpointercapture','pointerup','pointercancel'])stick.addEventListener(evt,e=>{if(drag?.id===e.pointerId)drag=null})
 }
 const enter=()=>{editing=true;onEnter();update()};
 const exit=()=>{
  editing=false;
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  onExit();layout()
 };
 el('configure').onclick=el('settingsBtn').onclick=enter;
 el('applyControls').onclick=exit;
 el('resetControls').onclick=()=>{Object.assign(prefs,defaults);update()};
 window.addEventListener('arenaresize',layout);
 update();
 return {prefs,exit}
}
