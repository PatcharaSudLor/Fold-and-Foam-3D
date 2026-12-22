'use strict';
const Desk=(()=>{
 const T=Town,d=T.d;
 const coins=()=>'<strong class="fund">'+icon('coin')+' '+state.cash.toLocaleString('en-US')+'</strong>';
 const tally=()=>'<div class="townLine"><b>เลเวล '+T.level()+'</b>'+coins()+'</div>';
 function level(){
  const lv=T.level(),next=T.levels[lv];
  show('เลเวลของเหมียว',`<div class="townHero">${icon('star')}<b>เลเวล ${lv} · ${d.xp} XP</b>${next?'อีก '+(next-d.xp)+' XP ถึงเลเวล '+(lv+1):'ปลดล็อกครบทุกเลเวล'}</div>
  <p>ส่งผ้า +25 XP · ขายเสื้อ +12 XP<br>เก็บดอกไม้ +9–14 XP · รีดผ้า +12–26 XP</p>
  <div class="stats"><span>ซัก ${state.orders}</span><span>รีด ${d.presses}</span><span>ขาย ${d.sales}</span><span>ดอกไม้ ${d.blooms}</span></div>
  <div class="stages">${T.levels.map((x,i)=>{
   const names=[...T.flora.filter(f=>f[1]===i+1).map(f=>f[0]),...T.catalog.filter(g=>g[1]===i+1).map(g=>'ขาย'+garments[g[0]].name),...Press.types.filter(t=>t.lv===i+1).map(t=>'รีด'+garments[t.idx].name)];
   return '<div class="'+(lv>i?'done':'')+'"><b>Lv.'+(i+1)+'</b><span>'+names.join(' · ')+'</span><small>'+x+' XP</small></div>'
  }).join('')}</div>`,'town')
 }
 function expansion(){
  const z=d.zone,n=d[z],price=T.prices[z]?.[n];
  if(!T.prices[z])return;
  const desc=z==='garden'?['ถอนวัชพืช ซ่อมรั้ว และเปิดแปลงปลูกคู่แรก','เพิ่มเป็น 4 แปลง พร้อมซุ้มไม้','เปิดครบ 6 แปลงและแต่งสวนด้วยไฟประดับ','ใช้แปลงปลูกได้ครบทั้ง 6 แปลง']:['ซ่อมห้องเก่า ติดราวแขวนและเปิดคลัง 6 ชิ้น','เพิ่มหุ่นโชว์และขยายคลังเป็น 12 ชิ้น','เพิ่มชั้นจัดแสดงและขยายคลังเป็น 20 ชิ้น','จัดเก็บสินค้าได้ 20 ชิ้น'];
  show(T.zones[z],tally()+'<div class="townHero">'+icon(z==='garden'?'garden':'rack')+'<b>'+(n?'ระดับ '+n:z==='garden'?'สวนเก่าหลังประตู':'เปิดร้านข้างบ้าน')+'</b>'+desc[n]+'</div><p>'+(price&&state.cash<price?'ขาดอีก '+(price-state.cash)+' เหรียญ':z==='shop'?'ซื้อสินค้ามาลงขายได้ที่คอมฯ ในร้านซักผ้า':'ซื้อเมล็ดที่คอมฯ แล้วเลือกแปลงเพื่อปลูก')+'</p>'+(price?btn('develop',(n?'อัปเกรด ':'ปลดล็อก ')+price,'coin','green',state.cash<price):btn('close','เต็มระดับแล้ว','check','green')),'town')
 }
 function build(){const msg=T.expand(d.zone);if(msg)tend(msg)}
 const flower=(c,i)=>svg(range(7,j=>'<ellipse cx="50" cy="25" rx="'+(i===2?10:14)+'" ry="21" fill="'+c+'" stroke-width="3" transform="rotate('+j*360/7+' 50 50)"/>')+'<circle cx="50" cy="50" r="18" stroke-width="4" fill="'+(i===2?'#82412a':'#ffcf56')+'"/>','0 0 100 100','bloom');
 function open(tab='seed'){
  const timer=Market.header(tab);
  const seed=tab==='seed',inv=seed?d.seeds:d.stock,list=seed?T.flora:T.catalog;
  const pane=$('modal'),sy=dialog==='computer'?pane.scrollTop:0;
  const cards=list.map(([id,lv,cost,sell,secs,col],i)=>{
   const left=Market.stock(seed,i),locked=seed&&!d.garden||T.level()<lv,full=seed?inv[i]>=12:T.stock()>=T.capacity();
   const picture=seed?flower(col,i):'<img src="'+preview(garments[id])+'">';
   return `<div class="product ${locked||!left?'locked':''}">${picture}<div><b>${seed?id:garments[id].name}</b>
   <small>ขาย ${sell} · กำไร ${sell-cost}${seed?' · '+secs+' วิ':''}</small>
   <small>มี ${inv[i]||0} ${seed?'เมล็ด':'ชิ้น'} · ${left?'ตลาดเหลือ '+left:'ขาดตลาด'}</small></div>${btn(tab+'-'+i,seed&&!d.garden?'รอฟื้นฟู':locked?'Lv.'+lv:!seed&&!d.shop?'รอเปิด':!left?'หมด':full?'เต็ม':cost,locked||full||!left?'':'coin','small green',locked||full||!left||state.cash<cost)}</div>`
  }).join('');
  show('เหมียวมาร์เก็ต',tally()+timer+'<div class="programs shopTabs">'+btn('page-seed','เมล็ดดอกไม้','garden',seed?'green':'')+btn('page-cloth','เสื้อผ้าขายส่ง','shirt',seed?'':'green')+'</div><p>'+(seed&&!d.garden?'ฟื้นฟูสวนก่อน จึงจะสั่งเมล็ดได้':seed?'สั่งครั้งละ 1 เมล็ด · เก็บได้ชนิดละ 12 เมล็ด':d.shop?'คลังเสื้อผ้า '+T.stock()+' / '+T.capacity()+' ชิ้น · แตะราคาเพื่อซื้อ':'เปิดร้านเสื้อผ้าข้างบ้านก่อนสั่งสต็อก')+'</p><div class="products">'+cards+'</div><footer>'+btn(seed?'go-garden':'go-shop',seed?'ไปสวน':'ไปร้านเสื้อ',seed?'garden':'rack')+btn('close','เสร็จแล้ว','check','green')+'</footer>','computer');
  pane.scrollTop=sy
 }
 function buy(tab,i){
  if(dialog!=='computer')return;
  const msg=T.buy(tab==='seed',i);if(!msg)return;
  save();wallet();open(tab);beep([784,987]);note(msg,1000)
 }
 function all(){
  show('แปลงของเหมียว','<p>เลือกแปลงเพื่อเดินไปดูแล</p><div class="beds">'+range(d.garden*2,i=>{
   const p=d.plots[i],ready=T.plantStage(p)===3;
   return '<button data-do="goto-'+i+'">'+(p?flower(T.flora[p.kind][5],p.kind):icon('garden'))+'<b>แปลง '+(i+1)+'</b><small>'+(!p?'ว่าง':ready?'เก็บดอกไม้':'<span data-end="'+p.end+'">'+T.time(p.end)+'</span>')+'</small></button>'
  })+'</div>'+'<footer>'+btn('go-pc','ซื้อเมล็ด','pc')+btn('stall','ลังขาย','basket','green')+'</footer>','allplots')
 }
 function plot(i){
  const p=d.plots[i],f=p&&T.flora[p.kind],ready=T.plantStage(p)===3;
  let body='';
  if(!p){
   const choices=T.flora.map(([name,lv,cost,price,secs,c],k)=>d.seeds[k]>0?`<button class="seedOption" data-do="plant-${k}">${flower(c,k)}<span>${name} × ${d.seeds[k]}</span><small>${secs} วิ · ขาย ${price}</small></button>`:'').join('');
   body='<p>เลือกเมล็ดที่ต้องการปลูก</p><div class="beds">'+(choices||'ยังไม่มีเมล็ดในคลัง')+'</div>'+btn('go-pc','ไปสั่งเมล็ด','pc','green')
  }else{
   body='<div class="townHero">'+flower(f[5],p.kind)+'<b>'+f[0]+'</b>'+(ready?'บานเต็มที่แล้ว':'เติบโตในอีก <span data-end="'+p.end+'">'+T.time(p.end)+'</span>')+'</div><p>ขายได้ '+f[3]+' เหรียญ</p>'+(ready?btn('cut','เก็บดอกไม้','garden','green'):btn('water',p.water?'รดน้ำแล้ว':'รดน้ำ · ลดเวลา 35%','garden','green',p.water))
  }
  show('แปลงที่ '+(i+1),body,'bed')
 }
 function tend(msg){
  if(!msg)return;
  closeDialog();District.refresh();beep([523,659,784]);note(msg,2350)
 }
 function sales(){
  if(!d.shop){expansion();return}
  if(!T.stock()){District.go('pc');return}
  const rest=T.left(d.nextSale||0);
  const idx=d.request,g=garments[T.catalog[idx][0]];
  const items=T.catalog.map(([id,lv,cost,price],i)=>d.stock[i]?'<button data-do="offer-'+i+'"><img src="'+preview(garments[id])+'"><b>'+garments[id].name+'</b><small>เหลือ '+d.stock[i]+' · ขาย '+price+'</small></button>':'').join('');
  const who=people[(d.sales+3)%people.length];
  show('เคาน์เตอร์เสื้อผ้า',tally()+(rest?'<div class="townHero">'+icon('rack')+'ลูกค้าคนถัดไปใน <span data-end="'+d.nextSale+'">'+T.time(d.nextSale)+'</span></div>':'<div class="buyer">'+person((d.sales+3)%people.length)+'<span>คุณ'+who+'<b>ขอซื้อ'+g.name+' 1 ตัวค่ะ</b></span></div><p id="sellHint">เลือกเสื้อผ้าในคลังให้ตรงกับที่ลูกค้าขอ</p><div class="beds">'+items+'</div>')+btn('go-pc','สั่งของเข้าร้าน','pc','green'),'selling')
 }
 function offer(i){
  if(dialog!=='selling')return;
  if(d.request!==i){$('sellHint').textContent='ลองดูป้ายอีกทีนะ ลูกค้าอยากได้'+garments[T.catalog[d.request][0]].name;return}
  const [idx,,cost,price]=T.catalog[i],g=garments[idx];
  show('ห่อสินค้า','<div class="townHero"><img src="'+preview(g)+'"><b>'+g.name+'</b>ต้นทุน '+cost+' · กำไร '+(price-cost)+'</div><footer>'+btn('sale-'+i,'ห่อและขาย '+price,'coin','green')+'</footer>','checkout')
 }
 return {flower,level,expansion,build,open,buy,all,plot,tend,sales,offer}
})();