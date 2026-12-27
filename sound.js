function createAudio(){
 let ac,master,seq=0,next=0,noise,enabled=false;
 function tone(f,d,g=.04,delay=0){
  if(!enabled)return;
  const t=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();
  osc.type='sine';osc.frequency.value=f;
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(g,t+.04);
  gain.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+d+.03)
 }
 function rustle(freq=.8,d=.18,vol=.09){
  if(!enabled)return;
  const t=ac.currentTime,src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
  src.buffer=noise;filter.type='lowpass';filter.frequency.value=(600+Math.random()*800)*freq;
  src.playbackRate.value=.5+Math.random()*.42;
  src.connect(filter);filter.connect(g);g.connect(master);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.start();src.stop(t+d)
 }
 function enable(on){
  try{
   if(on&&!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=.69;master.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   }
   if(!ac)return false;
   if(!on)stopPulse();
   if(on)ac.resume().catch(()=>{});else ac.suspend().catch(()=>{});
   enabled=on;
  }catch{enabled=false}
  return enabled
 }
 const music=[[146.83,220,277.18,329.63],[123.47,185,220,293.66],[98,146.83,220,246.94],[110,164.81,246.94,329.63]];
 function tick(){
  if(!enabled||ac.currentTime<next)return;
  const notes=music[Math.floor(seq/8)%4],n=[2,3,1,2,3,2,1,3][seq%8];
  if(seq%8===0)notes.forEach((f,i)=>tone(f,6.6,.038,i*.085));
  if(seq%8!==7)tone(notes[n]*(seq%4===0?2:1),3.7,.031);
  seq=(seq+1)%32;next=ac.currentTime+.81
 }
 // Quiet filtered gusts, capped independently of the size of the fleet.
 function air(kind,distance=0){
  if(kind==='mini'){if(distance<12)rustle(.5,.29,.028*(1-distance/12));return}
  if(kind==='dryer')rustle(.39,.46,.046);
  else rustle(.56,.36,.056)
 }
 let wind=0,talk=0,lastTap=-1;
 function film(mode,t,line){
  if(!enabled)return;
  const now=ac.currentTime,intro=mode==='intro';
  const outside=intro?t<6||t>=30:t<4;
  if(outside&&now>=wind){
   rustle(.48,.93,intro&&t<6?.048+t*.029:.1);wind=now+.34
  }
  const tap=intro&&t>=7.37&&t<16.1?Math.floor((t-7.37)/.55):-1;
  if(tap!==lastTap&&tap>=0)tone(689+(tap%4)*52,.145,.028);
  lastTap=tap;
  const laughter=intro&&t>17.15&&t<18.62;
  if(now<talk)return;
  if(intro&&t>=50.6&&t<51.2){rustle(.94,.59,.19);talk=now+.6;return}
  if(!intro&&t>9.14&&t<9.5){rustle(.3,.48,.21);talk=now+.64;return}
  if(!line&&!laughter)return;
  const tv=line?.[2]==='Вести Тулы',low=line?.[2]==='Смотритель';
  const d=Math.min(.09+Math.random()*.09,(line?.[1]??18.62)-t);
  if(d<.047)return;
  const voice=ac.createOscillator(),vowel=ac.createBiquadFilter(),env=ac.createGain();
  voice.type='triangle';const f=(laughter?219:low?101:tv?147:174)*(1+Math.random()*.23);
  voice.frequency.value=f;voice.frequency.linearRampToValueAtTime(f*(laughter?.74:.93+.16*Math.random()),now+d);
  vowel.type='bandpass';vowel.frequency.value=(tv?495:370)+Math.random()*245;vowel.Q.value=1.27;
  env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(tv?.12:.16,now+.03);
  env.gain.linearRampToValueAtTime(0,now+d);voice.connect(vowel);vowel.connect(env);env.connect(master);
  voice.start(now);voice.stop(now+d);talk=now+d+(Math.random()<.25?.1:.019)
 }
 let ping;
 function stopPulse(){
  if(!ping)return;
  const now=ac.currentTime;
  ping.gain.cancelScheduledValues(now);ping.gain.setTargetAtTime(0,now,.008);ping=null
 }
 function pulse(volume){
  if(!enabled||volume<=0)return;
  const t=ac.currentTime,osc=ac.createOscillator(),gain=ac.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(425,t);osc.frequency.linearRampToValueAtTime(395,t+.17);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.035);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.19);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+.21);ping=gain
 }
 return {enable,tick,tone,rustle,air,film,pulse,stopPulse}
}
