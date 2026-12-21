'use strict';
// These programs belong to the game's machine. The tag on each item is the clue.
const Laundry=(()=>{
 const programs=['ถนอมผ้า','ปกติ','ผ้าหนา'];
 const cycle=g=>['jeans','towel','blanket','jog','hood'].includes(g.id)?2:['tank','shirt','scarf','sweater','cardi','zip','skirt'].includes(g.id)?0:1;
 let hold=null,origin=0;
 const ready=()=>dialog==='laundry'&&state.work.phase===1&&!state.work.washEnd;
 const needle=now=>(1-Math.cos((now-origin)*Math.PI/1400))/2;
 function tick(now){
  if(ready()&&state.work.program&&$('needle'))$('needle').style.left=needle(now)*100+'%'
 }
 function open(){
  const j=state.work,g=garments[j.idx],c=cycle(g),step=j.program?3:j.loaded?2:1;
  if(j.phase!==1||j.washEnd)return;
  const tips=['ลากผ้าเข้าไปในถัง หรือแตะที่ผ้า','เลือกโปรแกรมตามป้ายผ้า','กดเริ่มซักเมื่อเข็มอยู่ในแถบสีเขียว'];
  show('เครื่องซักอบ',`<div class="washSteps">${['ใส่ผ้า','เลือกโปรแกรม','เริ่มซัก'].map((s,i)=>'<span class="'+(i+1<=step?'lit':'')+'">'+(i+1<step?'✓':i+1)+' '+s+'</span>').join('')}</div>
   <div class="washing ${j.loaded?'loaded':''}">
    <div class="cabinet"><div class="lights"><b></b><b></b><b></b><i>0:0${[8,5,3][state.machine]}</i></div>
    <div class="port" id="door"><div class="spin">${j.loaded?'<img src="'+preview(g)+'">':icon('basket')}</div></div>
    <div class="lid"></div></div>
    <div class="tray">
     <div class="tag"><b>${g.name}</b><small>ป้ายผ้า · ${programs[c]}</small></div>
     ${j.loaded?'<div class="inTub">'+icon('check')+'ใส่ผ้าแล้ว</div>':'<button data-do="load" aria-label="ใส่ผ้า" id="bundle"><img draggable="false" src="'+preview(g)+'"></button>'}
    </div></div>
    <div id="careHint" aria-live="polite">${tips[step-1]}</div>
    <div class="programs">${programs.map((s,i)=>btn('cycle-'+i,s,'',j.program===i+1?'green':'',!j.loaded)).join('')}</div>
    <div class="timing ${j.program?'on':''}"><div class="meter"><i id="needle"></i></div><small>ตรงจังหวะ +10 เหรียญ · พลาดก็ซักได้</small></div>
    ${btn('startwash','เริ่มซัก','play','green',!j.program)}`,'laundry');
  origin=performance.now();
  if(!j.loaded)grip()
 }
 function grip(){
  const item=$('bundle'),door=$('door');
  item.onpointerdown=e=>{
   if(hold||e.button!==0)return;
   hold={x:e.clientX,y:e.clientY,id:e.pointerId};item.setPointerCapture(e.pointerId);item.classList.add('held')
  };
  item.onpointermove=e=>{
   if(hold?.id!==e.pointerId)return;
   const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
   item.style.transform='translate('+dx+'px,'+dy+'px) rotate(-7deg)';door.classList.toggle('target',inside(e))
  };
  function inside(e){const r=door.getBoundingClientRect();return Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<r.width*.71}
  item.onpointerup=e=>{
   if(hold?.id!==e.pointerId)return;
   const tap=Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<9;
   hold=null;if(tap||inside(e))put();
   else{item.classList.remove('held');item.style.transform='';$('careHint').textContent='ลองวางผ้าตรงกลางถังอีกครั้ง'}
  };
  item.onclick=e=>{if(e.detail!==0)e.stopPropagation()};
  item.onlostpointercapture=()=>{hold=null;item.classList.remove('held');item.style.transform='';door.classList.remove('target')};
 }
 function put(){
  if(!ready()||state.work.loaded)return;
  hold=null;state.work.loaded=true;save();beep([523,659]);scene();open()
 }
 function chooseCycle(i){
  if(!ready()||!state.work.loaded)return;
  if(i!==cycle(item())){
   state.work.program=0;save();open();$('careHint').textContent='ดูป้ายอีกทีนะ ชิ้นนี้ใช้โปรแกรม'+programs[cycle(item())];beep([370,330]);return
  }
  state.work.program=i+1;save();beep([659,784]);open()
 }
 function start(){
  if(!ready()||!state.work.program)return;
  const j=state.work,hit=Math.abs(needle(performance.now())-.5)<=.154;
  j.extra=hit?10:0;j.started=Date.now();j.washEnd=j.started+[8000,5000,3000][state.machine];
  save();beep(hit?[523,784,1046]:[523,659],.105);
  $('careHint').textContent=hit?'พอดีเลย! โบนัสส่งคืน +10 เหรียญ':'กำลังซักและอบผ้า';
  $('modal').classList.add('spinning');
  $('modal').querySelectorAll('.programs button,[data-do=startwash]').forEach(b=>b.disabled=true);
  const m=$('modal').querySelector('.washing');scene();roomUI();
  setTimeout(()=>{if(dialog==='laundry'&&m.isConnected)closeDialog()},1180)
 }
 return {open,tick,put,chooseCycle,start,reset(){hold=null}}
})();