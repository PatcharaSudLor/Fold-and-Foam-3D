'use strict';
const Journal=(()=>{
 Object.assign(state,{music:true,volume:44,hat:0,closet:[],paint:0,swatches:[],stamps:{},daily:0,bounties:0,...state});
 const day=()=>Math.floor(state.orders/3)+1,season=()=>Math.floor((day()-1)/7)%4,year=()=>Math.floor((day()-1)/28)+1;
 const seasonNames=['ใบไม้ผลิ','หน้าร้อน','ใบไม้ร่วง','หน้าหนาว'];
 const seasons=['ฤดูใบไม้ผลิ','ฤดูร้อน','ฤดูใบไม้ร่วง','ฤดูหนาว'];
 const condition=[
  ['ส่งผ้าให้ลูกค้า 3 ชิ้น',3,()=>true],
  ['ซักตรงจังหวะหรือรีดเรียบ 100% รวม 2 งาน',2,()=>state.work.extra===10||state.work.pressBonus===8],
  ['พับได้อย่างน้อย 2 ดาว 3 ชิ้น',3,()=>grade(score())>=2],
  ['พับได้ 3 ดาว 2 ชิ้น',2,()=>grade(score())===3],
  ['พับอย่างน้อย 1 ชิ้นโดยปิดไกด์ทุกขั้น',1,()=>!state.help&&!state.work.guided],
  ['ได้ 90 คะแนนขึ้นไป 2 ชิ้น',2,()=>score()>=90],
  ['ซักตรงจังหวะหรือรีดครบ พร้อมพับ 3 ดาว',1,()=>(state.work.extra===10||state.work.pressBonus===8)&&grade(score())===3]
 ];
 const quest=()=>condition[(day()-1)%7];
 const looks=[
  ['มิ้นต์คลาสสิก',0,0,'#ffedc8','#539b83','#f18978','#64bcb5'],
  ['ร้านขนมพีช',4,480,'#ffe5d2','#cf7477','#addfd1','#eb9990'],
  ['ทะเลใส',8,780,'#d6f5fb','#4787a7','#ffd26e','#7599cb'],
  ['ลาเวนเดอร์',12,1190,'#f8e2ff','#9476b6','#f6a298','#b893c8'],
  ['ชานมคาราเมล',16,1750,'#ffeac1','#8b5a41','#ebb248','#df8a4c']
 ];
 const theme=()=>state.paint?looks[state.paint]:null;
 const hats=[['ลุคเดิม',0,0],['โบพีช',3,65],['หมวกคัสตาร์ด',8,130],['ดอกเดซี่',15,230],['หมวกแม่มด',21,370],['ต้นอ่อน',32,540],['หมวกไหมพรม',45,700],['โบเชอร์รี',63,900],['มงกุฎเหมียว',84,1200]];
 const colors=['#ffc57b','#ff9278','#ffc03d','#7bd2bd','#c493dd','#89ad51','#65c3e0','#e64859','#ffd043'];
 const isOpen=g=>g.day?day()>=g.day:g.tier<=state.tier;
 const available=()=>garments.filter(isOpen);
 function pick(){
  const list=available().filter(g=>g!==item()&&g!==garments[state.other?.idx]);
  const unlock=list.find(g=>g.day===day()&&state.orders%3===0);
  const weight=g=>state.stamps[g.id]?.count||0;
  const low=Math.min(...list.map(weight));
  const options=list.filter(g=>weight(g)===low);
  const next=unlock||options[(state.orders*7+day()*3+season())%options.length];
  state.work=fresh(garments.indexOf(next),0);state.work.serial=++state.serial;
  if(state.other&&Town.guest(state.work)===Town.guest(state.other))state.work.guest=(Town.guest(state.other)+1)%people.length
 }
 function income(){
  const g=item(),n=grade(score()),rec=state.stamps[g.id]||{count:0,best:0};
  const firstGold=rec.best<3&&n===3;
  rec.count++;rec.best=Math.max(rec.best,n);state.stamps[g.id]=rec;
  const [,goal,test]=quest();
  const done=goal>state.daily&&test()&&++state.daily===goal;
  const add=done?45:0;
  if(done)state.bounties++;
  const base=revenue(),xpText=Town.gain(25);
  state.cash+=base+add;state.stars+=n;state.orders++;
  if(state.orders%3===0)state.daily=0;
  const newHat=hats.find((h,i)=>i&&h[1]===state.orders);
  const opened=garments.find(g=>g.day===day()&&state.orders%3===0);
  pick();
  const news=state.orders===1?'ซ่อมร้านได้แล้ว':opened?'รับงาน'+opened.name+'ได้แล้ว':newHat?'ปลดล็อก '+newHat[0]:state.orders%3===0?'วันที่ '+day()+' · '+seasons[season()]:firstGold?'ตรา 3 ดาวดวงใหม่':'ส่งคืนเรียบร้อย';
  note(icon('coin')+' +'+base+(add?' • ภารกิจ +45':'')+'<br>'+news+xpText,3100)
 }
 const label=()=>'<b>วันที่ '+day()+'<span class="seasonTitle"> · '+seasonNames[season()]+'</span></b><span><em>'+roomNames[state.room]+' · </em>'+(state.opened?(state.orders%3)+'/3 งาน':'ปิดอยู่')+'</span>';
 const medals=()=>Object.values(state.stamps).filter(r=>r.best===3).length;
 function studio(){
  show('สีสันของร้าน','<p>ปลดล็อกด้วยตรา 3 ดาวของผ้าแต่ละแบบ<br>สะสมแล้ว '+medals()+' / 16 แบบ · มี '+state.cash+' เหรียญ</p><div class="hatList">'+looks.map(([t,k,price,wall,wood,rug],i)=>{
   const has=!i||state.swatches.includes(i),active=state.paint===i,locked=medals()<k;
   return '<div><i style="border:2px solid #935f42;background:linear-gradient(125deg,'+wall+' 35%,'+wood+' 36% 67%,'+rug+' 68%)"></i><b>'+t+'</b>'+btn('paint-'+i,active?'ใช้อยู่':has?'เลือก':locked?k+' ตรา':price,!has&&!locked?'coin':'','small '+(!active&&!locked?'green':''),active||locked||!has&&state.cash<price)+'</div>'
  }).join('')+'</div>'+btn('renovate','กลับไปปรับปรุงร้าน','paint'),'journal')
 }
 function paint(i){
  if(!looks[i]||medals()<looks[i][1]||state.room<2)return;
  if(i&&!state.swatches.includes(i)){
   if(state.cash<looks[i][2])return;
   state.cash-=looks[i][2];state.swatches.push(i)
  }
  state.paint=i;save();closeDialog();scene();roomUI();party();note(looks[i][0])
 }
 function panel(page='today'){
  const [text,goal]=quest(),n=state.daily;
  let body='';
  if(page==='today'){
   body=`<div class="journalDay season${season()}"><h3>วันที่ ${day()} · ${seasons[season()]} ปีที่ ${year()}</h3>
    <b>ส่งผ้าแล้ว ${state.orders%3} จาก 3 ชิ้นวันนี้</b>
    <div class="seasons">${seasonNames.map((s,i)=>'<span class="'+(season()===i?'selected':'')+'">'+s+'</span>').join('')}</div></div>
    <div class="jobGoal"><b>${text}</b><progress max="${goal}" value="${n}"></progress>
    <span>${n>=goal?'สำเร็จแล้ว · รับ 45 เหรียญแล้ว':n+' / '+goal+' · รางวัล 45 เหรียญ'}</span></div>
    <p>ส่งครบ 3 ชิ้นจะขึ้นวันใหม่และเปลี่ยนภารกิจ<br>ฤดูกาลเปลี่ยนทุก 7 วัน เล่นต่อได้ทุกปี</p>
    <div class="records">ส่งแล้ว ${state.orders} งาน · สำเร็จ ${state.bounties} ภารกิจ · ${state.stars} ดาว</div>`;
  }else if(page==='album'){
   body='<p>สะสมตราด้วยการส่งงาน 3 ดาว · '+medals()+' / '+garments.length+' แบบ</p><div class="stampGrid">'+garments.map(g=>{
    const s=state.stamps[g.id];
    return '<div class="'+(s?.best===3?'goldStamp':'')+'"><img src="'+preview(g)+'"><b>'+g.name+'</b>'+(s?stars(s.best):'<small>'+(isOpen(g)?'ยังไม่ได้ส่ง':g.day?'วันที่ '+g.day:'ร้านระดับ '+(g.tier+1))+'</small>')+'</div>'
   }).join('')+'</div>'
  }else{
   body='<p>ส่งผ้าเพื่อปลดล็อกของแต่งตัว แล้วใช้เหรียญซื้อให้เหมียว</p><div class="hatList">'+hats.map(([t,k,price],i)=>{
    const has=!i||state.closet.includes(i),active=state.hat===i,locked=state.orders<k;
    return '<div><i style="background:'+colors[i]+'">'+icon('logo')+'</i><b>'+t+'</b>'+btn('wear-'+i,active?'ใส่อยู่':has?'สวม':locked?k+' งาน':price,!has&&!locked?'coin':'','small '+(!active&&!locked?'green':''),active||locked||!has&&state.cash<price)+'</div>'
   }).join('')+'</div><div class="summary">'+icon('coin')+' '+state.cash+' เหรียญ · ส่งแล้ว '+state.orders+' งาน</div>'
  }
  show('สมุดของเหมียว','<div class="programs journalTabs">'+[['today','วันนี้'],['album','ตราดาว'],['looks','แต่งตัว']].map(([v,t])=>btn('log-'+v,t,'',v===page?'green':'')).join('')+'</div>'+body,'journal')
 }
 function wear(i){
  if(!hats[i]||state.orders<hats[i][1])return;
  if(i&&!state.closet.includes(i)){
   if(state.cash<hats[i][2])return;
   state.cash-=hats[i][2];state.closet.push(i)
  }
  state.hat=i;save();closeDialog();scene();roomUI();beep([659,784,988]);note(hats[i][0])
 }
 function foliage(){
  return [null,['#51a592','#77b152','#409379','#94bf50','#a1c555'],['#f9a453','#cf6747','#f6b040','#e97848','#ffa478'],['#8bb7bd','#bcd6ce','#ebeee2','#99cbc5','#c9e1eb']][season()]
 }
 return {panel,wear,income,studio,theme,paint,label,available,season,day,foliage}
})();
ico.journal='<rect x="16" y="14" width="68" height="76" rx="10" fill="#fb9975" stroke-width="5"/><path d="M29 16V86M14 31H22M14 51H22M14 70H22" fill="none" stroke-width="6"/><path d="M56 30L63 44L78 46L67 57L70 73L56 65L42 73L45 57L35 46L50 44Z" fill="#ffe291" stroke-width="4"/>';