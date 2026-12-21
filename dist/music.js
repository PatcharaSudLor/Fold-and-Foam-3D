'use strict';
// Original swing waltz, eight bars per phrase. Schedule ahead against the audio
// clock so that rendering a new shop doesn't move a note off its beat.
const Radio=(()=>{
 const changes=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,65],[43,53,57,59,62],
 [36,52,55,59,62],[45,52,55,60,64],[38,53,57,60,64],[43,53,57,60,62],
 [41,53,57,60,64],[41,53,56,60,62],[40,52,55,59,62],[45,52,55,60,64],
 [38,53,57,60,65],[43,53,57,59,62],[36,52,55,59,64],[36,55,57,60,64]];
 const tune=[[72,76,79,0,81,79],[76,0,0,74,71,0],[69,72,77,0,76,0],[74,0,0,0,67,69],
 [71,72,76,0,79,0],[76,0,72,0,69,67],[65,0,69,72,74,0],[0,0,0,0,72,74],
 [76,0,81,0,79,76],[77,0,74,0,72,0],[71,0,67,71,74,76],[72,0,0,69,0,0],
 [69,72,74,0,77,76],[74,0,71,0,67,0],[72,0,0,76,0,74],[72,0,0,0,0,0]];
 let master,delay,input,timer,step=0,when=0,noise;
 const settings=()=>state.music&&mode!=='table'?state.volume/100:state.music?state.volume*.006:0;
 function adjust(){
  if(!master)return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(document.hidden?0:settings(),ctx.currentTime,.075)
 }
 function tone(midi,t,d,v,type='sine',ratio=1){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=type;osc.frequency.value=440*2**((midi-69)/12)*ratio;
  env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(v,t+.019);
  env.gain.exponentialRampToValueAtTime(.00001,t+d);
  osc.connect(env).connect(input);osc.start(t);osc.stop(t+d+.015)
 }
 function bar(i,t){
  const b=Math.floor(i/6)%changes.length,n=i%6,c=changes[b],m=tune[b][n],reply=Math.floor(i/96)%2;
  if(!n){tone(c[0],t,1.72,.218);tone(c[0]+12,t,1,.036)}
  if([0,2,4].includes(n))c.slice(1).forEach((p,j)=>tone(p,t+j*.027,1.42,n===0?.045:.036,'triangle'));
  if(m){
   tone(m,t,1.66,.127);tone(m,t,.95,.037,'sine',2.006);tone(m,t,.43,.014,'sine',3.003);
   if(reply&&n===0)tone(m-12,t+.086,1.47,.045,'triangle')
  }else if(reply&&n===3)tone(c[3]+12,t,1.65,.061);
  if(n===2||n===4){
   const shaker=ctx.createBufferSource(),g=ctx.createGain();
   shaker.buffer=noise;g.gain.value=n===2?.022:.015;shaker.connect(g).connect(input);shaker.start(t)
  }
 }
 function schedule(){
  if(!master||ctx.state!=='running'||!state.music||document.hidden)return;
  if(when<ctx.currentTime)when=ctx.currentTime+.07;
  while(when<ctx.currentTime+.65){
   bar(step,when);when+=(step%2?.434:.566)*60/(mode==='table'?78:88);step++
  }
 }
 function begin(){
  if(!state.music)return;
  try{
   ctx=ctx||new AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(master)return;
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   input=ctx.createBiquadFilter();input.type='lowpass';input.frequency.value=3200;input.connect(master);
   delay=ctx.createDelay();delay.delayTime.value=.243;
   const echo=ctx.createGain();echo.gain.value=.16;input.connect(delay).connect(echo).connect(master);
   const n=Math.floor(ctx.sampleRate*.13);noise=ctx.createBuffer(1,n,ctx.sampleRate);
   const sample=noise.getChannelData(0);for(let j=0;j<n;j++)sample[j]=(Math.random()-.5)*Math.exp(-j/n*6);
   adjust();schedule();timer=setInterval(schedule,125)
  }catch{}
 }
 function panel(){
  show('เสียงในร้าน',`<div class="mix">
   <div>${icon('music')}<b>ดนตรี</b>${btn('bgm',state.music?'เปิด':'ปิด','',state.music?'green':'')}</div>
   <label>ระดับเสียงดนตรี <output>${state.volume}%</output></label>
   <input id="loudness" type="range" min="0" max="100" value="${state.volume}" aria-label="ระดับเสียงดนตรี">
   <div>${icon('sound')}<b>เสียงเอฟเฟกต์</b>${btn('effects',state.sound?'เปิด':'ปิด','',state.sound?'green':'')}</div></div>
   ${btn('close','เรียบร้อย','check','green')}`,'soundMix');
  $('loudness').oninput=e=>{state.volume=+e.target.value;document.querySelector('.mix output').textContent=state.volume+'%';adjust();save()}
 }
 function toggle(key){
  state[key]=!state[key];begin();adjust();save();wallet();panel();if(key==='sound')beep([523,659])
 }
 window.addEventListener('pointerdown',begin,{capture:true});
 window.addEventListener('keydown',begin,{capture:true});
 document.addEventListener('visibilitychange',adjust);
 return {begin,adjust,panel,toggle}
})();
ico.music='<path d="M39 69V23L85 12V58M39 39L85 28" stroke="#744737" stroke-width="9" fill="none"/><ellipse cx="25" cy="73" rx="17" ry="14" stroke-width="6" fill="#55c5b3"/><ellipse cx="71" cy="61" rx="17" ry="14" stroke-width="6" fill="#ffb35e"/>';