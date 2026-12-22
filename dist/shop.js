'use strict';
let mode='menu',practiceFrom='menu',rotation=.53,pitch=.61,zoom=1,orbit=null,projector,arrival=0,shownAt=0,lastTick=-1,lastUi=-1,entry=0,camDirty=true;
const world=$('world');
const roomNames=['ร้านเก่าท้ายซอย','ร้านเล็กแสนสะอาด','ร้านไม้สีมิ้นต์','ร้านโปรดของชุมชน'];
const homeButton=()=>round('home','home','เมนูหลัก');
ico.home='<path d="M10 47L50 14L90 47M22 43V84H41V60H59V84H78V43" fill="none" stroke-width="8"/>';
ico.orbit='<path d="M31 32C-21 49 28 79 75 62Q103 49 73 32M63 47L79 61L68 79" fill="none" stroke-width="7"/><path d="M35 33L50 24L65 33V48L50 55L35 48Z" fill="#65ceae" stroke-width="4"/>';
ico.paint='<path d="M52 41V53H83V18H68" stroke-width="6"/><rect x="9" y="8" width="64" height="31" rx="9" stroke-width="5" fill="#5ac4b0"/><rect x="42" y="54" width="19" height="39" rx="8" fill="#fca16e" stroke-width="5"/><path d="M17 16H56" stroke="#e3fff6" stroke-width="5"/>';
function logotype(){
 const top='M102 111V36Q128 31 155 33 M104 73L142 71 M211 88C212 44 156 45 156 87C156 130 210 129 211 88 M243 26L243 110Q243 118 251 116 M325 27L325 116M324 89C324 46 270 47 270 89C270 129 324 129 324 89';
 const base='M96 225L96 153Q119 148 148 150M99 187L131 185 M204 202C204 161 151 160 151 202C151 246 204 246 204 202 M278 203C278 162 225 161 225 202C225 242 278 243 278 203M280 176V231 M313 230V176M314 203C314 169 355 160 355 196L355 230M355 204C355 170 400 161 400 199L400 230';
 const and='M61 208Q48 235 27 221C10 208 26 197 42 186C57 172 44 158 32 166Q18 177 35 193L65 223';
 const lay=(stroke,width,offset)=>`<g transform="translate(0 ${offset})" fill="none" stroke="${stroke}" stroke-width="${width}"><path d="${top}"/><path d="${base}"/><path d="${and}" stroke-width="${width-11}"/></g>`;
 return svg(`<defs>${grad('creamLogo','#fffef2','#ffedbc')}${grad('foamLogo','#a9f5dd','#56d4bf')}</defs>
 <g transform="translate(18 16) rotate(-4 206 119)">
 ${lay('#fff6cd',52,7)}${lay('#673d2d',45,11)}${lay('#995839',40,8)}${lay('#673d2d',43,0)}${lay('#df9b5e',30,4)}
 <path d="${top}" stroke="url(#creamLogo)" stroke-width="25"/><path d="${base}" stroke="url(#foamLogo)" stroke-width="25"/><path d="${and}" stroke="#ffae62" stroke-width="14"/>
 <path d="M97 55V33L132 29M237 28V42M316 27V48M94 162V149L125 145M158 193Q162 178 177 177M164 76Q169 63 182 62" stroke-width="5" stroke="white" opacity=".9"/>
 ${bubble(32,105,22)}${bubble(55,56,11)}${bubble(377,87,23)}${bubble(410,45,13)}${bubble(376,24,7)}
 ${shine(17,52,1.1)}${shine(58,126,.79)}${shine(358,46,.95)}${shine(409,124,1.1)}
 </g>`,'0 0 462 302','titleArt')
}
function wallet(){
 $('wallet').innerHTML=(mode==='menu'?'':`<span class="cash">${icon('coin')}<b>${state.cash.toLocaleString('en-US')}</b></span>`)+round('audio',state.music&&state.volume?'music':state.sound?'sound':'mute','ตั้งค่าเสียงและดนตรี')+round('fullscreen','expand','เต็มหน้าจอ')+(mode==='shop'?homeButton():'')
}
function setMode(name){
 paws.cancel();mode=name;Radio.adjust();$('game').dataset.mode=name;wallet();camDirty=true;
 if(name==='table')wood();
 else entry=performance.now()
}
let counterId='';
function scene(){if(mode==='shop'){
  Orders.prepare();paws.check();
  const visitor=Town.counter();
  const id=visitor?visitor.serial+'-'+visitor.phase:'';
  if(id!==counterId){counterId=id;arrival=id&&District.zone()==='wash'?performance.now():0}
 }
 $('village').dataset.season=Journal.season();Studio.build({level:state.room,power:state.machine,wrapped:state.wrap,opened:state.opened,phase:state.work.phase,choice:District.zone()==='shop'?(Town.d.sales+3)%people.length:Town.guest(Town.counter()||state.work),menu:mode==='menu'});
 camDirty=true
}
function menu(){
 setMode('menu');
 $('splash').innerHTML=`<h1 aria-label="Fold and Foam">${logotype()}</h1>
 <div class="ribbon"><span>ร้านซักผ้าของเหมียว</span></div>
 <div class="menuBtns">${btn('play',state.startedGame?'เล่นต่อ':'เริ่มเกม','play','playgame')}${btn('practice','โหมดฝึกพับ','book','train')}</div>`;
 scene()
}
function upgrades(){
 let n=state.room,m=state.machine;
 return [
  ['paint',['ซ่อมร้านและขัดพื้น','ทาสีร้านและเปลี่ยนหน้าต่าง','แต่งร้านและติดไฟประดับ','ร้านโฉมใหม่เสร็จแล้ว'][n],
   ['ซ่อมพื้นไม้ เพิ่มชั้นวาง รับงานเชิ้ตและกางเกงขายาว','ผนังสีมิ้นต์ ราวตากผ้า และงานครบ 12 แบบ','เปิดทางไปร้านเสื้อผ้า เพิ่มไฟประดับและรับเพิ่ม 15 เหรียญทุกงาน','รับเพิ่ม 15 เหรียญทุกงาน · เปิดพื้นที่ร้านเสื้อผ้าแล้ว'][n],[70,190,340,0][n]],
  ['wash',['เปลี่ยนเครื่องซักอบ','ติดตั้งเครื่องซักอบที่ 2','เครื่องซักอบคู่'][m],['ลดเวลาจาก 55 เหลือ 40 วินาที','รับและซักพร้อมกันได้ 2 งาน · รอบละ 40 วิ','ซักได้ 2 งานพร้อมกัน · เครื่องละ 40 วิ'][m],[110,210,0][m]],
  ['pack','บริการห่อของขวัญ','เพิ่มเครื่องคิดเงินและค่าห่อ 10 เหรียญต่อชิ้น',state.wrap?0:155]
 ]
}
const canBuy=()=>upgrades().some(u=>u[3]&&u[3]<=state.cash);
function renovate(){
 show('ปรับปรุงร้าน · ระดับ '+(state.room+1)+'/4',`<p class="summary">${icon('coin')} ${state.cash} เหรียญ · ${icon('star')} ${state.stars} ดาว · ${state.orders} งาน</p>`+upgrades().map(([i,t,d,c],j)=>`<div class="row">${icon(i)}<div><strong>${t}</strong><small>${d}</small></div>${btn('buy-'+j,c||'ครบแล้ว',c?'coin':'check','green',!c||c>state.cash)}</div>`).join('')+`<p>รับงานได้ ${Journal.available().length} จาก ${garments.length} แบบ · งานพิเศษปลดล็อกตามวัน</p>`+btn('styles',state.room>=2?'สีสันของร้าน':'เปลี่ยนสีเมื่อร้านถึงระดับ 3','paint','green',state.room<2),'store')
}
function camera(){
 const aspect=innerWidth/innerHeight,small=aspect<.91,wide=aspect>2.16;
 if(mode==='menu'){
  let a=.493+.026*Math.sin((performance.now()-shownAt)*.00034);
  return {a,e:.367,t:[0,2.46,0],x:small?.5:Math.min(.682,.5+aspect*.121),y:small?.528:.506,h:small?Math.max(17.7,11.07/aspect):Math.max(9.98,17.39/aspect)}
 }
 const extra=Shift.night()?0:Math.max(0,1-(performance.now()-entry)/760);
 const out=District.zone()==='wash'&&!Shift.night()?clamp((paws.cat.z-3.39)/1.76):0;
 const dusk=Shift.dusk;
 const vista=dusk*(1-out)*(small?.36:1);
 return {a:rotation+.115*extra**2,e:Math.max(.28,pitch+.065*extra-.24*vista),t:District.zone()==='wash'?[out*paws.cat.x*.79,1.62-out*.61,.48+out*3.66]:[0,1.92,0],x:.5,y:(small?.491:.493)+.104*vista,h:Math.max(District.zone()==='wash'?13.82:12.56,14.59/aspect)*(1+.07*vista)/(zoom*(1-.13*extra*extra))}
}
const taskPoints=[[-1.86,2.48,.89],[-3.36,3.37,-2.21],[2.54,2.495,.538],[-1.86,2.69,2.65]];
function task(){
 if(District.zone()!=='wash')return District.task();
 const machine=[state.bay?-1.174:-3.35,3.32,-2.2];
 const j=state.work,g=garments[j.idx],personName='คุณ'+people[Town.guest(j)];
 if(!state.opened)return ['open','เปิดร้าน','shop','ร้านเก่าของคุณ','เปิดร้านเพื่อต้อนรับลูกค้าคนแรก',[-1.82,2.38,.79]];
 if(j.phase===0)return ['accept','รับผ้า','basket',personName+' · '+g.name,Orders.title(j)+' · '+Orders.fee(j)+' เหรียญ',taskPoints[0]];
 if(j.phase===4)return ['to:iron','ไปห้องรีด','iron',personName+' · '+g.name,'ส่งเข้าคิวแล้ว · รีดก่อนพับ',[1.12,2.62,.38]];
 if(j.phase===1)return j.washEnd?['wait','กำลังซัก','wash','กำลังซักและอบผ้า',g.name,machine]:['wash',j.loaded?'ซักต่อ':'ใส่ผ้า','wash','นำผ้าเข้าเครื่อง '+(state.bay+1),g.name+' · '+Town.seconds()+' วินาที',machine];
 if(j.phase===2&&!j.collected&&!j.marks.length&&!j.done.length&&!j.atTable)return ['collect',j.service==='both'?'ส่งไปรีด':'รับผ้าแห้ง','basket','ซักและอบเสร็จแล้ว',g.name+(j.extra?' · โบนัส 10 เหรียญ':''),machine];
 if(j.phase===2)return ['fold','พับผ้า','shirt',j.marks.length?'พับผ้าต่อที่โต๊ะ':'ผ้าแห้งแล้ว มาพับกันเลย',g.name+' · '+(j.marks.length+1)+' / '+recipe(g.id).length+' ขั้น',taskPoints[2]];
 return ['deliver','ส่งคืน','pack','คืนผ้าให้'+personName,'รับ '+revenue()+' เหรียญ · '+grade(score())+' ดาว',taskPoints[3]]
}
function roomUI(){
 wallet();
 const t=task(),waiting=t[0]==='wait';
 $('status').innerHTML=icon('logo')+'<div>'+Journal.label()+'</div>';
 $('actions').innerHTML=btn('renovate','ปรับปรุงร้าน','paint','shortcut'+(canBuy()?' available':''))+btn('log-today','สมุดเหมียว','journal','shortcut')+btn('practice','ฝึกพับ','book','shortcut');
 $('spot').innerHTML=btn(t[0],t[1],t[2],'spotButton',waiting);
 const waitingAction=Town.hasSecond()?btn('bay-'+(1-state.bay),state.other.phase===0?'รับงานเพิ่ม':'ไปอีกเครื่อง','wash','green'):btn('go-garden','ไปสวน','garden','green');
 const image=District.zone()!=='wash'?icon(t[2]):state.opened?'<img src="'+preview(garments[state.work.idx])+'" alt="">':icon('logo');
 $('infoBar').innerHTML=image+'<div><strong>'+t[3]+'</strong><small>'+t[4]+(waiting?' · <span data-end="'+state.work.washEnd+'">'+Town.time(state.work.washEnd)+'</span>':'')+'</small></div>'+(waiting?waitingAction:btn(t[0],t[1],t[2],'green'));
 District.cards();
 $('viewControls').innerHTML=round('view','orbit','คืนมุมกล้อง')+'<span>WASD เดิน · E ทำงาน<br>แตะเพื่อเดิน · ลากเพื่อหมุน</span>';
 camDirty=true
}
function enterShop(){
 setMode('shop');scene();roomUI();
 if(!practice && state.work.phase===2&&!current()){state.work.phase=3;save();scene();roomUI()}
}
function washTick(){
 Town.tick();District.tick();
 const j=state.work;
 if(mode==='shop'&&District.zone()==='wash'&&Town.waiting(j)){
  const el=$('spot').querySelector('span');
  if(el)el.textContent=((Date.now()-j.started)/(j.washEnd-j.started)>.7?'อบ ':'ซัก ')+Town.time(j.washEnd)
 }
}
function exitPractice(){
 practice=null;closeDialog();
 if(practiceFrom==='menu')menu();else if(practiceFrom==='table'&&state.work.phase===2)drawBoard();else enterShop()
}
function shopAction(act,val,arrived=false){
 if(act==='tomorrow'){Shift.tomorrow();return true}
 if(act==='accounts'){Shift.report();return true}
 if(District.handle(act,val))return true;
 if(District.custom(act)){paws.go(act);return true}
 if(!arrived&&['open','accept','wash','collect','fold','deliver'].includes(act)){paws.go(act);return true}
 if(arrived&&(dialog||mode!=='shop'||act!==task()[0]))return true;
 switch(act){
  case 'bgm':Radio.toggle('music');break;
  case 'effects':Radio.toggle('sound');break;
  case 'load':Laundry.put();break;
  case 'cycle':Laundry.chooseCycle(+val);break;
  case 'startwash':Laundry.start();break;
  case 'log':Journal.panel(val);break;
  case 'styles':Journal.studio();break;
  case 'paint':Journal.paint(+val);break;
  case 'wear':Journal.wear(+val);break;
  case 'play': state.startedGame=true;save();enterShop();if(state.opened&&District.zone()==='wash')arrival=performance.now();break;
  case 'home': menu();break;
  case 'backshop': if(practice)exitPractice();else enterShop();break;
  case 'open': state.opened=true;arrival=performance.now();beep([523,659,784,1046],.115);break;
  case 'renovate':renovate();break;
  case 'view': rotation=.53;pitch=.61;zoom=1;camDirty=true;break;
  case 'buy':{
   const price=upgrades()[+val][3];
   if(!price||price>state.cash)return true;
   Shift.book('upgrade',-price);
   if(val==='0'){state.room++;state.tier=Math.min(state.room,2)}
   if(val==='1'){state.machine++;Town.addBay()}
   if(val==='2')state.wrap=true;
   closeDialog();beep([523,659,784,1046],.1);party();
   entry=performance.now();note(val==='0'?roomNames[state.room]:'อัปเกรดเรียบร้อยแล้ว',2100);
   break
  }
  case 'accept':arrival=0;camDirty=true;Orders.ticket();return true;
  case 'take':Orders.take();return true;
  case 'wash':Laundry.open();break;
  case 'collect':Orders.collect();beep([523,784]);break;
  case 'fold':state.work.collected=true;state.work.atTable=true;save();drawBoard();break;
  case 'deliver':{
    if(state.work.phase!==3||practice)return true;
    Thanks.play();return true
  }
  default:return false
 }
 if(['collect','open','buy'].includes(act)){save();scene();roomUI()}
 return true
}
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 Shift.tick(now);
 Laundry.tick(now);
 if(now-lastUi>90&&!Thanks.active){washTick();Market.tick();lastUi=now}
 if(mode==='table'||document.hidden)return;
 const entering=arrival&&mode==='shop'&&!Thanks.active?clamp(1-(now-arrival)/2100):0;
 const walking=paws.tick(now);if(mode==='table')return;
 const opening=District.door(now),changing=Thanks.active||opening||walking||!!orbit||entering||now-entry<850;
 const street=mode==='shop'&&District.zone()==='wash';
 if(!camDirty&&dialog)return;
 if(!camDirty&&now-lastTick<(Studio.info.webgl?(changing?15:street?32:82):(changing?52:mode==='shop'&&District.zone()==='wash'?132:1000)))return;
 const cam=camera();lastTick=now;camDirty=false;
 projector=Studio.render(cam,now/1000,entering,street&&(Town.waiting(state.work)||Town.waiting(state.other))?1:0,opening);
 if(mode==='shop'){
  if(Thanks.active){Thanks.point(projector);return}
  paws.marker(projector);const t=task(),[x,y]=projector(t[5]);let el=$('spot');
  el.style.left=clamp(x,76,innerWidth-76)+'px';el.style.top=clamp(y,innerHeight<550?110:137,innerHeight*.758)+'px'
 }
}
world.addEventListener('pointerdown',e=>{
 if(dialog||busy||orbit||e.button!==0||mode!=='shop')return;
 orbit={x:e.clientX,y:e.clientY,a:rotation,p:pitch,id:e.pointerId};world.setPointerCapture(e.pointerId)
});
world.addEventListener('pointermove',e=>{
 if(!orbit||e.pointerId!==orbit.id)return;
 rotation=clamp(orbit.a-(e.clientX-orbit.x)/innerWidth*2,.065,1.27);
 pitch=clamp(orbit.p+(e.clientY-orbit.y)/innerHeight,.301,.996);camDirty=true
});
world.addEventListener('pointerup',e=>{
 if(!orbit||orbit.id!==e.pointerId)return;
 let click=Math.hypot(e.clientX-orbit.x,e.clientY-orbit.y)<8;orbit=null;
 if(click&&mode==='shop'&&projector){
  if(District.click(e.clientX,e.clientY,projector,innerHeight/camera().h))return;
  const t=task(),p=t[5].slice();p[1]-=1.29;
  const [x,y]=projector(p),r=innerHeight/camera().h;
  if(Math.hypot(e.clientX-x,e.clientY-y)<r*1.64+8&&t[0]!=='wait')shopAction(t[0]);
  else paws.tap(e.clientX,e.clientY,projector)
 }
});
world.addEventListener('lostpointercapture',()=>orbit=null);
world.addEventListener('wheel',e=>{if(mode==='shop'){zoom=clamp(zoom*Math.exp(-e.deltaY*.00076),.81,1.6);camDirty=true}},{passive:true});
window.addEventListener('resize',()=>{camDirty=true;clearTimeout(resetTimer);resetTimer=setTimeout(()=>{if(mode==='table')wood()},75)});
decoration();$('game').append($('decor').querySelector('svg'));Studio.init(world);
$('motes').innerHTML=range(22,i=>'<i style="left:'+((i*331)%100)+'%;top:'+((i*71)%100)+'%;animation-delay:-'+(i*.76)+'s"></i>');
shownAt=performance.now();washTick();menu();requestAnimationFrame(frameLoop);
