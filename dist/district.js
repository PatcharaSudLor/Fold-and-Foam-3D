'use strict';
Object.assign(ico,{
 pc:'<path d="M37 70V82L25 87H76L64 82V70" fill="#f29c67" stroke-width="5"/><rect x="7" y="9" width="86" height="62" rx="10" fill="#fff4d5" stroke-width="5"/><rect x="15" y="17" width="70" height="44" rx="6" fill="#72daca" stroke-width="3"/><path d="M50 53L35 39Q28 21 50 29Q72 21 65 39Z" fill="#ff8a83" stroke-width="3"/>',
 garden:'<path d="M49 92V38M49 83Q13 81 11 54Q43 52 49 83M49 75Q65 45 90 58Q84 81 49 75" fill="#82c47c" stroke-width="6"/>'+range(6,i=>'<ellipse cx="50" cy="16" rx="13" ry="15" transform="rotate('+60*i+' 50 35)" fill="#ff988a" stroke-width="4"/>')+'<circle cx="50" cy="35" r="14" fill="#ffda69" stroke-width="4"/>',
 iron:'<path d="M68 32Q62 9 40 21H25V35H19Q8 5 43 6Q80 -1 82 40" fill="#f9a26e" stroke-width="5"/><path d="M5 72Q16 37 51 34H82L93 72Z" fill="#72d6c3" stroke-width="6"/><rect x="4" y="72" width="92" height="13" rx="5" fill="#fff2cb" stroke-width="5"/><path d="M28 56H49" stroke="white" stroke-width="6"/>',
 rack:'<path d="M39 27Q39 4 54 9Q74 15 54 31L50 42L9 68Q2 78 16 78H86Q99 77 90 68L50 42" fill="none" stroke-width="8"/><path d="M40 64Q44 51 51 60Q65 49 63 64L51 76Z" fill="#ff887a" stroke-width="3"/>',
 map:'<path d="M9 27L36 12L65 26L91 12V76L65 90L36 77L9 90Z" fill="#ffe096" stroke-width="6"/><path d="M36 12V77M65 26V90" stroke-width="4"/><path d="M52 67Q14 26 52 22Q88 26 52 67" fill="#ff8977" stroke-width="4"/><circle cx="52" cy="39" r="7" fill="white"/>'
});
const District=(()=>{
 const T=Town,d=T.d;
 const names={wash:['ร้านซัก','wash'],garden:['สวน','garden'],shop:['ร้านเสื้อ','rack'],iron:['รีดผ้า','iron'],pc:['คอมฯ','pc']};
 const portals={garden:[-4.32,1.78,-1.57],shop:[6.65,5.18,1.57],pc:[.34,-.87,2.55],iron:[.37,.61,1.57]};
 const returns={garden:[.04,3.07,0],shop:[.04,3.07,0],iron:[.04,3.07,0]};
 const sceneTargets={flowerbox:[-1.04,3.21,-1.97],counter:[-.68,2.37,-1.62],pressdesk:[1.89,2.41,3.14],restore:[.07,1.29,3.14]};
 const custom=a=>a.startsWith('to:')||a.startsWith('bed')||!!sceneTargets[a];
 const zone=()=>d.zone;
 let doorStart=0;
 function door(now){return doorStart?Math.sin(clamp((now-doorStart)/480)*Math.PI/2):0}
 let gardenState='',saleWait=false,bed=0,oldPane='',lastRoom='';
 function stop(a){
  if(a.startsWith('to:'))return zone()==='wash'?portals[a.slice(3)]:returns[zone()];
  if(a.startsWith('bed')){
   const [x,z]=T.plots[+a.slice(3)];return [Math.sign(x)*.7,z,Math.sign(x)*1.57]
  }
  if(sceneTargets[a])return sceneTargets[a];
  if(a==='wash'||a==='collect')return [state.bay?-1.174:-3.35,-.86,Math.PI]
 }
 function free(x,z){
  if(zone()==='garden')return Math.abs(x)<1.03&&z>=-2.92&&z<=3.4||z>=2.96&&z<=3.41&&Math.abs(x)<4.3;
  return Math.abs(x)<4.26&&z>=-1.42&&z<=3.42&&
   !(x<-.55&&z<1.9&&z>-.75)&&!(x>.7&&z<1.92&&z>-.9)&&
   !(x<-1.04&&x>-3.3&&z>=1.8)&&!(Math.abs(x)>3.42&&z<.2)
 }
 function visit(z){
  if(!T.zones[z]||z==='shop'&&state.room<3)return;
  const from=zone();
  paws.cancel();d.zone=z;
  let loc=z==='wash'&&from==='shop'?[-.59,3.21,0]:z==='wash'&&portals[from]?portals[from]:[0,2.69,.47];
  Object.assign(paws.cat,{x:loc[0],z:loc[1],a:.51,speed:0});
  zoom=1;entry=performance.now();arrival=0;
  scene();roomUI();save();beep([392,523,659],.074);
  world.animate?.([{opacity:.2},{opacity:1}],{duration:510,easing:'ease-out'})
 }
 function go(z){
  if(dialog)closeDialog();
  if(z===zone())return;
  if(z==='shop'&&state.room<3){show('พื้นที่ข้างร้าน',`<div class="townHero">${icon('rack')}<b>ร้านเสื้อผ้า</b>ปรับปรุงร้านซักผ้าให้ถึงระดับ 4 เพื่อเปิดพื้นที่ด้านขวา<br>ตอนนี้อยู่ระดับ ${state.room+1}</div>`+btn('renovate','ปรับปรุงร้าน','paint','green'),'town');return}
  if(z==='shop'&&zone()!=='wash')visit('wash');
  if(z==='pc'){
   oldPane=zone()==='shop'?'cloth':zone()==='garden'?'seed':oldPane;
   if(zone()!=='wash')visit('wash')
  }
  paws.go('to:'+z)
 }
 function arrived(a){
  if(a.startsWith('to:')){
   const z=a.slice(3);
   if(z==='pc'){Desk.open(oldPane||(!d.shop?'seed':'cloth'));return}
   if(z==='garden'&&zone()==='wash'){
    busy=true;doorStart=performance.now();beep([440,554],.055);
    setTimeout(()=>{doorStart=0;busy=false;visit(z)},540);return
   }
   visit(z);return
  }
  if(a.startsWith('bed')){bed=+a.slice(3);Desk.plot(bed);return}
  if(a==='flowerbox'){Garden.stall();return}
  if(a==='restore'){Desk.expansion();return}
  if(a==='counter'){Desk.sales();return}
  if(a==='pressdesk'){Press.list();return}
 }
 function task(){
  if(zone()==='garden'){
   if(!d.garden)return ['restore','ฟื้นฟูสวน','garden','สวนดอกไม้ร้าง','เก็บวัชพืชและซ่อมแปลงคู่แรก',[0,2.1,-1.29]];
   let plots=d.plots,idx=plots.findIndex(p=>T.plantStage(p)===3);
   if(idx<0&&Garden.count())return ['flowerbox','ลังขาย','basket','จุดขายหน้าสวน','ในตะกร้า '+Garden.count(d.stems)+' · ในลัง '+Garden.count(d.crate)+' ช่อ',[-2.34,2.16,4.01]];
   if(idx<0)idx=plots.findIndex(p=>p&&!p.water);
   if(idx<0)idx=Array.from({length:d.garden*2},(_,i)=>i).find(i=>!plots[i])??0;
   const p=plots[idx],ready=T.plantStage(p)===3,[x,z]=T.plots[idx];
   const title=p?T.flora[p.kind][0]:Object.values(d.seeds).some(v=>v>0)?'เลือกเมล็ดพันธุ์':'ซื้อเมล็ดที่คอมฯ';
   return ['bed'+idx,ready?'เก็บดอกไม้':!p?'ปลูก':p.water?'ดูแปลง':'รดน้ำ','garden','แปลง '+(idx+1)+' · '+title,ready?(Garden.count()?'เก็บต่อ หรือแตะลังหน้าสวน':'ดอกไม้บานแล้ว'):p?'กำลังเติบโต · <span data-end="'+p.end+'">'+T.time(p.end)+'</span>':'แตะแปลงที่ต้องการปลูก',[x,2.1,z]]
  }
  if(zone()==='shop'){
   if(!d.shop)return ['restore','เปิดร้าน','rack','ห้องว่างข้างบ้าน','จัดร้านและเพิ่มราวแขวนเสื้อ',[.13,2.2,-.95]];
   return ['counter',!T.stock()?'สั่งเสื้อ':'ขายเสื้อ','rack','ร้านเสื้อผ้า · '+T.stock()+'/'+T.capacity()+' ชิ้น',!T.stock()?'สั่งสต็อกที่คอมฯ ในร้านซัก':T.left(d.nextSale||0)?'ลูกค้ามาใน <span data-end="'+d.nextSale+'">'+T.time(d.nextSale)+'</span>':'ลูกค้าต้องการ'+garments[T.catalog[d.request][0]].name,[-2.04,2.94,2.53]]
  }
  if(zone()==='iron')return Orders.desk()
 }
 function cards(){
  $('machines').innerHTML=range(T.count(),i=>{
   const j=T.bay(i);
   return '<button data-do="bay-'+i+'" class="bay '+(state.bay===i?'active ':'')+(j.phase===2||j.phase===4?'ready':'')+'" aria-label="เครื่องซัก '+(i+1)+'"><span class="unit">'+icon(j.phase===4||j.service==='iron'?'iron':'wash')+'<i>'+(i+1)+'</i></span><span><small>'+(j.service==='iron'||j.phase===4?'คิว ':'เครื่อง ')+(i+1)+' · '+people[T.guest(j)]+'</small><b id="timer'+i+'">'+T.bayText(j)+'</b></span></button>'
  });
  $('travel').innerHTML=['wash','garden','shop','iron','pc'].filter(z=>z!==zone()).map(z=>btn('go-'+z,names[z][0],names[z][1],'go '+(z==='shop'&&state.room<3?'gated':'')+(z==='iron'&&Orders.queue().length||z==='garden'&&T.ripe()?' available':''))).join('');
  $('status').innerHTML='<button class="lv" data-do="level" aria-label="เลเวลผู้เล่น"><strong>Lv.'+T.level()+'</strong><i style="--xp:'+progress()+'%"></i></button><div>'+(zone()==='wash'?Journal.label():'<b>'+T.zones[zone()]+'</b><span>วันที่ '+Journal.day()+' · '+(zone()==='iron'?d.presses+' ชิ้น':d[zone()]?'ระดับ '+d[zone()]:'ยังไม่เปิด')+'</span>')+'</div>';
  $('status').insertAdjacentHTML('beforeend',Shift.clock());
  $('village').dataset.zone=zone();
  if(zone()!=='wash'){
   $('actions').innerHTML=btn('go-wash','กลับร้าน','wash','shortcut')+(zone()==='iron'?btn('level','เลเวล','star','shortcut'):btn('expand','ปรับปรุง','paint','shortcut'));
   if(zone()==='garden'&&d.garden)$('actions').innerHTML+=btn('plots','ทุกแปลง','garden','shortcut');
   if(zone()==='shop'&&d.shop)$('actions').innerHTML+=btn('go-pc','สั่งเสื้อ','pc','shortcut')
  }
  gardenState=d.plots.map(T.plantStage).join();saleWait=!!T.left(d.nextSale||0);lastRoom=zone()
 }
 function progress(){const lv=T.level();return lv===T.levels.length?100:Math.floor(100*(d.xp-T.levels[lv-1])/(T.levels[lv]-T.levels[lv-1]))}
 function refresh(){
  save();scene();roomUI()
 }
 function tick(){
  if(mode!=='shop')return;
  for(let i=0;i<T.count();i++){
   const el=$('timer'+i),s=T.bayText(T.bay(i));if(el&&el.textContent!==s)el.textContent=s
  }
  document.querySelectorAll('#game [data-end]').forEach(el=>{const v=T.time(+el.dataset.end);if(el.textContent!==v)el.textContent=v});
  const ps=d.plots.map(T.plantStage).join(),sw=!!T.left(d.nextSale||0);
  if(lastRoom!==zone()||ps!==gardenState||saleWait!==sw){
   if(zone()==='garden'||zone()==='shop')scene();
   roomUI();
   if(dialog==='bed')Desk.plot(bed);
   if(dialog==='allplots')Desk.all();
   if(dialog==='selling')Desk.sales()
  }
 }
 function click(x,y,project,r){
  const near=(point,size)=>{const [a,b]=project(point);return Math.hypot(a-x,b-y)<size*r+4};
  if(zone()==='wash'){
   if(state.other&&T.counter()===state.other&&near([-1.87,1.35,2.75],.95)){
    T.select(1-state.bay);paws.go(windowTask());return true
   }
   if(near([-4.8,1.79,1.77],1.07)){go('garden');return true}
   if(near([6.63,.84,4.51],.84)){go('shop');return true}
   if(state.opened&&state.work.phase===0&&near([-1.84,1.23,.8],1.15)){paws.go('accept');return true}
   if(near([1.08,2.05,-2.88],1)){go('pc');return true}
   if(near([.98,1.74,.37],.55)){go('iron');return true}
   for(let i=0;i<T.count();i++)if(near([i?-1.174:-3.35,1.28,-1.19],.88)){
    T.select(i);const a=windowTask();if(a==='wash'||a==='collect')paws.go(a);return true
   }
  }else if(zone()==='garden'&&d.garden){
   if(near([-2.34,.91,4.01],1.03)){paws.go('flowerbox');return true}
   let best=1.53,index=-1;
   for(let i=0;i<d.garden*2;i++){
    const [u,v]=T.plots[i],[a,b]=project([u,.54,v]),dist=Math.hypot(x-a,y-b)/r;
    if(dist<best){best=dist;index=i}
   }
   if(index!==-1){paws.go('bed'+index);return true}
  }
  return false
 }
 function walkDoor(){
  if(zone()!=='wash')return false;
  const {x,z}=paws.cat;
  if(x< -4.34&&Math.abs(z-1.77)<.53){go('garden');return true}
  if(x>6.31&&z>5&&state.room===3){go('shop');return true}
  return false
 }
 function handle(a,v){
  switch(a){
   case 'bay':T.select(+v);break;
   case 'go':go(v);break;
   case 'level':Desk.level();break;
   case 'expand':Desk.expansion();break;
   case 'develop':Desk.build();break;
   case 'page':oldPane=v;Desk.open(v);break;
   case 'seed':case 'cloth':Desk.buy(a,+v);break;
   case 'plots':Desk.all();break;
   case 'goto':closeDialog();paws.go('bed'+v);break;
   case 'plant':case 'water':case 'cut':Garden.play(a,bed,+v);break;
   case 'stall':closeDialog();paws.go('flowerbox');break;
   case 'box':Garden.pack(+v);break;
   case 'sellflowers':Garden.sell();break;
   case 'offer':Desk.offer(+v);break;
   case 'sale':Desk.tend(T.sell(+v));break;
   case 'press':Press.start(+v);break;
   case 'temp':Press.heat(+v);break;
   case 'turnin':Press.finish();break;
   default:return false
  }
  return true
 }
 return {zone,door,visit,go,handle,click,arrived,custom,stop,walkDoor,free,cards,refresh,tick,task}
})();
const windowTask=()=>task()[0];