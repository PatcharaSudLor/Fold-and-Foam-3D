'use strict';
const Shift=(()=>{
 // One real second per shop minute. Offline time only advances the real-time systems.
 const duration=600000;
 const freshDay=number=>({number,ms:0,jobs:0,opening:state.cash,ledger:{},closed:false});
 state.shift??={...freshDay(1+Math.floor(state.orders/3)),jobs:state.orders%3};
 const categories={service:'ซัก รีด พับ และทิป',reward:'โบนัสภารกิจ',clothes:'ขายเสื้อผ้า',flowers:'ขายดอกไม้',supply:'ซื้อเสื้อผ้า',seeds:'ซื้อเมล็ด',upgrade:'ปรับปรุงร้านและสวน',decor:'ของตกแต่งและเครื่องแต่งตัว'};
 let previous=performance.now(),savedAt=0,lastSky='',lastTime='',dusk=0;
 const date=()=>state.shift.number;
 const night=()=>state.shift.closed;
 const minutes=()=>480+Math.floor(state.shift.ms/1000);
 const time=()=>[Math.floor(minutes()/60),minutes()%60].map(n=>String(n).padStart(2,'0')).join(':');
 const clock=()=>'<button data-do="accounts" id="dayClock" aria-label="เวลาและบัญชีวันนี้"><i></i><strong>'+time()+'</strong></button>';
 function book(category,amount){
  const l=state.shift.ledger;
  l[category]=(l[category]||0)+amount;
  state.cash+=amount
 }
 const money=n=>n.toLocaleString('en-US');
 function report(){
  const d=state.shift,closed=night(),rows=Object.entries(d.ledger);
  const sum=values=>values.reduce((a,[k,n])=>a+n,0);
  const earned=sum(rows.filter(([,n])=>n>0)),spent=-sum(rows.filter(([,n])=>n<0)),net=earned-spent;
  const carry=[state.work,state.other].filter(j=>j?.phase>0).length;
  const lines=rows.filter(([,n])=>n).map(([k,n])=>'<div><span>'+categories[k]+'</span><b class="'+(n>0?'credit':'debit')+'">'+(n>0?'+':'')+money(n)+'</b></div>').join('');
  const head='<div class="receiptHead">FOLD &amp; FOAM　·　<span id="receiptTime">'+time()+'</span></div>';
  const totals='<div class="totals"><span>รายรับ<b class="credit">+'+money(earned)+'</b></span><span>รายจ่าย<b class="debit">−'+money(spent)+'</b></span></div>';
  const ledger='<section class="ledger">'+lines+'<div class="net"><b>สุทธิวันนี้</b><b class="'+(net>=0?'credit':'debit')+'">'+(net>0?'+':'')+money(net)+'</b></div><div><span>ยอดต้นวัน</span><b>'+money(d.opening)+'</b></div><div><span>เงินคงเหลือ</span><b>'+money(state.cash)+'</b></div></section>';
  const tally='<p>ส่งคืนแล้ว '+d.jobs+' งาน'+(carry?' · '+(closed?'เก็บไว้ทำพรุ่งนี้ ':'กำลังทำ ')+carry+' งาน':'')+'</p>';
  const controls=closed?btn('tomorrow','เริ่มวันที่ '+(d.number+1)+' · 08:00','shop','green'):'<small>ร้านปิด 18:00 น. · งานที่รับไว้ทำต่อได้วันถัดไป</small><footer>'+btn('close','กลับไปเล่น','play','green')+'</footer>';
  show((closed?'สรุปปิดร้าน':'บัญชีวันนี้')+' · วันที่ '+d.number,head+totals+ledger+tally+controls,closed?'closing':'accounts');
  if(closed){$('modal').querySelector('[data-do=close]').remove();$('modal').querySelector('[data-do=tomorrow]').focus({preventScroll:true})}
 }
 function closeDay(){
  if(busy||drag||practice||mode==='menu')return;
  if(dialog&&dialog!=='closing')closeDialog();
  if(mode==='table')setMode('shop');
  paws.cancel();orbit=null;state.opened=false;state.shift.closed=true;
  // An unaccepted quote expires. The laundry and press queues are left intact.
  for(const j of [state.work,state.other])if(j?.phase===0)delete j.service;
  save();scene();roomUI();sky();beep([659,523,392],.18);report()
 }
 function tomorrow(){
  if(!night()||dialog!=='closing')return;
  state.shift=freshDay(date()+1);state.daily=0;state.opened=true;
  closeDialog();previous=performance.now();lastTime='';
  if(Town.d.zone!=='wash')District.visit('wash');
  else{entry=previous;District.refresh()}
  sky();const g=garments.find(g=>g.day===date());
  note('อรุณสวัสดิ์ · วันที่ '+date()+(g?' · ปลดล็อก'+g.name:''),2500);
  beep([523,659,784,1046],.11)
 }
 const palette=[
  [480,[119,195,222],[255,235,192],[255,206,148]],
  [680,[82,181,228],[165,224,238],[255,245,196]],
  [860,[98,181,231],[200,231,239],[255,236,175]],
  [952,[110,147,211],[255,187,151],[255,218,126]],
  [1015,[116,99,184],[255,134,132],[255,190,83]],
  [1060,[83,76,156],[225,104,147],[255,161,84]],
  [1080,[59,54,125],[173,84,153],[255,132,82]]
 ];
 function sky(){
  const t=mode==='menu'?600:480+state.shift.ms/1000,mark=mode+Math.floor(t*3)+'-'+innerWidth;
  if(mark===lastSky)return;lastSky=mark;
  const i=palette.findIndex((p,i)=>i>0&&p[0]>=t),a=palette[i-1],b=palette[i],f=(t-a[0])/(b[0]-a[0]);
  const mix=k=>'rgb('+a[k].map((v,j)=>Math.round(v+(b[k][j]-v)*f)).join(',')+')';
  const style=$('village').style;
  dusk=clamp((t-863)/217);dusk=dusk*dusk*(3-2*dusk);
  style.setProperty('--zenith',mix(1));style.setProperty('--rose',mix(2));style.setProperty('--gold',mix(3));
  style.setProperty('--sundown',dusk.toFixed(4));
  const mobile=innerWidth/innerHeight<.91;
  style.setProperty('--sunX',(mobile?78-9*dusk:24+10*dusk)+'%');
  style.setProperty('--sunY',(mobile?-7+30*dusk:-12+34*dusk)+'%')
 }
 function tick(now){
  const delta=Math.max(0,now-previous);previous=now;
  const d=state.shift;
  if(mode!=='menu'&&state.opened&&!practice&&!document.hidden&&!d.closed){
   d.ms=Math.min(duration,d.ms+delta);
   if(d.ms>=duration-30000&&d.ms<duration-4000&&!d.warned&&!busy&&!dialog&&!drag){
    d.warned=true;
    note('ใกล้ปิดร้าน 18:00 น. · งานค้างทำต่อพรุ่งนี้ได้',3800);
    beep([659,523],.12)
   }
   if(now-savedAt>5000){save();savedAt=now}
  }
  if(d.ms>=duration&&!d.closed){closeDay();return}
  if(d.closed&&mode==='shop'&&dialog!=='closing'){report();return}
  if(mode==='shop'&&lastTime!==time()){
   const el=document.querySelector('#dayClock strong');
   if(el)el.textContent=time();if(dialog==='accounts')$('receiptTime').textContent=time();lastTime=time()
  }
  sky()
 }
 document.addEventListener('visibilitychange',()=>{previous=performance.now();if(document.hidden)save()});
 window.addEventListener('pagehide',save);
 return {date,night,clock,tick,book,report,tomorrow,sky,get dusk(){return dusk}}
})();
const Market=(()=>{
 const d=state.town;
 const period=60000;
 let tab='seed',lastSecond=0;
 function restock(){
  const now=Date.now();
  if(d.market&&now<d.market.next)return false;
  const roll=list=>{
   const qty=list.map(()=>Math.random()<.29?0:1+Math.floor(Math.random()*5));
   const open=qty.map((_,i)=>i).filter(i=>list[i][1]<=Town.level());
   if(open.length>1&&!open.some(i=>qty[i]))qty[open[Math.floor(Math.random()*open.length)]]=2;
   return qty
  };
  d.market={seed:roll(Town.flora),cloth:roll(Town.catalog),next:d.market?now+period-(now-d.market.next)%period:now+period};
  save();return true
 }
 function stock(seed,i){restock();return d.market[seed?'seed':'cloth'][i]||0}
 function take(seed,i){
  if(!stock(seed,i))return false;
  d.market[seed?'seed':'cloth'][i]--;return true
 }
 function header(section){
  tab=section;restock();
  return '<div class="marketClock">ตลาดเติมของทุก 1 นาที <b id="marketCount">'+Town.time(d.market.next)+'</b></div>'
 }
 function tick(){
  if(dialog!=='computer'){if(d.market&&Date.now()>=d.market.next)restock();return}
  if(restock()){Desk.open(tab);note('ของรอบใหม่มาถึงแล้ว',1400)}
  const n=Town.time(d.market.next);
  if(n!==lastSecond&&$('marketCount')){$('marketCount').textContent=n;lastSecond=n}
 }
 return {header,tick,stock,take}
})();