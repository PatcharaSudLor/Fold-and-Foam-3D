'use strict';
const Press=(()=>{
 const T=Town,d=T.d,heatNames=['ต่ำ','กลาง','สูง'];
 const types=[1,1,2,2,3,4,5,7,8,6,4,9,1,5,6,8].map((lv,idx)=>({idx,lv,heat:[1,0,1,1,1,1,0,1,0,2,0,0,2,0,0,1][idx],pay:15+lv*4}));
 // Older saves can still finish a standalone job once.
 const active=()=>d.iron||(state.work.phase===4?state.work.press:null);
 function list(){
  if(d.iron){board();return}
  const q=Orders.queue();if(!q.length)return;
  if(q.length===1){start(q[0].serial);return}
  show('คิวที่ห้องรีด',q.map(j=>'<div class="buyer">'+person(T.guest(j))+'<span>'+Orders.name(j)+' · #'+badge(j.serial)+'<b>'+garments[j.idx].name+'</b></span>'+btn('press-'+j.serial,j.press.pct?j.press.pct+'%':'รีด','iron','small green')+'</div>').join(''),'town')
 }
 function start(serial){
  const j=Orders.queue().find(j=>j.serial===serial);
  if(!j||d.zone!=='iron'||d.iron)return;
  if(j===state.other){
   [state.work,state.other]=[state.other,state.work];state.bay=1-state.bay
  }
  District.refresh();board()
 }
 function heat(i){
  const j=active();if(!j||dialog!=='ironGame')return;
  j.heat=i;save();
  $('heatTip').textContent=i===types[j.idx].heat?'กดค้างแล้วลากเตารีดผ่านรอยยับให้ทั่ว':'ยังไม่ตรงป้าย · เลือกความร้อน'+heatNames[types[j.idx].heat];
  document.querySelectorAll('.heat button').forEach((b,k)=>b.classList.toggle('green',i===k));
  if(i===types[j.idx].heat)beep([659,784])
 }
 function board(){
  const j=active(),t=types[j.idx],g=garments[t.idx];
  show('รีด'+g.name,`<div class="ironRead"><span>ป้ายในเกม · ความร้อน${heatNames[t.heat]}</span><b id="smooth"></b></div>
   <div class="programs heat">${heatNames.map((n,i)=>btn('temp-'+i,n,'',j.heat===i?'green':'')).join('')}</div>
   <div id="ironBoard"><canvas id="wrinkle" width="720" height="580"></canvas><i id="sole">${icon('iron')}</i></div>
   <progress id="creaseBar" max="100"></progress>
   <small id="heatTip">${j.heat===t.heat?'กดค้างแล้วลากเตารีดผ่านรอยยับให้ทั่ว':'เลือกความร้อนให้ตรงป้าย แล้วกดลากผ่านรอยยับ'}</small>
   ${btn('turnin','รีดให้เรียบอย่างน้อย 95%','check','green',true)}`,'ironGame');
  const canvas=$('wrinkle'),pen=canvas.getContext('2d'),base=sheet();
  textile(base,g,false,buttons.map((_,i)=>i),1);
  pen.drawImage(base,0,0,720,580);
  const mask=pen.getImageData(0,0,720,580).data;
  const dots=[],step=32-Math.min(7,t.lv);
  for(let y=36;y<565;y+=step)for(let x=36;x<695;x+=step){
   if(mask[(y*720+x)*4+3]>150)dots.push([x,y])
  }
  const smooth=new Set(j.clean),sole=$('sole'),submit=$('modal').querySelector('[data-do=turnin]');
  let pointer=null,last;
  function draw(){
   pen.clearRect(0,0,720,580);pen.drawImage(base,0,0,720,580);
   pen.globalCompositeOperation='source-atop';
   dots.forEach(([x,y],i)=>{
    if(smooth.has(i))return;
    pen.save();pen.translate(x,y);pen.rotate(.85*Math.sin(i*2.13)+.4);
    pen.lineCap='round';
    for(let k=0;k<2;k++){
     pen.strokeStyle=k?'#fffbe5ca':'#71443480';pen.lineWidth=k?3:4;
     pen.beginPath();pen.moveTo(-12,-6);pen.quadraticCurveTo(-4,5,1,0);pen.lineTo(12,6);pen.stroke();pen.translate(0,4)
    }
    pen.restore()
   });
   pen.globalCompositeOperation='source-over';
   if(dots.length-smooth.size<=9)dots.forEach(([x,y],i)=>{if(!smooth.has(i)){pen.beginPath();pen.arc(x,y,18,0,Math.PI*2);pen.lineWidth=3;pen.strokeStyle='#fff';pen.stroke()}});
   j.pct=Math.floor(smooth.size*100/dots.length);$('smooth').textContent='เรียบ '+j.pct+'%';$('creaseBar').value=j.pct;
   submit.disabled=j.pct<95;submit.querySelector('span').textContent=j.pct<95?'รีดให้เรียบอย่างน้อย 95%':d.iron?'ส่งงาน · '+(t.pay+(j.pct===100?8:0))+' เหรียญ':'รีดเสร็จ · เตรียมพับ';
   if(j.pct>=95)$('heatTip').textContent=j.pct===100?'เรียบกริบ! โบนัส 8 เหรียญ':'เก็บวงขาวให้ครบ 100% รับเพิ่ม 8 เหรียญ'
  }
  function dragIron(e){
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*580/r.height;
   sole.style.left=clamp(x/720)*100+'%';sole.style.top=clamp(y/580)*100+'%';
   if(pointer!==e.pointerId||j.heat!==t.heat)return;
   const [u,v]=last||[x,y],dx=x-u,dy=y-v;last=[x,y];
   const before=smooth.size;
   dots.forEach(([a,b],i)=>{
    const f=clamp(((a-u)*dx+(b-v)*dy)/(dx*dx+dy*dy||1));
    if(!smooth.has(i)&&Math.hypot(a-u-dx*f,b-v-dy*f)<47){smooth.add(i);j.clean.push(i)}
   });
   if(before!==smooth.size){
    const pct=j.pct;draw();if(pct<95&&j.pct>=95)beep([659,784,988]);
    if(Math.floor(j.pct/10)>Math.floor(pct/10))save()
   }
  }
  canvas.onpointerdown=e=>{
   if(pointer!==null||e.button!==0)return;
   if(j.heat!==t.heat){$('heatTip').textContent='ตั้งความร้อน'+heatNames[t.heat]+'ก่อนเริ่มรีด';beep([330]);return}
   pointer=e.pointerId;last=null;canvas.setPointerCapture(pointer);sole.classList.add('steam');dragIron(e)
  };
  canvas.onpointermove=dragIron;
  canvas.onlostpointercapture=()=>{pointer=null;sole.classList.remove('steam');save()};
  draw()
 }
 function finish(){
  const j=active();if(!j||j.pct<95||dialog!=='ironGame')return;
  const t=types[j.idx],pay=t.pay+(j.pct===100?8:0);
  d.presses++;party();
  const xp=T.gain(10+Math.min(t.lv,8)*2);
  if(d.iron){Shift.book('service',pay);d.iron=null;Desk.tend('ส่งงานรีด +'+pay+xp);return}
  const w=state.work;w.phase=2;w.pressed=true;w.collected=true;w.pressBonus=j.pct===100?8:0;
  delete w.press;closeDialog();District.refresh();
  show('รีดเสร็จแล้ว','<div class="townHero"><img src="'+preview(garments[w.idx])+'"><b>'+Orders.name(w)+' · เรียบ '+j.pct+'%</b>ค่ารีด '+pay+' เหรียญ'+xp+'</div><p>รวมค่ารีดไว้ในใบงานแล้ว รับเงินตอนส่งผ้าคืน</p>'+btn('go-wash','กลับไปพับผ้า','shirt','green'),'town')
 }
 return {types,list,start,heat,finish}
})();