'use strict';
// A job stays in its original slot until delivery. Phase 4 is the ironing queue.
const Orders=(()=>{
 const T=Town,d=T.d;
 const labels={wash:'ซัก → พับ',both:'ซัก → รีด → พับ',iron:'รีด → พับ'};
 const queue=()=>[state.work,state.other].filter(j=>j?.phase===4);
 const name=j=>'คุณ'+people[T.guest(j)];
 const title=j=>labels[j.service]||labels.wash;
 const fee=j=>(j.service==='iron'?Math.round(garments[j.idx].pay*.62):garments[j.idx].pay)
   +((j.service==='both'||j.service==='iron')?Press.types[j.idx].pay:0)+bonus();
 const total=j=>fee(j)+(j.extra||0)+(j.pressBonus||0);
 // Shuffle once per three eligible customers. Save the offer before showing it.
 function prepare(){
  const j=T.counter();if(!j||j.phase||j.service)return;
  if(T.level()<Press.types[j.idx].lv)j.service='wash';
  else{
   if(!d.routes?.length)d.routes=Object.keys(labels);
   j.service=d.routes.splice(Math.floor(Math.random()*d.routes.length),1)[0]
  }
  save()
 }
 function ticket(){
  const j=state.work;if(j.phase!==0||!state.opened)return;
  prepare();
  show('ใบรับงาน #'+badge(j.serial),'<div class="buyer">'+person(T.guest(j))+'<span>'+name(j)+'<b>'+title(j)+'</b></span></div>'+
   '<div class="townHero"><img src="'+preview(garments[j.idx])+'"><b>'+garments[j.idx].name+'</b>ค่าบริการ '+fee(j)+' เหรียญ + ทิปตามดาว</div>'+
   '<p>รับเงินเมื่อพับเสร็จแล้วส่งคืนลูกค้า</p>'+btn('take',j.service==='iron'?'รับและส่งไปรีด':'รับไปซัก',j.service==='iron'?'iron':'basket','green'),'town')
 }
 function dispatch(j){
  j.phase=4;j.collected=true;
  j.press={idx:j.idx,heat:-1,clean:[],pct:0};
  note('ส่งผ้าของ'+name(j)+' ไปห้องรีดแล้ว',2300)
 }
 function take(){
  if(dialog!=='town'||state.work.phase!==0||!state.work.service)return;
  closeDialog();
  if(state.work.service==='iron')dispatch(state.work);
  else state.work.phase=1;
  District.refresh()
 }
 function collect(){
  const j=state.work;if(j.phase!==2||j.collected)return;
  if(j.service==='both'&&!j.pressed)dispatch(j);
  else j.collected=true
 }
 function desk(){
  const q=queue(),j=q[0],fold=state.work.pressed&&state.work.phase===2;
  const ref=[2.24,2.64,.65];
  if(d.iron)return ['pressdesk','รีดต่อ','iron','งานค้างจากร้านเดิม',garments[d.iron.idx].name,ref];
  if(!j)return ['to:wash',fold?'ไปพับผ้า':'กลับร้าน','wash',fold?'รีดเสร็จแล้ว':'ยังไม่มีคิวรีด',fold?'กลับไปพับที่ร้านซักผ้า':'รับงานที่เคาน์เตอร์ร้านซักผ้า',[.04,1.66,3.07]];
  return ['pressdesk',q.length>1?'เลือกคิว':j.press.clean.length?'รีดต่อ':'เริ่มรีด','iron','คิวรีด '+q.length+' ชิ้น',name(j)+' · '+garments[j.idx].name,ref]
 }
 function progress(j){
  const steps=[['basket','รับผ้า']];
  if(j.service!=='iron')steps.push(['wash','ซัก']);
  if(j.pressed)steps.push(['iron','รีด']);
  steps.push(['shirt','พับผ้า'],['pack','ส่งคืน']);
  return steps.map(([ic,str],i)=>'<span class="stage '+(i===steps.length-2?'active':i<steps.length-2?'past':'')+'">'+icon(ic)+'<b>'+str+'</b>'+(i<steps.length-2?icon('check'):'')+'</span>').join('<i></i>')
 }
 return {prepare,ticket,take,collect,fee,total,title,name,progress,queue,desk}
})();
const Thanks=(()=>{
 const variants=[
  [],
  [['😅','รอบหน้าขอเนี๊ยบอีกนิดนะ','tilt'],['🤔','ขอเช็กรอยพับนิดนึง','look']],
  [['😊','ขอบคุณนะเหมียว','nod'],['🙂','เรียบร้อยดีจัง','wave']],
  [['😍','พับสวยมากเลย!','hop'],['🥰','ประทับใจที่สุด!','cheer'],['🤩','เนี้ยบทุกมุมเลย!','dance']]
 ];
 let live=null;
 function play(){
  const n=Math.max(1,grade(score())),list=variants[n];
  const [face,line,pose]=list[Math.floor(Math.random()*list.length)];
  live={pose,start:performance.now(),n};busy=true;arrival=0;
  const bubble=$('reaction');bubble.innerHTML='<em>'+face+'</em> '+line;
  bubble.hidden=false;$('game').classList.add('reacting');
  Journal.income();save();wallet();
  beep(n===3?[660,784,988,1318]:n===2?[587,740,880]:[523,494],.098);
  if(n===3)party();
  setTimeout(()=>{
   live=null;busy=false;bubble.hidden=true;$('game').classList.remove('reacting');
   scene();roomUI()
  },1880)
 }
 function pose(now){
  if(!live)return null;
  const t=clamp((now-live.start)/1740),p=live.pose;
  const pulse=Math.sin(Math.PI*t),beat=Math.sin(Math.PI*t*5)*pulse;
  const arm=p==='wave'?1.55*pulse+.24*beat:p==='cheer'?1.94*pulse+.34*beat:p==='hop'||p==='dance'?1.15*pulse+.52*beat:0;
  return {
   arms:arm,one:p==='wave',lift:p==='hop'?.32*Math.abs(beat):p==='dance'?.11*Math.abs(beat):0,
   lean:p==='tilt'?-.23*pulse:p==='dance'?beat*.19:p==='wave'?.1*pulse:0,
   bow:p==='nod'?.32*Math.abs(beat):p==='look'?.36*pulse:0,turn:p==='look'?.18*beat:0,
   gift:clamp(t*4)
  }
 }
 function point(project){
  const [x,y]=project([-1.867,2.94,2.749]);
  $('reaction').style.left=clamp(x,108,innerWidth-108)+'px';
  $('reaction').style.top=clamp(y,110,innerHeight*.8)+'px'
 }
 return {play,pose,point,get active(){return !!live}}
})();
